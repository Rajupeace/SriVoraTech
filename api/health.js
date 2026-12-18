import { connectToDatabase } from './_lib/mongodb.js'
import { getRedisClient } from './_lib/ratelimit.js'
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

  const mongoConfigured = Boolean(process.env.MONGODB_URI)
  const redisConfigured = Boolean(process.env.REDIS_URL || process.env.KV_URL || process.env.UPSTASH_REDIS_URL)

  const services = {
    mongodb: mongoConfigured ? 'unavailable' : 'not_configured',
    redis: redisConfigured ? 'unavailable' : 'not_configured'
  }

  // Probe MongoDB primary database when configured
  if (mongoConfigured) {
    try {
      const { db } = await connectToDatabase()
      if (db) {
        await db.admin().ping()
        services.mongodb = 'ok'
      }
    } catch (err) {
      logger.warn({ msg: 'Health check MongoDB ping failed', err: err.message })
      services.mongodb = 'unavailable'
    }
  }

  // Probe Redis distributed rate-limit store when configured
  if (redisConfigured) {
    let probeClient = null
    let timeoutId = null
    try {
      probeClient = getRedisClient(process.env.REDIS_URL || process.env.KV_URL || process.env.UPSTASH_REDIS_URL)
      if (probeClient) {
        const pong = await Promise.race([
          probeClient.ping(),
          new Promise((_, reject) => {
            timeoutId = setTimeout(() => reject(new Error('timeout')), 1800)
          })
        ])
        services.redis = pong === 'PONG' ? 'ok' : 'unavailable'
      }
    } catch (err) {
      logger.warn({ msg: 'Health check Redis ping failed', err: err.message })
      services.redis = 'unavailable'
    } finally {
      if (timeoutId) clearTimeout(timeoutId)
      if (probeClient && typeof probeClient.disconnect === 'function') {
        try { probeClient.disconnect() } catch {}
      }
    }
  }

  const primaryDbDown = mongoConfigured && services.mongodb !== 'ok'
  const redisDegraded = redisConfigured && services.redis !== 'ok'
  const overallStatus = primaryDbDown || redisDegraded ? 'degraded' : 'ok'
  const httpStatus = primaryDbDown ? 503 : 200

  return res.status(httpStatus).json({
    status: overallStatus,
    uptime: Math.floor((Date.now() - PROCESS_STARTED_AT) / 1000),
    timestamp: new Date().toISOString(),
    services
  })
}
