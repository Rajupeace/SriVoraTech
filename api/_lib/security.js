import crypto from 'crypto'
import { logger } from './logger.js'
import { getRedisConnectionUrl, hasStrongEntropy, isProductionEnv } from './config.js'
import { getRedisClient, hashClientIp } from './ratelimit.js'

const CANONICAL_ORIGINS = ['https://www.srivoratech.in']

const DEV_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:3001',
  'http://127.0.0.1:3001'
]

// In-memory revocation & lockout stores for local non-production fallback ONLY
const revokedJtisMemory = new Map()
const lockoutMemory = new Map()

// Ephemeral fallback ONLY for non-production local execution when SESSION_SECRET is unset
let devEphemeralSecret = null
function getSigningSecret() {
  const isProd = isProductionEnv()
  const configured = (process.env.SESSION_SECRET || '').trim()
  if (hasStrongEntropy(configured, 32)) return configured
  if (isProd) return ''
  if (!devEphemeralSecret) {
    devEphemeralSecret = crypto.randomBytes(32).toString('hex')
  }
  return devEphemeralSecret
}

export function getAllowedOrigins() {
  const isProd = isProductionEnv()
  const envOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(o => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)

  return new Set([
    ...CANONICAL_ORIGINS,
    ...envOrigins,
    ...(isProd ? [] : DEV_ORIGINS)
  ])
}

export function isRequestHttps(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase()
  const host = String(req.headers.host || '').split(':')[0].trim().toLowerCase()
  const isLocal = host === 'localhost' || host === '127.0.0.1'
  return Boolean(req.secure || proto === 'https' || (isProductionEnv() && !isLocal))
}

export function getCookieNames(req) {
  if (isRequestHttps(req)) {
    return {
      sessionCookie: '__Host-svt_session',
      csrfCookie: '__Host-svt_csrf'
    }
  }
  return {
    sessionCookie: 'svt_session',
    csrfCookie: 'svt_csrf'
  }
}

/**
 * Tailored Content Security Policy based on actual asset and analytics origins.
 */
