import { checkRateLimit } from './_lib/ratelimit.js'
import {
  applyCors,
  applySecurityHeaders,
  clearSessionCookies,
  createSessionCookies,
  readSession,
  requireRole,
  sanitizeText,
  verifyClientCredentials
} from './_lib/security.js'
import { portalFeedbackSchema, portalLoginSchema } from './_lib/schemas.js'
import { logger } from './_lib/logger.js'

function getSeedProjects() {
  const fromEnv = (process.env.CLIENT_PROJECTS_JSON || '').trim()
  if (fromEnv) {
    try {
      const parsed = JSON.parse(fromEnv)
      if (Array.isArray(parsed)) return parsed
    } catch {}
  }

  return [
    {
      projectId: 'proj_alpha_erp',
      clientId: 'client_alpha',
      clientName: 'Alpha Retail Logistics',
      name: 'Alpha Inventory & Dispatch Portal',
      phase: 'Phase 3: Frontend Integration & State Synchronization',
      overallProgress: 78,
      milestones: [
        {
          id: 'm1',
          title: 'Phase 1: Architecture Blueprint & Auth',
          status: 'Completed',
          date: 'Sprint Week 1',
          progress: 100,
          details: 'PostgreSQL schema finalized with role-based JWT and HttpOnly session guards.',
          deliverables: ['System Architecture Blueprint', 'DB Schema Model']
        },
        {
          id: 'm2',
          title: 'Phase 2: Inventory Sync APIs',
          status: 'Completed',
          date: 'Sprint Week 2',
          progress: 100,
          details: 'Core warehouse dispatch REST endpoints deployed to staging.',
          deliverables: ['OpenAPI Spec', 'Docker Compose Setup']
        },
        {
          id: 'm3',
          title: 'Phase 3: Live Dashboard & Webhooks',
          status: 'In Progress',
          date: 'Sprint Week 3',
          progress: 78,
          details: 'Responsive operations console with real-time order state synchronization.',
          deliverables: ['Staging Preview URL', 'Webhook Verification Report']
        }
      ],
      documents: [
        { name: 'Alpha_SOW_Signed.pdf', size: '1.1 MB', type: 'Contract' },
        { name: 'Alpha_API_Specification.json', size: '380 KB', type: 'API Specs' }
      ],
      notes: []
    },
    {
      projectId: 'proj_beta_health',
      clientId: 'client_beta',
      clientName: 'Beta Clinical Systems',
      name: 'Beta Patient Triage & Teleconsult Platform',
      phase: 'Phase 4: Security Hardening & QA',
      overallProgress: 90,
      milestones: [
        {
          id: 'b1',
          title: 'Phase 1: Clinical Compliance Architecture',
          status: 'Completed',
          date: 'Sprint Week 1',
          progress: 100,
          details: 'Role-isolated patient record model and audit logging completed.',
          deliverables: ['Security Controls Spec', 'Audit Log Schema']
        },
        {
          id: 'b2',
          title: 'Phase 4: Pre-Launch Hardening & CSP',
          status: 'In Progress',
          date: 'Sprint Week 4',
          progress: 90,
          details: 'CSP enforcement and rate-limit load testing prior to production cutover.',
          deliverables: ['OWASP Security Checklist', 'Performance Report']
        }
      ],
      documents: [
        { name: 'Beta_Clinical_Security_Checklist.pdf', size: '1.6 MB', type: 'Security' }
      ],
      notes: []
    }
  ]
}

function getPortalStore() {
  if (!global._svt_portal_projects) {
    global._svt_portal_projects = getSeedProjects()
  }
  return global._svt_portal_projects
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

  // ── 1. Client Login ──
  if (action === 'login' && req.method === 'POST') {
    const rate = await checkRateLimit(`portal_login:${clientIp}`, { maxRequests: 6, windowSeconds: 900 })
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

    const { configured, account } = verifyClientCredentials(parsedLogin.data.email, parsedLogin.data.password)
    if (!configured) {
      return res.status(503).json({
        success: false,
        message: 'Live Client Portal authentication is not configured on this server.'
      })
    }

    if (!account) {
      logger.warn({ msg: 'Failed client portal login attempt' })
      return res.status(401).json({ success: false, message: 'Invalid client email or access password.' })
    }

    try {
      const { csrf } = createSessionCookies(req, res, {
        sub: account.email,
        role: 'client',
        clientId: account.clientId,
        name: account.name,
        ttlSeconds: 7200
      })
      logger.info({ msg: 'Client portal session created', clientId: account.clientId })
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

  // ── 2. Logout ──
  if (action === 'logout' && req.method === 'POST') {
    clearSessionCookies(req, res)
    return res.status(200).json({ success: true, message: 'Signed out cleanly.' })
  }

  // ── 3. Session Introspection ──
  if (action === 'session' && req.method === 'GET') {
    const session = readSession(req)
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

  // ── 4. Private Client Projects ──
  if (req.method === 'GET' && (!action || action === 'projects')) {
    const session = requireRole(req, res, ['client', 'admin'])
    if (!session) return

    const projects = getPortalStore()
    const requestedProjectId = urlObj.searchParams.get('projectId')

    if (requestedProjectId) {
      const match = projects.find(p => p.projectId === requestedProjectId)
      if (!match) {
        return res.status(404).json({ success: false, error: 'Project record not found.' })
      }
      if (session.role !== 'admin' && match.clientId !== session.clientId) {
        return res.status(403).json({ success: false, error: 'Forbidden: You may only access your own client records.' })
      }
      return res.status(200).json({ success: true, projects: [match] })
    }

    const scoped = session.role === 'admin'
      ? projects
      : projects.filter(p => p.clientId === session.clientId)

    return res.status(200).json({
      success: true,
      clientId: session.clientId,
      projects: scoped
    })
  }

  // ── 5. Client Milestone Feedback Write ──
  if (req.method === 'POST' && (action === 'feedback' || action === 'milestone_note')) {
    const session = requireRole(req, res, ['client', 'admin'])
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

    const projects = getPortalStore()
    const target = projects.find(p => p.projectId === projectId)
    if (!target) {
      return res.status(404).json({ success: false, message: 'Project record not found.' })
    }

    if (session.role !== 'admin' && target.clientId !== session.clientId) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot write notes to another client project.' })
    }

    const entry = {
      id: `note_${Date.now()}`,
      author: session.name || 'Client Partner',
      text: note,
      createdAt: new Date().toISOString()
    }
    target.notes = Array.isArray(target.notes) ? [entry, ...target.notes].slice(0, 25) : [entry]

    logger.info({ msg: 'Portal milestone note added', projectId, clientId: session.clientId })

    return res.status(201).json({ success: true, note: entry, project: target })
  }

  return res.status(405).json({ success: false, message: 'Method or action not allowed.' })
}
