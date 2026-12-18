import express from 'express'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'
import contactHandler from './api/contact.js'
import careersHandler from './api/careers.js'
import reviewsHandler from './api/reviews.js'
import portalHandler from './api/portal.js'
import healthHandler from './api/health.js'
import newsletterHandler from './api/newsletter.js'
import { logger } from './api/logger.js'
import {
  applyCors,
  applySecurityHeaders,
  clearSessionCookies,
  requireRole
} from './api/security.js'

dotenv.config()

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1)

const PORT = Number(process.env.PORT) || 3001
const REPORT_ONLY_CSP = process.env.CSP_MODE === 'report-only'
const IS_PROD = process.env.NODE_ENV === 'production'

// 1. Production HTTPS redirect
const CANONICAL_HTTPS_HOST = 'www.srivoratech.in'
const ALLOWED_REDIRECT_HOSTS = new Set(['www.srivoratech.in', 'srivoratech.in'])
app.use((req, res, next) => {
  if (IS_PROD) {
    const rawHost = String(req.headers.host || '').split(':')[0].trim().toLowerCase()
    const isLocal = rawHost === 'localhost' || rawHost === '127.0.0.1'
    const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase()
    if (!isLocal && proto === 'http') {
      const targetHost = ALLOWED_REDIRECT_HOSTS.has(rawHost) ? rawHost : CANONICAL_HTTPS_HOST
      return res.redirect(301, `https://${targetHost}${req.originalUrl}`)
    }
  }
  next()
})

// 2. Global Security Headers
app.use((req, res, next) => {
  const isApi = req.path.startsWith('/api/')
  applySecurityHeaders(req, res, {
    isHtml: !isApi && !path.extname(req.path),
    reportOnlyCsp: REPORT_ONLY_CSP
  })
  next()
})

// 3. Body Parsers with strict bounds
app.use(express.json({ limit: '512kb' }))
app.use(express.urlencoded({ extended: true, limit: '512kb' }))

// 4. Private Storage Directories (never served statically)
const privateDataDir = path.join(process.cwd(), 'private_data')
const privateResumesDir = path.join(privateDataDir, 'resumes')
if (!fs.existsSync(privateResumesDir)) {
  fs.mkdirSync(privateResumesDir, { recursive: true })
}
const localDataPath = path.join(privateDataDir, 'applications.json')

// 5. Mount Shared Hardened API Handlers
app.all('/api/health', (req, res) => healthHandler(req, res))
app.all('/api/contact', (req, res) => contactHandler(req, res))
app.all('/api/newsletter', (req, res) => newsletterHandler(req, res))
app.all('/api/reviews', (req, res) => reviewsHandler(req, res))
app.all('/api/portal', (req, res) => portalHandler(req, res))
app.all('/api/portal/*', (req, res) => portalHandler(req, res))

// Careers endpoints delegated cleanly to api/careers.js (handles Zod + R2/S3 + local private fallback)
app.all('/api/careers', (req, res) => careersHandler(req, res))
app.all('/api/apply/fresher', (req, res) => {
  req.url = '/api/careers?type=fresher'
  return careersHandler(req, res)
})
app.all('/api/apply/experienced', (req, res) => {
  req.url = '/api/careers?type=experienced'
  return careersHandler(req, res)
})

// Admin review aliases backed by cookie session + CSRF
app.post('/api/admin/login', (req, res) => {
  req.url = '/api/reviews?action=login'
  return reviewsHandler(req, res)
})
app.post('/api/admin/logout', (req, res) => {
  clearSessionCookies(req, res)
  return res.json({ success: true })
})
app.get('/api/admin/reviews', (req, res) => {
  const qs = new URLSearchParams(req.query || {})
  qs.set('action', 'admin_list')
  req.url = `/api/reviews?${qs.toString()}`
  return reviewsHandler(req, res)
})

// Restricted Admin Applications & Local Stored Resume Download
app.get('/api/applications', (req, res) => {
  if (!applyCors(req, res, { isPrivate: true, methods: 'GET,OPTIONS' })) return
  const session = requireRole(req, res, ['admin'])
  if (!session) return
  res.setHeader('Cache-Control', 'no-store')
  let list = []
  try {
    if (fs.existsSync(localDataPath)) {
      const parsed = JSON.parse(fs.readFileSync(localDataPath, 'utf8'))
      if (Array.isArray(parsed)) list = parsed
    }
  } catch {}
  return res.json({ success: true, applications: list })
})

app.get('/api/admin/resumes/:filename', (req, res) => {
  if (!applyCors(req, res, { isPrivate: true, methods: 'GET,OPTIONS' })) return
  const session = requireRole(req, res, ['admin'])
  if (!session) return

  const safeName = path.basename(String(req.params.filename || ''))
  if (!safeName || safeName !== req.params.filename) {
    return res.status(400).json({ success: false, error: 'Invalid filename.' })
  }
  const target = path.resolve(privateResumesDir, safeName)
  if (!target.startsWith(path.resolve(privateResumesDir) + path.sep) || !fs.existsSync(target)) {
    return res.status(404).json({ success: false, error: 'Resume not found.' })
  }

  res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`)
  res.setHeader('Cache-Control', 'no-store')
  return res.sendFile(target)
})

// 6. Static Assets & SEO Endpoints
const publicDir = path.join(process.cwd(), 'public')
const distDir = path.join(process.cwd(), 'dist')

app.get('/sitemap.xml', (req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  res.sendFile(path.join(publicDir, 'sitemap.xml'))
})

app.get('/sitemap_index.xml', (req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  res.sendFile(path.join(publicDir, 'sitemap_index.xml'))
})

app.get('/robots.txt', (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  res.sendFile(path.join(publicDir, 'robots.txt'))
})

app.get('/llms.txt', (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  res.sendFile(path.join(publicDir, 'llms.txt'))
})

app.get('/llms-full.txt', (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  res.sendFile(path.join(publicDir, 'llms-full.txt'))
})

app.get('/badisa_srikanth.jpg', (req, res) => {
  res.setHeader('Content-Type', 'image/jpeg')
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  res.sendFile(path.join(publicDir, 'badisa_srikanth.jpg'))
})

app.get('/googlec044c7d9ae43ea3b.html', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.sendFile(path.join(publicDir, 'googlec044c7d9ae43ea3b.html'))
})

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
}
app.use(express.static(publicDir))

// SPA Fallback Route
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API endpoint not found.' })
  }

  const distIndex = path.join(distDir, 'index.html')
  const rootIndex = path.join(process.cwd(), 'index.html')

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  if (fs.existsSync(distIndex)) return res.sendFile(distIndex)
  if (fs.existsSync(rootIndex)) return res.sendFile(rootIndex)
  next()
})

// Global Error Handler
app.use((error, req, res, next) => {
  logger.error({ msg: 'Unhandled Express server error', code: error?.code || 'ERR_INTERNAL', message: error?.message })
  res.status(error?.status || 500).json({
    success: false,
    message: 'Internal server error'
  })
})

app.listen(PORT, () => {
  logger.info({
    msg: 'SriVoraTech server listening',
    port: PORT,
    url: `http://localhost:${PORT}`,
    csp: REPORT_ONLY_CSP ? 'report-only' : 'enforced'
  })
  // Preserve human-readable readiness line for local test scripts
  console.log(`SriVoraTech server listening on http://localhost:${PORT}`)
})
