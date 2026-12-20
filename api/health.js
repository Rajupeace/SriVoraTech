import { connectToDatabase } from './_lib/mongodb.js'
import { getRedisClient } from './_lib/ratelimit.js'
import { getRedisConnectionUrl, isProductionEnv, validateProductionConfig } from './_lib/config.js'
import { applyCors, applySecurityHeaders } from './_lib/security.js'
import { logger } from './_lib/logger.js'

const PROCESS_STARTED_AT = Date.now()

export default async function handler(req, res) {
  applySecurityHeaders(req, res)
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')

  if (!applyCors(req, res, { isPrivate: false, allowPublicGet: true, methods: 'GET,OPTIONS' })) {
    return
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ status: 'error', message: 'Method Not Allowed' })
  }

  const isProd = isProductionEnv()
  const configValidation = validateProductionConfig()
  const redisUrl = getRedisConnectionUrl()
  const mongoConfigured = Boolean((process.env.MONGODB_URI || '').trim())
  const redisConfigured = Boolean(redisUrl)

  const readiness = {
    database: 'unavailable',
    rateLimit: 'unavailable',
    auth: configValidation.checks.sessionSecret &&
      configValidation.checks.adminUser &&
      configValidation.checks.adminPasswordHash &&
      configValidation.checks.ipHashSalt &&
      configValidation.checks.allowedOrigins
      ? 'ok'
      : 'unavailable'
  }

  // Probe MongoDB primary database
  if (configValidation.checks.mongodbUri && configValidation.checks.mongodbDb) {
    try {
      const { db } = await connectToDatabase()
      if (db) {
        await db.admin().ping()
        readiness.database = 'ok'
      }
    } catch (err) {
      logger.warn({ msg: 'Health check database ping failed', err: err.message })
    }
  }

  // Probe Redis distributed store
  if (redisConfigured) {
    let probeClient = null
    let timeoutId = null
    try {
      probeClient = getRedisClient(redisUrl)
      if (probeClient) {
        const pong = await Promise.race([
          probeClient.ping(),
          new Promise((_, reject) => {
            timeoutId = setTimeout(() => reject(new Error('timeout')), 1800)
          })
        ])
        if (pong === 'PONG') {
          readiness.rateLimit = 'ok'
        }
      }
    } catch (err) {
      logger.warn({ msg: 'Health check Redis ping failed', err: err.message })
    } finally {
      if (timeoutId) clearTimeout(timeoutId)
      if (probeClient && typeof probeClient.disconnect === 'function') {
        try { probeClient.disconnect() } catch {}
      }
    }
  }

  const prodReady =
    configValidation.valid &&
    readiness.database === 'ok' &&
    readiness.rateLimit === 'ok' &&
    readiness.auth === 'ok'

  const devDbDown = mongoConfigured && readiness.database !== 'ok'
  const devRedisDown = redisConfigured && readiness.rateLimit !== 'ok'

  const isHealthy = isProd ? prodReady : (!devDbDown && !devRedisDown)
  const overallStatus = isHealthy ? 'ok' : 'degraded'
  const httpStatus = isHealthy ? 200 : 503

  if (isProd && !isHealthy) {
    logger.warn({
      msg: 'Production health readiness check failed',
      missingCount: configValidation.missing.length,
      database: readiness.database,
      rateLimit: readiness.rateLimit,
      auth: readiness.auth
    })
  }

  return res.status(httpStatus).json({
    status: overallStatus,
    uptime: Math.floor((Date.now() - PROCESS_STARTED_AT) / 1000),
    timestamp: new Date().toISOString(),
    services: readiness
  })
}