export function buildCspPolicy({ upgradeInsecure = isProductionEnv() } = {}) {
  const directives = [
    "default-src 'self'",
    "script-src 'self' https://www.googletagmanager.com https://www.google-analytics.com https://www.clarity.ms https://*.clarity.ms",
    "style-src 'self' https://fonts.googleapis.com https://api.fontshare.com https://cdn.fontshare.com",
    "font-src 'self' data: https://fonts.gstatic.com https://api.fontshare.com https://cdn.fontshare.com",
    "img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com https://c.bing.com https://*.clarity.ms",
    "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://stats.g.doubleclick.net https://*.clarity.ms",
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
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
  res.setHeader('X-DNS-Prefetch-Control', 'off')

  if (https) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')
  }

  const csp = buildCspPolicy({ upgradeInsecure: https && isProductionEnv() })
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
 * - Private/authenticated endpoints strictly enforce the explicit origin allowlist.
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

  const isAllowedOrigin = Boolean(origin && (allowlist.has(origin) || (!isPrivate && isSameOrigin)))

  if (origin) {
    if (isAllowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', origin)
      res.setHeader('Access-Control-Allow-Credentials', 'true')
      res.setHeader('Access-Control-Allow-Methods', methods)
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token, X-Requested-With')
    } else if (!isPrivate && allowPublicGet && req.method === 'GET') {
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS')
    } else {
      if (isPrivate || req.method === 'OPTIONS') {
        res.status(403).json({ success: false, error: 'Cross-origin request denied.' })
        return false
      }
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

async function ensureConnectedRedis(customClient = null) {
  const redisUrl = getRedisConnectionUrl()
  const client = customClient || (redisUrl ? getRedisClient() : null)
  if (!client) return null
  if (client.status === 'wait') {
    await Promise.race([
      client.connect(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Redis connect timeout')), 2000))
    ])
  }
  if (client.status !== 'ready' && client.status !== 'connect') {
    throw new Error(`Redis unavailable (status: ${client.status})`)
  }
  return client
}

export async function revokeSessionJti(jti, expEpochSec, options = {}) {
  if (!jti) return
  const nowSec = Math.floor(Date.now() / 1000)
  const ttl = Math.max((expEpochSec || nowSec + 7200) - nowSec, 60)

  revokedJtisMemory.set(jti, expEpochSec || nowSec + ttl)
  for (const [k, exp] of revokedJtisMemory.entries()) {
    if (exp < nowSec) revokedJtisMemory.delete(k)
  }

  try {
    const client = await ensureConnectedRedis(options.customRedisClient)
    if (client) {
      await client.set(`revoked:jti:${jti}`, '1', 'EX', ttl)
    }
  } catch (err) {
    logger.warn({ msg: 'Failed to persist session revocation in Redis', err: err.message })
    if (isProductionEnv() && getRedisConnectionUrl()) {
      throw err
    }
  }
}

export async function isSessionJtiRevoked(jti, options = {}) {
  if (!jti) return false
  if (revokedJtisMemory.has(jti)) return true

  try {
    const client = await ensureConnectedRedis(options.customRedisClient)
    if (client) {
      const hit = await client.get(`revoked:jti:${jti}`)
      return hit === '1'
    }
  } catch (err) {
    logger.warn({ msg: 'Failed checking Redis session revocation', err: err.message })
    if (isProductionEnv()) {
      // Fail closed if Redis revocation state cannot be verified in production
      return true
    }
  }

  return false
}

export function createSessionCookies(req, res, { sub, role, clientId = null, name = '', ttlSeconds = 7200 }) {
  const secret = getSigningSecret()
  if (!secret) {
    throw new Error('SESSION_SECRET is not configured or below entropy requirements.')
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

  const https = isRequestHttps(req)
  const { sessionCookie, csrfCookie } = getCookieNames(req)
  const secureAttr = https ? '; Secure' : ''

  // Host-only cookies (no Domain attribute) supporting strict __Host- prefix over HTTPS
  const sessionCookieHeader = `${sessionCookie}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${ttlSeconds}${secureAttr}`
  const csrfCookieHeader = `${csrfCookie}=${encodeURIComponent(csrf)}; Path=/; SameSite=Lax; Max-Age=${ttlSeconds}${secureAttr}`

  res.setHeader('Set-Cookie', [sessionCookieHeader, csrfCookieHeader])
  return { payload, csrf }
}

export async function clearSessionCookies(req, res, options = {}) {
  const session = await readSession(req, options)
  if (session?.jti) {
    await revokeSessionJti(session.jti, session.exp, options)
  }

  const https = isRequestHttps(req)
  const secureAttr = https ? '; Secure' : ''
  const headers = [
    `svt_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureAttr}`,
    `svt_csrf=; Path=/; SameSite=Lax; Max-Age=0${secureAttr}`
  ]
  if (https) {
    headers.push(
      `__Host-svt_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure`,
      `__Host-svt_csrf=; Path=/; SameSite=Lax; Max-Age=0; Secure`
    )
  }
  res.setHeader('Set-Cookie', headers)
}

export async function readSession(req, options = {}) {
  const secret = getSigningSecret()
  if (!secret) return null

  const cookies = parseCookies(req)
  const { sessionCookie } = getCookieNames(req)
  const token = cookies[sessionCookie]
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
    if (!decoded.jti || !decoded.csrf || !decoded.role) return null
    if (await isSessionJtiRevoked(decoded.jti, options)) return null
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
  const { csrfCookie } = getCookieNames(req)
  const cookieCsrf = cookies[csrfCookie] || ''
  const headerCsrf = String(req.headers['x-csrf-token'] || '')

  if (!cookieCsrf || !headerCsrf) return false
  return constantTimeEqual(cookieCsrf, session.csrf) && constantTimeEqual(headerCsrf, session.csrf)
}

export async function requireRole(req, res, allowedRoles = ['admin'], options = {}) {
  const session = await readSession(req, options)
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

/**
 * Login brute-force lockout & exponential backoff guard.
 */
export async function checkLoginLockout(scope, identifier, clientIp, options = {}) {
  const isProd = options.isProduction ?? isProductionEnv()
  const maxFailures = options.maxFailures || 5
  const windowSec = options.windowSeconds || 900

  let ipToken = 'unknown'
  try {
    ipToken = hashClientIp(clientIp, { isProduction: isProd })
  } catch (err) {
    if (isProd) {
      return { locked: true, serviceUnavailable: true, retryAfter: 60 }
    }
    ipToken = hashClientIp(clientIp, { isProduction: false })
  }

  const acctHash = redactRef(`${scope}:${String(identifier || '').trim().toLowerCase()}`)
  const lockKey = `lockout:${scope}:${acctHash}:${ipToken}`

  try {
    const client = await ensureConnectedRedis(options.customRedisClient)
    if (client) {
      const count = Number(await client.get(lockKey)) || 0
      if (count >= maxFailures) {
        const ttl = await client.ttl(lockKey)
        return { locked: true, retryAfter: Math.max(ttl, 60), lockKey }
      }
      return { locked: false, lockKey }
    }
  } catch (err) {
    if (isProd) {
      return { locked: true, serviceUnavailable: true, retryAfter: 60 }
    }
  }

  if (isProd) {
    return { locked: true, serviceUnavailable: true, retryAfter: 60 }
  }

  const rec = lockoutMemory.get(lockKey)
  if (rec && Date.now() < rec.resetAt && rec.count >= maxFailures) {
    return { locked: true, retryAfter: Math.ceil((rec.resetAt - Date.now()) / 1000), lockKey }
  }
  return { locked: false, lockKey }
}

export async function recordLoginAttempt(lockKey, success, options = {}) {
  if (!lockKey) return
  const windowSec = options.windowSeconds || 900
  const isProd = options.isProduction ?? isProductionEnv()

  try {
    const client = await ensureConnectedRedis(options.customRedisClient)
    if (client) {
      if (success) {
        await client.del(lockKey)
      } else {
        const count = await client.incr(lockKey)
        if (count === 1) await client.expire(lockKey, windowSec)
      }
      return
    }
  } catch {
    if (isProd) return
  }

  if (!isProd) {
    if (success) {
      lockoutMemory.delete(lockKey)
    } else {
      const existing = lockoutMemory.get(lockKey)
      const now = Date.now()
      if (!existing || now >= existing.resetAt) {
        lockoutMemory.set(lockKey, { count: 1, resetAt: now + (windowSec * 1000) })
      } else {
        existing.count += 1
      }
    }
  }
}

/**
 * Verify salted scrypt:<saltHex>:<hashHex> password hash cleanly using timingSafeEqual.
 * Plaintext and unsalted SHA-256 hashes are rejected everywhere.
 */
export function verifyPassword(password, storedValue) {
  if (typeof password !== 'string' || !password || typeof storedValue !== 'string' || !storedValue.trim()) {
    return false
  }

  const trimmed = storedValue.trim()
  if (!trimmed.startsWith('scrypt:')) {
    return false
  }

  const parts = trimmed.split(':')
  if (parts.length !== 3) return false
  const [, saltHex, hashHex] = parts
  if (!saltHex || saltHex.length < 16 || !hashHex || hashHex.length < 64) return false

  try {
    const saltBuf = Buffer.from(saltHex, 'hex')
    const expectedBuf = Buffer.from(hashHex, 'hex')
    if (saltBuf.length < 8 || expectedBuf.length < 32) return false
    const derived = crypto.scryptSync(password, saltBuf, expectedBuf.length)
    return derived.length === expectedBuf.length && crypto.timingSafeEqual(derived, expectedBuf)
  } catch {
    return false
  }
}

export function verifyAdminCredentials(username, password) {
  const expectedUser = (process.env.ADMIN_USER || '').trim()
  const expectedHash = (process.env.ADMIN_PASSWORD_HASH || '').trim()

  if (!expectedUser || !expectedHash || !expectedHash.startsWith('scrypt:')) {
    return { configured: false, valid: false }
  }

  if (typeof username !== 'string' || typeof password !== 'string') {
    return { configured: true, valid: false }
  }

  const userOk = constantTimeEqual(username.trim(), expectedUser)
  const passOk = verifyPassword(password, expectedHash)

  return { configured: true, valid: userOk && passOk }
}

/**
 * Resolve configured client accounts from CLIENT_ACCOUNTS_JSON (salted scrypt passwordHash required).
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
  if (!match || !match.passwordHash) {
    return { configured: true, account: null }
  }

  const passOk = verifyPassword(password, String(match.passwordHash))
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
