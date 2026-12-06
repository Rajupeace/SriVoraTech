import crypto from 'crypto'
import { connectToDatabase } from './mongodb.js'
import { checkRateLimit, hashClientIp } from './ratelimit.js'
import {
  applyCors,
  applySecurityHeaders,
  sanitizeText,
  validateEmail,
  validatePhone,
  validateSafeHttpUrl,
  redactRef
} from './security.js'

const GOOGLE_SCRIPT_URL = (process.env.GOOGLE_SCRIPT_URL || '').trim()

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
  if (!rateLimit.allowed) {
    res.setHeader('Retry-After', rateLimit.ttl || 600)
    return res.status(429).json({
      success: false,
      message: 'Application submission limit reached. Please try again in a few minutes.'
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

    const urlObj = new URL(req.url || '/api/careers', 'http://localhost')
    const queryType = urlObj.searchParams.get('type')
    const appType = (queryType || body.type || 'fresher').toLowerCase() === 'experienced' ? 'Experienced' : 'Fresher'

    const fullName = sanitizeText(body.fullName || '', 120)
    const emailRaw = typeof body.email === 'string' ? body.email.trim() : ''
    const phoneRaw = typeof body.phone === 'string' ? body.phone.trim() : ''
    const role = sanitizeText(body.role || '', 100)
    const skills = sanitizeText(body.skills || '', 400)
    const portfolio = typeof body.portfolio === 'string' ? body.portfolio.trim() : ''
    const resume = typeof body.resume === 'string' ? body.resume.trim() : ''
    const whySriVoraTech = sanitizeText(body.whySriVoraTech || '', 2000)

    if (fullName.length < 2) {
      return res.status(400).json({ success: false, message: 'Full name is required (min 2 characters).' })
    }
    if (!validateEmail(emailRaw)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' })
    }
    if (!validatePhone(phoneRaw)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid phone number.' })
    }
    if (!role) {
      return res.status(400).json({ success: false, message: 'Please select a role.' })
    }
    if (skills.length < 2) {
      return res.status(400).json({ success: false, message: 'Please list at least one skill.' })
    }
    if (!validateSafeHttpUrl(portfolio, { required: true })) {
      return res.status(400).json({ success: false, message: 'Portfolio / GitHub / LinkedIn URL must start with http:// or https://.' })
    }
    if (!validateSafeHttpUrl(resume, { required: true })) {
      return res.status(400).json({ success: false, message: 'Resume / CV URL must start with http:// or https://.' })
    }
    if (whySriVoraTech.length < 5) {
      return res.status(400).json({ success: false, message: 'Please share why you would like to join SriVoraTech.' })
    }

    const applicationId = `APP-${crypto.randomBytes(6).toString('hex').toUpperCase()}`
    const applicationRecord = {
      applicationId,
      type: appType,
      fullName,
      email: emailRaw.toLowerCase(),
      phone: phoneRaw.slice(0, 32),
      category: sanitizeText(body.category || '', 100),
      role,
      skills,
      portfolio,
      resume,
      whySriVoraTech,
      college: appType === 'Fresher' ? sanitizeText(body.college || '', 160) : '',
      degree: appType === 'Fresher' ? sanitizeText(body.degree || '', 120) : '',
      graduationYear: appType === 'Fresher' ? sanitizeText(body.graduationYear || '', 20) : '',
      company: appType === 'Experienced' ? sanitizeText(body.company || '', 160) : '',
      designation: appType === 'Experienced' ? sanitizeText(body.designation || '', 120) : '',
      yearsOfExperience: appType === 'Experienced' ? sanitizeText(body.yearsOfExperience || '', 40) : '',
      noticePeriod: appType === 'Experienced' ? sanitizeText(body.noticePeriod || '', 40) : '',
      submittedAt: new Date().toISOString(),
      clientIpToken: hashClientIp(clientIp).token
    }

    let persisted = false
    try {
      const { db } = await connectToDatabase()
      if (db) {
        await db.collection('career_applications').insertOne(applicationRecord, { writeConcern: { w: 'majority' } })
        persisted = true
      }
    } catch (dbErr) {
      console.warn('[Careers API] DB write fallback:', dbErr.message)
    }

    if (GOOGLE_SCRIPT_URL) {
      try {
        const resp = await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...applicationRecord,
            clientIpToken: undefined
          })
        })
        if (resp.ok) persisted = true
      } catch (err) {
        console.warn('[Careers API] Webhook sync warning:', err.message)
      }
    }

    console.info(`[Careers API] Application processed ref=${redactRef(applicationId)} persisted=${persisted}`)

    return res.status(200).json({
      success: true,
      applicationId,
      message: `${appType} application submitted successfully!`
    })
  } catch (err) {
    console.error('[Careers API] Error processing application:', err.message)
    return res.status(500).json({
      success: false,
      message: 'Unable to submit application right now. Please email contact@srivoratech.in.'
    })
  }
}
