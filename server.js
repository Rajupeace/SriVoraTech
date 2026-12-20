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
import adminHandler from './api/admin.js'
import { logger } from './api/_lib/logger.js'
import { disconnectDatabase } from './api/_lib/mongodb.js'
import { disconnectRateLimitRedis } from './api/_lib/ratelimit.js'
import { validateProductionConfig } from './api/_lib/config.js'
import { applySecurityHeaders } from './api/_lib/security.js'

dotenv.config()

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1)

const PORT = Number(process.env.PORT) || 3001
const REPORT_ONLY_CSP = process.env.CSP_MODE === 'report-only'
const IS_PROD = process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production'

if (IS_PROD) {
  const startupCheck = validateProductionConfig()
  if (!startupCheck.valid) {
    logger.error({
      msg: 'Production startup configuration incomplete; protected endpoints and /api/health will fail closed (503).',
      missingCount: startupCheck.missing.length
    })
  }
}

// 1. Production HTTPS redirect & canonical www host redirect
const CANONICAL_HTTPS_HOST = 'www.srivoratech.in'
const ALLOWED_REDIRECT_HOSTS = new Set(['www.srivoratech.in', 'srivoratech.in'])
app.use((req, res, next) => {
  if (IS_PROD) {
    const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].split(':')[0].trim().toLowerCase()
    const isLocal = rawHost === 'localhost' || rawHost === '127.0.0.1'
    const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase()
    if (!isLocal && (proto === 'http' || rawHost === 'srivoratech.in')) {
      const targetHost = rawHost === 'srivoratech.in' ? CANONICAL_HTTPS_HOST : (ALLOWED_REDIRECT_HOSTS.has(rawHost) ? rawHost : CANONICAL_HTTPS_HOST)
      return res.redirect(308, `https://${targetHost}${req.originalUrl}`)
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

// Admin & Applications endpoints delegated cleanly to shared api/admin.js handler
app.all('/api/admin/login', (req, res) => adminHandler(req, res))
app.all('/api/admin/logout', (req, res) => adminHandler(req, res))
app.all('/api/admin/reviews', (req, res) => adminHandler(req, res))
app.all('/api/applications', (req, res) => adminHandler(req, res))
app.all('/api/admin/resumes/:filename', (req, res) => adminHandler(req, res))
app.all('/api/admin*', (req, res) => adminHandler(req, res))

// 6. Static Assets & SEO Endpoints
const publicDir = path.join(process.cwd(), 'public')
const distDir = path.join(process.cwd(), 'dist')

app.get('/sitemap.xml', (req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  const distSitemap = path.join(distDir, 'sitemap.xml')
  if (fs.existsSync(distSitemap)) return res.sendFile(distSitemap)
  return res.sendFile(path.join(publicDir, 'sitemap.xml'))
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
  app.use(express.static(distDir, { redirect: false }))
}
app.use(express.static(publicDir, { redirect: false }))

// Route Resolution with Real HTTP 404 for unknown URLs & invalid slugs
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API endpoint not found.' })
  }

  const normalized = req.path === '/' ? '/' : req.path.replace(/\/+$/, '')
  const distIndex = path.join(distDir, 'index.html')
  const cleanRel = normalized.replace(/^\/+/, '')
  const distCleanHtml = normalized === '/' ? distIndex : path.join(distDir, `${cleanRel}.html`)
  const distDirHtml = normalized === '/' ? distIndex : path.join(distDir, cleanRel, 'index.html')
  const distRouteHtml = fs.existsSync(distCleanHtml) ? distCleanHtml : distDirHtml
  const dist404 = path.join(distDir, '404.html')

  if (fs.existsSync(distRouteHtml)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    if (normalized === '/seo-dashboard') {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow')
    }
    return res.sendFile(distRouteHtml)
  }

  // Fallback for dev without dist/ built yet: check known root index.html only for root
  const rootIndex = path.join(process.cwd(), 'index.html')
  if (!fs.existsSync(distIndex) && normalized === '/' && fs.existsSync(rootIndex)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.sendFile(rootIndex)
  }

  // Real HTTP 404 for unknown routes, invalid blog slugs, or invalid service slugs
  res.status(404)
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
  if (fs.existsSync(dist404)) return res.sendFile(dist404)
  if (fs.existsSync(rootIndex)) return res.sendFile(rootIndex)
  return next()
})

// Global Error Handler
app.use((error, req, res, next) => {
  logger.error({ msg: 'Unhandled Express server error', code: error?.code || 'ERR_INTERNAL', message: error?.message })
  res.status(error?.status || 500).json({
    success: false,
    message: 'Internal server error'
  })
})

const server = app.listen(PORT, () => {
  logger.info({
    msg: 'SriVoraTech server listening',
    port: PORT,
    url: `http://localhost:${PORT}`,
    csp: REPORT_ONLY_CSP ? 'report-only' : 'enforced'
  })
  // Preserve human-readable readiness line for local test scripts
  console.log(`SriVoraTech server listening on http://localhost:${PORT}`)
})

let isShuttingDown = false
async function shutdownGracefully(signal) {
  if (isShuttingDown) return
  isShuttingDown = true
  logger.info({ msg: 'Shutdown signal received; draining connections', signal })

  const forceTimer = setTimeout(() => {
    logger.warn({ msg: 'Forced exit after shutdown timeout' })
    process.exit(1)
  }, 10000)
  forceTimer.unref()

  server.close(async () => {
    await Promise.allSettled([
      disconnectDatabase(),
      disconnectRateLimitRedis()
    ])
    clearTimeout(forceTimer)
    logger.info({ msg: 'Graceful shutdown complete', signal })
    process.exit(0)
  })
}

process.on('SIGTERM', () => shutdownGracefully('SIGTERM'))
process.on('SIGINT', () => shutdownGracefully('SIGINT'))
