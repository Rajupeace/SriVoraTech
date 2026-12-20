import { connectToDatabase } from './_lib/mongodb.js'
import { isProductionEnv } from './_lib/config.js'
import { checkRateLimit } from './_lib/ratelimit.js'
import {
  applyCors,
  applySecurityHeaders,
  checkLoginLockout,
  clearSessionCookies,
  createSessionCookies,
  readSession,
  recordLoginAttempt,
  requireRole,
  sanitizeText,
  verifyClientCredentials,
  verifyCsrf
} from './_lib/security.js'
import { portalFeedbackSchema, portalLoginSchema } from './_lib/schemas.js'
import { logger } from './_lib/logger.js'

function getDevProjectsFromEnvOrTest() {
  if (isProductionEnv()) {
    // Hardcoded or static demo project data is strictly disabled in production
    return []
  }
  const fromEnv = (process.env.CLIENT_PROJECTS_JSON || '').trim()
  if (fromEnv) {
    try {
      const parsed = JSON.parse(fromEnv)
      if (Array.isArray(parsed)) return parsed
    } catch {}
  }
  return []
}

function getDevPortalStore() {
  if (isProductionEnv()) return null
  if (!global._svt_dev_portal_projects) {
    global._svt_dev_portal_projects = getDevProjectsFromEnvOrTest()
  }
  return global._svt_dev_portal_projects
}

function sanitizeProjectRecord(doc) {
  if (!doc || typeof doc !== 'object') return null
  const { _id, ...rest } = doc
  return rest
}

async function fetchPortalProjects(session, projectId = null) {
  const isProd = isProductionEnv()
  try {
    const { db } = await connectToDatabase()
    if (db) {
      const filter = {}
      if (projectId) filter.projectId = projectId
      if (session.role !== 'admin') filter.clientId = session.clientId

      const docs = await db.collection('portal_projects').find(filter, { projection: { _id: 0 } }).toArray()
      return { ok: true, storage: 'mongodb', projects: docs.map(sanitizeProjectRecord) }
    }
  } catch (err) {
    logger.warn({ msg: 'Portal MongoDB read error', err: err.message })
  }

  if (isProd) {
    return { ok: false, storage: 'unavailable', projects: [] }
  }

  // Non-production dev/test fallback ONLY
  const store = getDevPortalStore() || []
  const filtered = store.filter((p) => {
    if (projectId && p.projectId !== projectId) return false
    if (session.role !== 'admin' && p.clientId !== session.clientId) return false
    return true
  })
  return { ok: true, storage: 'dev_memory', projects: filtered }
}

async function checkProjectOwnershipForWrite(projectId, session) {
  const isProd = isProductionEnv()
  try {
    const { db } = await connectToDatabase()
    if (db) {
      const existing = await db.collection('portal_projects').findOne({ projectId }, { projection: { _id: 0 } })
      if (!existing) return { status: 404, storage: 'mongodb', project: null }
      if (session.role !== 'admin' && existing.clientId !== session.clientId) {
        return { status: 403, storage: 'mongodb', project: null }
      }
      return { status: 200, storage: 'mongodb', db, project: existing }
    }
  } catch (err) {
    logger.warn({ msg: 'Portal ownership lookup failed', err: err.message })
  }

  if (isProd) {
    return { status: 503, storage: 'unavailable', project: null }
  }

  const store = getDevPortalStore() || []
  const existing = store.find((p) => p.projectId === projectId)
  if (!existing) return { status: 404, storage: 'dev_memory', project: null }
  if (session.role !== 'admin' && existing.clientId !== session.clientId) {
    return { status: 403, storage: 'dev_memory', project: null }
  }
  return { status: 200, storage: 'dev_memory', project: existing }
}

