import crypto from 'crypto'
import { logger } from './logger.js'

const IS_PROD = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL_ENV === 'production')

const CANONICAL_ORIGINS = [
  'https://www.srivoratech.in',
  'https://srivoratech.in'
]

const DEV_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:3001',
  'http://127.0.0.1:3001'
]

// In-memory revocation list for logged-out sessions (short-lived, bounded by exp)
const revokedJtis = new Map()

// Ephemeral fallback ONLY for non-production local execution when SESSION_SECRET is unset
let devEphemeralSecret = null
function getSigningSecret() {
  const configured = (process.env.SESSION_SECRET || process.env.ADMIN_SECRET_KEY || '').trim()
  if (configured.length >= 16) return configured
  if (IS_PROD) return ''
  if (!devEphemeralSecret) {
    devEphemeralSecret = crypto.randomBytes(32).toString('hex')
  }
  return devEphemeralSecret
}

export function getAllowedOrigins() {
  const envOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(o => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)

  return new Set([
    ...CANONICAL_ORIGINS,
    ...envOrigins,
    ...(IS_PROD ? [] : DEV_ORIGINS)
  ])
}

export function isRequestHttps(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase()
  const host = String(req.headers.host || '').split(':')[0].trim().toLowerCase()
  const isLocal = host === 'localhost' || host === '127.0.0.1'
  return Boolean(req.secure || proto === 'https' || (IS_PROD && !isLocal))
}

/**
 * Tailored Content Security Policy based on actual asset and analytics origins.
 */
export function buildCspPolicy({ upgradeInsecure = IS_PROD } = {}) {
  const directives = [
    "default-src 'self'",
    "script-src 'self' https://www.googletagmanager.com https://www.google-analytics.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://api.fontshare.com https://cdn.fontshare.com",
    "font-src 'self' data: https://fonts.gstatic.com https://api.fontshare.com https://cdn.fontshare.com",
    "img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com",
    "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://stats.g.doubleclick.net",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'"
  ]

  if (upgradeInsecure) {
    directives.push('upgrade-insecure-requests')
  }

  return directives.join('; ')
}

export function applySecurityHeaders(req, res, { isHtml = false, reportOnlyCsp = false } = {}) {
  const https = isRequestHttps(req)

  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()')
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
  res.setHeader('X-DNS-Prefetch-Control', 'off')

  if (https) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')
  }

  const csp = buildCspPolicy({ upgradeInsecure: https && IS_PROD })
  if (reportOnlyCsp) {
    res.setHeader('Content-Security-Policy-Report-Only', csp)
  } else {
    res.setHeader('Content-Security-Policy', csp)
  }

  if (isHtml) {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate')
  }
}

/**
 * Per-endpoint CORS policy:
 * - Private/authenticated or credentialed endpoints require an explicit allowlist match.
 * - Public GET endpoints can allow anonymous GET without credentials.
 * - Unknown origins never receive Access-Control-Allow-Origin or credentials.
 */
export function applyCors(req, res, { isPrivate = false, allowPublicGet = false, methods = 'GET,POST,OPTIONS' } = {}) {
  res.setHeader('Vary', 'Origin')
  const origin = req.headers.origin ? String(req.headers.origin).replace(/\/+$/, '') : ''
  const allowlist = getAllowedOrigins()

  const reqHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase()
  const reqProto = isRequestHttps(req) ? 'https' : 'http'
  let isSameOrigin = false
  if (origin && reqHost) {
    try {
      const parsed = new URL(origin)
      isSameOrigin = parsed.host.toLowerCase() === reqHost && parsed.protocol === `${reqProto}:`
    } catch {
      isSameOrigin = false
    }
  }

  const isAllowedOrigin = Boolean(origin && (allowlist.has(origin) || isSameOrigin))

  if (origin) {
    if (isAllowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', origin)
      res.setHeader('Access-Control-Allow-Credentials', 'true')
      res.setHeader('Access-Control-Allow-Methods', methods)
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token, X-Requested-With')
    } else if (!isPrivate && allowPublicGet && req.method === 'GET') {
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS')
    } else if (req.method === 'OPTIONS') {
      res.status(403).json({ success: false, error: 'Cross-origin request denied.' })
      return false
    } else if (isPrivate) {
      res.status(403).json({ success: false, error: 'Cross-origin request denied.' })
      return false
    }
  } else if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', methods)
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token, X-Requested-With')
  }

  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return false
  }

  return true
}

