import fs from 'fs'
import path from 'path'
import reviewsHandler from './reviews.js'
import { connectToDatabase } from './_lib/mongodb.js'
import { checkRateLimit } from './_lib/ratelimit.js'
import { adminLoginSchema } from './_lib/schemas.js'
import {
  applyCors,
  applySecurityHeaders,
  clearSessionCookies,
  createSessionCookies,
  requireRole,
  verifyAdminCredentials
} from './_lib/security.js'
import { getResumeFromObjectStorage, isObjectStorageConfigured } from './_lib/storage.js'
import { logger } from './_lib/logger.js'

const SAFE_RESUME_NAME = /^[a-zA-Z0-9._-]+$/

function sanitizeApplicationRecord(app) {
  if (!app || typeof app !== 'object') return app
  const { _localResumeBuffer, clientIpToken, ...safeRecord } = app
  return safeRecord
}

function getAction(req) {
  const urlObj = new URL(req.url || '/api/admin', 'http://localhost')
  const queryAction = (urlObj.searchParams.get('action') || '').trim().toLowerCase()
  if (queryAction) {
    return { action: queryAction, urlObj }
  }

  const pathname = urlObj.pathname.toLowerCase()
  if (pathname.endsWith('/api/applications')) return { action: 'applications', urlObj }
  if (pathname.endsWith('/api/admin/login')) return { action: 'login', urlObj }
  if (pathname.endsWith('/api/admin/logout')) return { action: 'logout', urlObj }
  if (pathname.endsWith('/api/admin/reviews')) return { action: 'reviews', urlObj }
  if (pathname.includes('/api/admin/resumes/')) {
    const idx = pathname.indexOf('/api/admin/resumes/')
    const filename = urlObj.pathname.slice(idx + '/api/admin/resumes/'.length)
    return { action: 'resume', filename, urlObj }
  }

  return { action: '', urlObj }
}

async function parseJsonBody(req) {
  let body = req.body || {}
  if (typeof body === 'string') {
    body = JSON.parse(body)
  }
  return body
}

