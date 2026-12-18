/**
 * Production Contact API Endpoint for SriVoraTech
 *
 * Strict Gate Compliance:
 * 1. MongoDB Atlas is the primary store with majority write concern & read-after-write verification.
 * 2. Distributed Redis rate limiting (max 5 submissions per 10 minutes per IP).
 * 3. Zod schema validation + strict RFC email validation (spaces, length, non-string types -> 400).
 * 4. Structured Pino JSON logging with automatic PII redaction.
 * 5. Returns HTTP 503 when neither primary DB nor configured webhook persists (zero false 200s).
 */

import crypto from 'crypto'
import { connectToDatabase, verifyDatabaseWrite } from './_lib/mongodb.js'
import { checkRateLimit, hashClientIp } from './_lib/ratelimit.js'
import { applyCors, applySecurityHeaders, redactRef, sanitizeText } from './_lib/security.js'
import { contactPayloadSchema } from './_lib/schemas.js'
import { logger } from './_lib/logger.js'

function getGoogleScriptUrl() {
  return (process.env.GOOGLE_SCRIPT_URL || '').trim()
}

export function validateEmail(email) {
  if (email === undefined || email === null) {
    return { valid: false, error: 'Email address is required.' }
  }

  if (typeof email !== 'string') {
    return { valid: false, error: 'Email must be a valid text string.' }
  }

  const trimmed = email.trim()

  if (trimmed.length === 0) {
    return { valid: false, error: 'Email address cannot be empty.' }
  }

  if (/\s/.test(trimmed)) {
    return { valid: false, error: 'Email address must not contain internal spaces or whitespace.' }
  }

  if (trimmed.length > 254) {
    return { valid: false, error: 'Email address must not exceed 254 characters.' }
  }

  const parts = trimmed.split('@')
  if (parts.length !== 2) {
    return { valid: false, error: 'Email must contain exactly one "@" symbol.' }
  }

  const [local, domain] = parts
  if (!local || local.length > 64) {
    return { valid: false, error: 'Email local part must be between 1 and 64 characters.' }
  }
  if (!domain || domain.length > 253) {
    return { valid: false, error: 'Email domain part must be between 1 and 253 characters.' }
  }

  if (local.includes('..') || domain.includes('..')) {
    return { valid: false, error: 'Email must not contain consecutive dots.' }
  }

  if (local.startsWith('.') || local.endsWith('.')) {
    return { valid: false, error: 'Email local part must not start or end with a dot.' }
  }

  const strictEmailRegex = /^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/
  if (!strictEmailRegex.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid official email address.' }
  }

  return { valid: true, normalized: trimmed.toLowerCase() }
}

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

  const rateLimit = await checkRateLimit(clientIp, { maxRequests: 5, windowSeconds: 600 })
  if (rateLimit.serviceUnavailable) {
    logger.warn({ msg: 'Rate limiter unavailable', error: rateLimit.error })
    return res.status(503).json({
      success: false,
      message: 'Our submission service is temporarily unavailable. Please email contact@srivoratech.in directly.'
    })
  }

  if (!rateLimit.allowed) {
    res.setHeader('Retry-After', rateLimit.ttl || 600)
    return res.status(429).json({
      success: false,
      message: 'Submission limit reached. Please wait a few minutes before submitting another enquiry.',
      retryAfter: rateLimit.ttl || 600
    })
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

    // Honeypot protection
    if (body.botCheck || body._gotcha || body.website_url) {
      return res.status(200).json({ success: true, message: 'Enquiry received.' })
    }

    // Zod schema validation
    const schemaCheck = contactPayloadSchema.safeParse(body)
    if (!schemaCheck.success) {
      return res.status(400).json({
        success: false,
        message: schemaCheck.error.issues[0]?.message || 'Invalid contact enquiry payload.'
      })
    }

    const parsedBody = schemaCheck.data
    const rawName = sanitizeText(String(parsedBody.name || parsedBody.fullName || ''), 100)
    const rawEmail = parsedBody.email
    const rawPhone = sanitizeText(String(parsedBody.phone || ''), 30)
    const rawCompany = sanitizeText(String(parsedBody.company || ''), 100)
    const rawBudget = sanitizeText(String(parsedBody.budget || ''), 50)
    const rawMessage = sanitizeText(String(parsedBody.message || parsedBody.whySriVoraTech || ''), 5000)
    const isTest = Boolean(parsedBody.isTest)

    if (!rawName || rawName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Name is required and must be at least 2 characters.'
      })
    }

    const emailResult = validateEmail(rawEmail)
    if (!emailResult.valid) {
      return res.status(400).json({
        success: false,
        message: emailResult.error
      })
    }
    const normalizedEmail = emailResult.normalized

    if (rawPhone) {
      const phoneRegex = /^[+\d\s().-]{7,30}$/
      if (!phoneRegex.test(rawPhone)) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid contact phone number.'
        })
      }
    }

    if (!rawMessage || rawMessage.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Message is required and must be at least 10 characters.'
      })
    }

    const enquiryId = `svt_enq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    const now = new Date()
    const retentionExpiry = new Date(now.getTime() + (180 * 24 * 60 * 60 * 1000))

    let ipToken = 'unknown'
    try {
      ipToken = hashClientIp(clientIp)
    } catch {
      ipToken = crypto.createHash('sha256').update(clientIp || 'unknown').digest('hex').substring(0, 24)
    }

    const enquiry = {
      enquiryId,
      type: 'Contact',
      name: rawName,
      email: normalizedEmail,
      phone: rawPhone || null,
      company: rawCompany || null,
      budget: rawBudget || null,
      message: rawMessage,
      submittedAt: now.toISOString(),
      createdAt: now,
      expiresAt: retentionExpiry,
      ipToken,
      isTest: isTest || undefined
    }

    let persisted = false
    let storageMethod = 'none'

    // Primary: MongoDB Atlas with majority write concern + read-after-write verification
    try {
      const { db, error: dbError } = await connectToDatabase()
      if (db) {
        await db.collection('contact_enquiries').insertOne(enquiry, {
          writeConcern: { w: 'majority', wtimeoutMS: 5000 }
        })
        const isCommitted = await verifyDatabaseWrite(db, 'contact_enquiries', { enquiryId })
        if (isCommitted) {
          persisted = true
          storageMethod = 'mongodb'
          logger.info({ msg: 'Contact enquiry persisted to MongoDB', enquiryId, ref: redactRef(enquiryId) })
        } else {
          logger.warn({ msg: 'MongoDB read-after-write verification failed', enquiryId })
        }
      } else {
        logger.warn({ msg: 'MongoDB unavailable for contact enquiry', error: dbError })
      }
    } catch (dbErr) {
      logger.warn({ msg: 'MongoDB write failed', err: dbErr.message })
    }

    // Secondary: Server-only Google Apps Script webhook
    const googleScriptUrl = getGoogleScriptUrl()
    if (googleScriptUrl) {
      try {
        const sheetsPayload = {
          formType: 'contact',
          timestamp: enquiry.submittedAt,
          fullName: rawName,
          email: normalizedEmail,
          phone: rawPhone || '',
          company: rawCompany || '',
          budget: rawBudget || '',
          message: rawMessage,
          enquiryId
        }

        if (!persisted) {
          const sheetsResponse = await fetch(googleScriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(8000),
            body: JSON.stringify(sheetsPayload)
          })
          if (sheetsResponse.ok) {
            persisted = true
            storageMethod = 'google_sheets'
            logger.info({ msg: 'Contact enquiry saved to Google Sheets', enquiryId })
          }
        } else if (!isTest) {
          fetch(googleScriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(8000),
            body: JSON.stringify(sheetsPayload)
          }).catch(err => {
            logger.warn({ msg: 'Secondary Google Sheets sync failed', err: err.message })
          })
        }
      } catch (sheetsErr) {
        logger.warn({ msg: 'Google Sheets integration error', err: sheetsErr.message })
      }
    }

    if (!persisted) {
      return res.status(503).json({
        success: false,
        message: 'Our primary database service is temporarily unavailable. Please email contact@srivoratech.in directly.'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Enquiry received successfully! Our team will contact you within 24 hours.',
      enquiryId,
      storageMethod
    })
  } catch (error) {
    logger.error({ msg: 'Contact API processing error', err: error.message })
    return res.status(500).json({
      success: false,
      message: 'An internal error occurred while processing your request. Please email contact@srivoratech.in.'
    })
  }
}
