import crypto from 'crypto'
import { connectToDatabase } from './_lib/mongodb.js'
import { checkRateLimit, hashClientIp } from './_lib/ratelimit.js'
import { applyCors, applySecurityHeaders, redactRef } from './_lib/security.js'
import { newsletterSchema } from './_lib/schemas.js'
import { logger } from './_lib/logger.js'

export default async function handler(req, res) {
  applySecurityHeaders(req, res)
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')

  if (!applyCors(req, res, { isPrivate: false, allowPublicGet: false, methods: 'POST,OPTIONS' })) {
    return
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' })
  }

  const clientIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown'
  const rate = await checkRateLimit(`newsletter:${clientIp}`, { maxRequests: 5, windowSeconds: 600, keyPrefix: 'rl:newsletter' })
  if (rate.serviceUnavailable) {
    return res.status(503).json({
      success: false,
      message: 'Subscription service is temporarily unavailable. Please email contact@srivoratech.in.'
    })
  }
  if (!rate.allowed) {
    res.setHeader('Retry-After', rate.ttl || 600)
    return res.status(429).json({ success: false, message: 'Too many subscription attempts. Please try again later.' })
  }

  try {
    let body = req.body || {}
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body)
      } catch {
        return res.status(400).json({ success: false, message: 'Malformed JSON payload.' })
      }
    }

    const parsed = newsletterSchema.safeParse(body)
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Please enter a valid email address.'
      })
    }

    const emailNormalized = parsed.data.email.toLowerCase()
    const subId = `SUB-${crypto.randomBytes(6).toString('hex').toUpperCase()}`
    let ipToken = 'unknown'
    try {
      ipToken = hashClientIp(clientIp)
    } catch {}

    const subscriberRecord = {
      subscriberId: subId,
      email: emailNormalized,
      source: 'footer_digest',
      subscribedAt: new Date().toISOString(),
      ipToken
    }

    let persisted = false
    try {
      const { db } = await connectToDatabase()
      if (db) {
        await db.collection('newsletter_subscribers').updateOne(
          { email: emailNormalized },
          { $setOnInsert: subscriberRecord, $set: { lastRequestedAt: subscriberRecord.subscribedAt } },
          { upsert: true }
        )
        persisted = true
      }
    } catch (err) {
      logger.warn({ msg: 'Newsletter MongoDB write failed', err: err.message })
    }

    const googleScriptUrl = (process.env.GOOGLE_SCRIPT_URL || '').trim()
    if (!persisted && googleScriptUrl) {
      try {
        const resp = await fetch(googleScriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ formType: 'newsletter', ...subscriberRecord, ipToken: undefined })
        })
        if (resp.ok) persisted = true
      } catch (err) {
        logger.warn({ msg: 'Newsletter webhook fallback failed', err: err.message })
      }
    }

    if (!persisted && process.env.NODE_ENV !== 'production') {
      if (!global._svt_newsletter_dev) global._svt_newsletter_dev = new Set()
      global._svt_newsletter_dev.add(emailNormalized)
      persisted = true
    }

    if (!persisted) {
      return res.status(503).json({
        success: false,
        message: 'Newsletter storage is temporarily unavailable. Please email contact@srivoratech.in.'
      })
    }

    logger.info({ msg: 'Newsletter subscription recorded', ref: redactRef(subId) })
    return res.status(200).json({
      success: true,
      message: 'Subscribed to SriVoraTech Engineering Updates.'
    })
  } catch (err) {
    logger.error({ msg: 'Newsletter handler error', err: err.message })
    return res.status(500).json({ success: false, message: 'Unable to process subscription right now.' })
  }
}