export default async function handler(req, res) {
  applySecurityHeaders(req, res)
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')

  if (!applyCors(req, res, { isPrivate: true, methods: 'GET,POST,OPTIONS' })) {
    return
  }

  const parsedRoute = getAction(req)
  const action = parsedRoute.action

  // 1. Admin Login
  if (action === 'login') {
    if (req.method !== 'POST') {
      return res.status(405).json({ success: false, error: 'Method Not Allowed' })
    }

    const clientIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown'
    const rate = await checkRateLimit(`admin-login:${clientIp}`, { maxRequests: 10, windowSeconds: 600 })
    if (!rate.allowed) {
      res.setHeader('Retry-After', rate.ttl || 600)
      return res.status(429).json({ success: false, error: 'Too many login attempts. Please wait before retrying.' })
    }

    try {
      const rawBody = await parseJsonBody(req)
      const parsed = adminLoginSchema.safeParse(rawBody)
      if (!parsed.success) {
        return res.status(400).json({ success: false, error: 'Username and password are required.' })
      }

      const auth = verifyAdminCredentials(parsed.data.username, parsed.data.password)
      if (!auth.configured) {
        return res.status(503).json({ success: false, error: 'Admin authentication is not configured on the server.' })
      }
      if (!auth.valid) {
        return res.status(401).json({ success: false, error: 'Invalid admin credentials.' })
      }

      const { csrf } = createSessionCookies(req, res, {
        sub: parsed.data.username.trim(),
        role: 'admin',
        name: 'SriVoraTech Admin',
        ttlSeconds: 7200
      })

      return res.status(200).json({ success: true, csrfToken: csrf })
    } catch (err) {
      logger.warn({ msg: 'Admin login failed', err: err.message })
      return res.status(400).json({ success: false, error: 'Malformed login request.' })
    }
  }

  // 2. Admin Logout
  if (action === 'logout') {
    if (req.method !== 'POST') {
      return res.status(405).json({ success: false, error: 'Method Not Allowed' })
    }
    clearSessionCookies(req, res)
    return res.status(200).json({ success: true })
  }

  // 3. Admin Reviews (delegated cleanly to shared reviews handler)
  if (action === 'reviews') {
    if (req.method !== 'GET') {
      return res.status(405).json({ success: false, error: 'Method Not Allowed' })
    }
    const qs = new URLSearchParams(parsedRoute.urlObj.searchParams)
    qs.set('action', 'admin_list')
    req.url = `/api/reviews?${qs.toString()}`
    return reviewsHandler(req, res)
  }

  // 4. Restricted Admin Career Applications List
  if (action === 'applications') {
    if (req.method !== 'GET') {
      return res.status(405).json({ success: false, error: 'Method Not Allowed' })
    }
    const session = requireRole(req, res, ['admin'])
    if (!session) return

    let list = []
    try {
      const { db } = await connectToDatabase()
      if (db) {
        const docs = await db
          .collection('career_applications')
          .find({}, { projection: { _id: 0, _localResumeBuffer: 0, clientIpToken: 0 } })
          .sort({ submittedAt: -1 })
          .limit(200)
          .toArray()
        if (Array.isArray(docs)) {
          list = docs.map(sanitizeApplicationRecord)
          return res.status(200).json({ success: true, applications: list })
        }
      }
    } catch (err) {
      logger.warn({ msg: 'Admin applications MongoDB read fallback', err: err.message })
    }

    try {
      const localDataPath = path.join(process.cwd(), 'private_data', 'applications.json')
      if (fs.existsSync(localDataPath)) {
        const parsed = JSON.parse(fs.readFileSync(localDataPath, 'utf8'))
        if (Array.isArray(parsed)) {
          list = parsed.map(sanitizeApplicationRecord)
        }
      }
    } catch (err) {
      logger.warn({ msg: 'Admin applications local read error', err: err.message })
    }

    return res.status(200).json({ success: true, applications: list })
  }

  // 5. Restricted Admin Resume Download (Local Private Storage or S3/R2)
  if (action === 'resume') {
    if (req.method !== 'GET') {
      return res.status(405).json({ success: false, error: 'Method Not Allowed' })
    }
    const session = requireRole(req, res, ['admin'])
    if (!session) return

    const requested = decodeURIComponent(
      String(parsedRoute.filename || parsedRoute.urlObj.searchParams.get('filename') || '')
    ).trim()
    const safeName = path.basename(requested)
    if (!safeName || safeName !== requested || !SAFE_RESUME_NAME.test(safeName)) {
      return res.status(400).json({ success: false, error: 'Invalid resume filename.' })
    }

    if (isObjectStorageConfigured()) {
      try {
        const prefix = (process.env.S3_PREFIX || 'resumes').replace(/^\/+|\/+$/g, '')
        const key = `${prefix}/${safeName}`
        const obj = await getResumeFromObjectStorage({ key })
        if (obj?.buffer) {
          res.setHeader('Content-Type', obj.contentType || 'application/octet-stream')
          res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`)
          return res.status(200).send(obj.buffer)
        }
      } catch (err) {
        logger.warn({ msg: 'S3 resume retrieval failed', err: err.message })
      }
    }

    const privateResumesDir = path.resolve(process.cwd(), 'private_data', 'resumes')
    const target = path.resolve(privateResumesDir, safeName)
    if (!target.startsWith(privateResumesDir + path.sep) || !fs.existsSync(target)) {
      return res.status(404).json({ success: false, error: 'Resume not found.' })
    }

    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`)
    res.setHeader('Content-Type', 'application/octet-stream')
    return res.status(200).send(fs.readFileSync(target))
  }

  return res.status(404).json({ success: false, error: 'Unknown admin endpoint.' })
}