export default async function handler(req, res) {
  applySecurityHeaders(req, res)
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')

  if (!applyCors(req, res, { isPrivate: true, allowPublicGet: false, methods: 'GET,POST,OPTIONS' })) {
    return
  }

  const urlObj = new URL(req.url || '/api/portal', 'http://localhost')
  const action = (urlObj.searchParams.get('action') || '').toLowerCase()
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown'

  // ── 1. Client Login (with lockout + rotated session + __Host- cookies) ──
  if (action === 'login' && req.method === 'POST') {
    const rate = await checkRateLimit(`portal_login:${clientIp}`, { maxRequests: 6, windowSeconds: 900, keyPrefix: 'rl:portal' })
    if (rate.serviceUnavailable) {
      return res.status(503).json({ success: false, message: 'Authentication service is temporarily unavailable.' })
    }
    if (!rate.allowed) {
      res.setHeader('Retry-After', rate.ttl || 900)
      return res.status(429).json({ success: false, message: 'Too many login attempts. Please wait 15 minutes.' })
    }

    let body = req.body || {}
    if (typeof body === 'string') {
      try { body = JSON.parse(body) } catch { body = {} }
    }

    const parsedLogin = portalLoginSchema.safeParse(body)
    if (!parsedLogin.success) {
      return res.status(400).json({ success: false, message: parsedLogin.error.issues[0]?.message || 'Valid client email and password are required.' })
    }

    const lockout = await checkLoginLockout('portal', parsedLogin.data.email, clientIp)
    if (lockout.serviceUnavailable) {
      return res.status(503).json({ success: false, message: 'Authentication service is temporarily unavailable.' })
    }
    if (lockout.locked) {
      res.setHeader('Retry-After', lockout.retryAfter || 900)
      return res.status(429).json({ success: false, message: 'Too many failed attempts. Account temporarily locked.' })
    }

    const { configured, account } = verifyClientCredentials(parsedLogin.data.email, parsedLogin.data.password)
    if (!configured) {
      return res.status(503).json({
        success: false,
        message: 'Live Client Portal authentication is not configured on this server.'
      })
    }

    if (!account) {
      await recordLoginAttempt(lockout.lockKey, false)
      logger.warn({ msg: 'Audit: client portal login rejected' })
      return res.status(401).json({ success: false, message: 'Invalid credentials.' })
    }

    await recordLoginAttempt(lockout.lockKey, true)

    try {
      const { csrf } = createSessionCookies(req, res, {
        sub: account.email,
        role: 'client',
        clientId: account.clientId,
        name: account.name,
        ttlSeconds: 7200
      })
      logger.info({ msg: 'Audit: client portal session issued', clientId: account.clientId })
      return res.status(200).json({
        success: true,
        user: {
          clientId: account.clientId,
          name: account.name,
          company: account.company,
          role: 'client'
        },
        csrfToken: csrf
      })
    } catch {
      return res.status(503).json({ success: false, message: 'Session signing is not configured on this server.' })
    }
  }

  // ── 2. Logout (CSRF protected when session exists + Redis JTI revocation) ──
  if (action === 'logout' && req.method === 'POST') {
    const existingSession = await readSession(req)
    if (existingSession && !verifyCsrf(req, existingSession)) {
      return res.status(403).json({ success: false, error: 'Invalid or missing CSRF token.' })
    }
    await clearSessionCookies(req, res)
    return res.status(200).json({ success: true, message: 'Signed out cleanly.' })
  }

  // ── 3. Session Introspection ──
  if (action === 'session' && req.method === 'GET') {
    const session = await readSession(req)
    if (!session || !['client', 'admin'].includes(session.role)) {
      return res.status(200).json({ authenticated: false })
    }
    return res.status(200).json({
      authenticated: true,
      user: {
        clientId: session.clientId,
        name: session.name,
        role: session.role
      },
      csrfToken: session.csrf,
      expiresAt: session.exp * 1000
    })
  }

  // ── 4. Private Client Projects (Strict Per-Client Isolation & Durable Storage) ──
  if (req.method === 'GET' && (!action || action === 'projects')) {
    const session = await requireRole(req, res, ['client', 'admin'])
    if (!session) return

    const requestedProjectId = urlObj.searchParams.get('projectId')

    if (requestedProjectId) {
      // Check ownership explicitly so cross-client IDOR returns 403 and non-existent returns 404
      const ownership = await checkProjectOwnershipForWrite(requestedProjectId, session)
      if (ownership.status === 503) {
        return res.status(503).json({ success: false, error: 'Client portal database is temporarily unavailable.' })
      }
      if (ownership.status === 404) {
        return res.status(404).json({ success: false, error: 'Project record not found.' })
      }
      if (ownership.status === 403) {
        logger.warn({ msg: 'Audit: cross-client project read blocked (IDOR)', clientId: session.clientId, projectId: requestedProjectId })
        return res.status(403).json({ success: false, error: 'Forbidden: You may only access your own client records.' })
      }
      return res.status(200).json({ success: true, projects: [sanitizeProjectRecord(ownership.project)] })
    }

    const result = await fetchPortalProjects(session)
    if (!result.ok) {
      return res.status(503).json({ success: false, error: 'Client portal database is temporarily unavailable.' })
    }

    return res.status(200).json({
      success: true,
      clientId: session.clientId,
      projects: result.projects
    })
  }

  // ── 5. Durable Auditable Client Milestone Feedback Write ──
  if (req.method === 'POST' && (action === 'feedback' || action === 'milestone_note')) {
    const session = await requireRole(req, res, ['client', 'admin'])
    if (!session) return

    let body = req.body || {}
    if (typeof body === 'string') {
      try { body = JSON.parse(body) } catch { body = {} }
    }

    const parsedFeedback = portalFeedbackSchema.safeParse(body)
    if (!parsedFeedback.success) {
      return res.status(400).json({
        success: false,
        message: parsedFeedback.error.issues[0]?.message || 'Valid projectId and feedback note (min 3 chars) are required.'
      })
    }

    const projectId = parsedFeedback.data.projectId
    const note = sanitizeText(parsedFeedback.data.note, 1000)
    const ownership = await checkProjectOwnershipForWrite(projectId, session)

    if (ownership.status === 503) {
      return res.status(503).json({ success: false, message: 'Client portal database is temporarily unavailable.' })
    }
    if (ownership.status === 404) {
      return res.status(404).json({ success: false, message: 'Project record not found.' })
    }
    if (ownership.status === 403) {
      logger.warn({ msg: 'Audit: cross-client feedback write blocked (IDOR)', clientId: session.clientId, projectId })
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot write notes to another client project.' })
    }

    const entry = {
      id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      author: session.name || 'Client Partner',
      clientId: ownership.project.clientId,
      text: note,
      createdAt: new Date().toISOString()
    }

    if (ownership.storage === 'mongodb' && ownership.db) {
      await ownership.db.collection('portal_projects').updateOne(
        { projectId, clientId: ownership.project.clientId },
        {
          $push: {
            notes: {
              $each: [entry],
              $position: 0,
              $slice: 50
            }
          }
        }
      )
      await ownership.db.collection('portal_audit_logs').insertOne({
        event: 'milestone_feedback_created',
        projectId,
        clientId: ownership.project.clientId,
        actorClientId: session.clientId,
        actorRole: session.role,
        noteId: entry.id,
        createdAt: entry.createdAt
      })
      const updated = await ownership.db.collection('portal_projects').findOne({ projectId }, { projection: { _id: 0 } })
      logger.info({ msg: 'Audit: durable portal feedback saved', projectId, clientId: session.clientId })
      return res.status(201).json({ success: true, note: entry, project: sanitizeProjectRecord(updated) })
    }

    // Non-prod dev fallback ONLY
    ownership.project.notes = Array.isArray(ownership.project.notes) ? [entry, ...ownership.project.notes].slice(0, 50) : [entry]
    logger.info({ msg: 'Portal milestone note saved (non-prod)', projectId, clientId: session.clientId })
    return res.status(201).json({ success: true, note: entry, project: sanitizeProjectRecord(ownership.project) })
  }

  return res.status(405).json({ success: false, message: 'Method or action not allowed.' })
}
