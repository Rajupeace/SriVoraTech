/**
 * Central Production Configuration Validator for SriVoraTech
 * Validates required runtime secrets, storage URIs, and CORS allowlists without logging secret values.
 */

const PLACEHOLDER_MARKERS = [
  'replace_with',
  'your_username',
  'your-cluster',
  'change_me',
  '<username>',
  '<password>',
  '<account-id>',
  'example'
]

export function isProductionEnv() {
  return process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production'
}

export function isPlaceholderValue(value) {
  if (typeof value !== 'string') return true
  const lower = value.trim().toLowerCase()
  if (!lower) return true
  return PLACEHOLDER_MARKERS.some((marker) => lower.includes(marker))
}

export function hasStrongEntropy(value, minLength = 32) {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (trimmed.length < minLength) return false
  if (isPlaceholderValue(trimmed)) return false
  const uniqueChars = new Set(trimmed).size
  return uniqueChars >= 10
}

export function getRedisConnectionUrl() {
  const url = (process.env.REDIS_URL || process.env.KV_URL || process.env.UPSTASH_REDIS_URL || '').trim()
  if (!url || isPlaceholderValue(url)) return ''
  return url
}

export function isValidScryptOrArgonHash(value) {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (isPlaceholderValue(trimmed)) return false
  if (trimmed.startsWith('scrypt:')) {
    const parts = trimmed.split(':')
    return parts.length === 3 && parts[1].length >= 16 && parts[2].length >= 64 && /^[a-f0-9]+$/i.test(parts[1]) && /^[a-f0-9]+$/i.test(parts[2])
  }
  return trimmed.startsWith('$argon2id$')
}

export function isValidAllowedOrigins(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return false
  const entries = raw.split(',').map((item) => item.trim()).filter(Boolean)
  if (entries.length === 0) return false
  return entries.every((entry) => {
    if (entry === '*') return false
    try {
      const parsed = new URL(entry)
      return parsed.protocol === 'https:' || parsed.protocol === 'http:'
    } catch {
      return false
    }
  })
}

export function validateProductionConfig() {
  const mongoUri = (process.env.MONGODB_URI || '').trim()
  const mongoDb = (process.env.MONGODB_DB || '').trim()
  const redisUrl = getRedisConnectionUrl()
  const ipHashSalt = (process.env.IP_HASH_SALT || '').trim()
  const sessionSecret = (process.env.SESSION_SECRET || '').trim()
  const adminUser = (process.env.ADMIN_USER || '').trim()
  const adminPasswordHash = (process.env.ADMIN_PASSWORD_HASH || '').trim()
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').trim()

  const checks = {
    mongodbUri: Boolean(mongoUri && !isPlaceholderValue(mongoUri) && /^mongodb(\+srv)?:\/\//.test(mongoUri)),
    mongodbDb: Boolean(mongoDb && !isPlaceholderValue(mongoDb)),
    redisUrl: Boolean(redisUrl && /^rediss?:\/\//.test(redisUrl)),
    ipHashSalt: hasStrongEntropy(ipHashSalt, 32),
    sessionSecret: hasStrongEntropy(sessionSecret, 32),
    adminUser: Boolean(adminUser && !isPlaceholderValue(adminUser)),
    adminPasswordHash: isValidScryptOrArgonHash(adminPasswordHash),
    allowedOrigins: isValidAllowedOrigins(allowedOrigins)
  }

  const missing = Object.entries(checks)
    .filter(([, ok]) => !ok)
    .map(([key]) => key)

  return {
    valid: missing.length === 0,
    missing,
    checks
  }
}

export default {
  isProductionEnv,
  hasStrongEntropy,
  getRedisConnectionUrl,
  isValidScryptOrArgonHash,
  validateProductionConfig
}