export function parseCookies(req) {
  const header = req.headers.cookie || ''
  const cookies = {}
  header.split(';').forEach((part) => {
    const eq = part.indexOf('=')
    if (eq === -1) return
    const key = part.slice(0, eq).trim()
    const val = part.slice(eq + 1).trim()
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val)
      } catch {
        cookies[key] = val
      }
    }
  })
  return cookies
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

function signPayloadB64(payloadB64, secret) {
  return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url')
}

export function createSessionCookies(req, res, { sub, role, clientId = null, name = '', ttlSeconds = 7200 }) {
  const secret = getSigningSecret()
  if (!secret) {
    throw new Error('SESSION_SECRET is not configured.')
  }

  const now = Math.floor(Date.now() / 1000)
  const csrf = crypto.randomBytes(24).toString('base64url')
  const jti = crypto.randomBytes(16).toString('hex')
  const payload = {
    sub: String(sub),
    role: String(role),
    clientId: clientId ? String(clientId) : null,
    name: String(name || ''),
    csrf,
    jti,
    iat: now,
    exp: now + ttlSeconds
  }

  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = signPayloadB64(payloadB64, secret)
  const token = `${payloadB64}.${sig}`

  const secureAttr = isRequestHttps(req) ? '; Secure' : ''
  const sessionCookie = `svt_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${ttlSeconds}${secureAttr}`
  const csrfCookie = `svt_csrf=${encodeURIComponent(csrf)}; Path=/; SameSite=Lax; Max-Age=${ttlSeconds}${secureAttr}`

  res.setHeader('Set-Cookie', [sessionCookie, csrfCookie])
  return { payload, csrf }
}

export function clearSessionCookies(req, res) {
  const session = readSession(req)
  if (session?.jti) {
    revokedJtis.set(session.jti, session.exp || 0)
  }
  const nowSec = Math.floor(Date.now() / 1000)
  for (const [jti, exp] of revokedJtis.entries()) {
    if (exp < nowSec) revokedJtis.delete(jti)
  }

  const secureAttr = isRequestHttps(req) ? '; Secure' : ''
  res.setHeader('Set-Cookie', [
    `svt_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureAttr}`,
    `svt_csrf=; Path=/; SameSite=Lax; Max-Age=0${secureAttr}`
  ])
}

export function readSession(req) {
  const secret = getSigningSecret()
  if (!secret) return null

  const cookies = parseCookies(req)
  const token = cookies.svt_session
  if (!token || typeof token !== 'string' || !token.includes('.')) return null

  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [payloadB64, sig] = parts
  const expectedSig = signPayloadB64(payloadB64, secret)
  if (!constantTimeEqual(sig, expectedSig)) return null

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'))
    const now = Math.floor(Date.now() / 1000)
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp <= now) return null
    if (decoded.jti && revokedJtis.has(decoded.jti)) return null
    return decoded
  } catch {
    return null
  }
}

export function verifyCsrf(req, session) {
  const method = String(req.method || 'GET').toUpperCase()
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true
  if (!session || !session.csrf) return false

  const cookies = parseCookies(req)
  const cookieCsrf = cookies.svt_csrf || ''
  const headerCsrf = String(req.headers['x-csrf-token'] || '')

  if (!cookieCsrf || !headerCsrf) return false
  return constantTimeEqual(cookieCsrf, session.csrf) && constantTimeEqual(headerCsrf, session.csrf)
}

export function requireRole(req, res, allowedRoles = ['admin']) {
  const session = readSession(req)
  if (!session) {
    res.status(401).json({ success: false, error: 'Authentication required. Please sign in again.' })
    return null
  }

  if (!allowedRoles.includes(session.role)) {
    res.status(403).json({ success: false, error: 'Insufficient permissions for this resource.' })
    return null
  }

  if (!verifyCsrf(req, session)) {
    res.status(403).json({ success: false, error: 'Invalid or missing CSRF token.' })
    return null
  }

  return session
}

let warnedLegacySha256 = false

export function verifyPassword(password, storedValue, accountLabel = 'account') {
  if (typeof password !== 'string' || !password || typeof storedValue !== 'string' || !storedValue.trim()) {
    return false
  }

  const trimmed = storedValue.trim()
  if (trimmed.startsWith('scrypt:')) {
    const parts = trimmed.split(':')
    if (parts.length !== 3) return false
    const [, saltHex, hashHex] = parts
    if (!saltHex || !hashHex) return false
    try {
      const saltBuf = Buffer.from(saltHex, 'hex')
      const expectedBuf = Buffer.from(hashHex, 'hex')
      if (saltBuf.length === 0 || expectedBuf.length === 0) return false
      const derived = crypto.scryptSync(password, saltBuf, expectedBuf.length)
      return derived.length === expectedBuf.length && crypto.timingSafeEqual(derived, expectedBuf)
    } catch {
      return false
    }
  }

  // Legacy unsalted SHA-256 hex compatibility (temporary fallback)
  if (/^[a-f0-9]{64}$/i.test(trimmed)) {
    if (!warnedLegacySha256) {
      warnedLegacySha256 = true
      logger.warn({
        msg: 'Deprecated unsalted SHA-256 password hash detected; migrate to salted scrypt:<saltHex>:<hashHex>.',
        account: accountLabel
      })
    }
    const candidateHash = crypto.createHash('sha256').update(password).digest('hex')
    return constantTimeEqual(candidateHash, trimmed.toLowerCase())
  }

  return false
}

export function verifyAdminCredentials(username, password) {
  const expectedUser = (process.env.ADMIN_USER || '').trim()
  const expectedPass = (process.env.ADMIN_PASSWORD || '').trim()
  const expectedHash = (process.env.ADMIN_PASSWORD_HASH || '').trim()

  if (!expectedUser || (!expectedPass && !expectedHash)) {
    return { configured: false, valid: false }
  }

  if (typeof username !== 'string' || typeof password !== 'string') {
    return { configured: true, valid: false }
  }

  const userOk = constantTimeEqual(username.trim(), expectedUser)
  let passOk = false
  if (expectedHash) {
    passOk = verifyPassword(password, expectedHash, 'admin')
  } else {
    passOk = constantTimeEqual(password, expectedPass)
  }

  return { configured: true, valid: userOk && passOk }
}

/**
 * Resolve configured client accounts from CLIENT_ACCOUNTS_JSON (env-only, zero hardcoded passwords).
 * Supports scrypt:<saltHex>:<hashHex>, legacy sha256 passwordHash, or plaintext password in staging/testing env vars.
 */
export function verifyClientCredentials(email, password) {
  const raw = (process.env.CLIENT_ACCOUNTS_JSON || '').trim()
  if (!raw) {
    return { configured: false, account: null }
  }

  let accounts
  try {
    accounts = JSON.parse(raw)
    if (!Array.isArray(accounts)) return { configured: false, account: null }
  } catch {
    return { configured: false, account: null }
  }

  const emailNorm = String(email || '').trim().toLowerCase()
  if (!emailNorm || typeof password !== 'string' || !password) {
    return { configured: true, account: null }
  }

  const match = accounts.find((acc) => String(acc?.email || '').trim().toLowerCase() === emailNorm)
  if (!match) {
    return { configured: true, account: null }
  }

  let passOk = false
  if (match.passwordHash) {
    passOk = verifyPassword(password, String(match.passwordHash), String(match.clientId || 'client'))
  } else if (match.password) {
    passOk = constantTimeEqual(password, String(match.password))
  }

  if (!passOk) {
    return { configured: true, account: null }
  }

  return {
    configured: true,
    account: {
      clientId: String(match.clientId),
      email: emailNorm,
      name: String(match.name || 'Client Partner'),
      company: String(match.company || '')
    }
  }
}

export function sanitizeText(value, maxLen = 500) {
  if (typeof value !== 'string') return ''
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen)
}

export function validateEmail(email) {
  if (typeof email !== 'string') return false
  const clean = email.trim()
  if (clean.length < 5 || clean.length > 254) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)
}

export function validatePhone(phone) {
  if (typeof phone !== 'string') return false
  const clean = phone.trim()
  if (clean.length > 32) return false
  const digits = clean.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15
}

export function validateSafeHttpUrl(url, { required = false } = {}) {
  if (!url || !String(url).trim()) return !required
  const raw = String(url).trim()
  if (raw.length > 500) return false
  try {
    const parsed = new URL(raw)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function redactRef(seed) {
  return crypto.createHash('sha256').update(String(seed || Date.now())).digest('hex').slice(0, 12)
}
