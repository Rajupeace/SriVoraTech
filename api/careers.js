import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import multer from 'multer'
import { connectToDatabase } from './_lib/mongodb.js'
import { checkRateLimit, hashClientIp } from './_lib/ratelimit.js'
import {
  applyCors,
  applySecurityHeaders,
  sanitizeText,
  validatePhone,
  validateSafeHttpUrl,
  redactRef
} from './_lib/security.js'
import { careersPayloadSchema } from './_lib/schemas.js'
import { logger } from './_lib/logger.js'
import {
  MAX_RESUME_BYTES,
  isObjectStorageConfigured,
  uploadResumeToObjectStorage,
  validateAndScanResume
} from './_lib/storage.js'

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_BYTES,
    files: 1,
    fields: 30,
    fieldSize: 64 * 1024
  }
})

function parseMultipartIfPresent(req, res) {
  const ct = String(req.headers['content-type'] || '').toLowerCase()
  if (!ct.includes('multipart/form-data') || req.file !== undefined) {
    return Promise.resolve()
  }

  return new Promise((resolve, reject) => {
    memoryUpload.single('resume')(req, res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })
}

function saveLocalResumeFile(filename, fileBuffer) {
  if (process.env.VERCEL || !filename || !Buffer.isBuffer(fileBuffer)) return false
  try {
    const resumesDir = path.join(process.cwd(), 'private_data', 'resumes')
    if (!fs.existsSync(resumesDir)) fs.mkdirSync(resumesDir, { recursive: true })
    fs.writeFileSync(path.join(resumesDir, path.basename(filename)), fileBuffer)
    return true
  } catch {
    return false
  }
}

function saveLocalApplicationFallback(record) {
  if (process.env.VERCEL) return false
  try {
    const privateDir = path.join(process.cwd(), 'private_data')
    if (!fs.existsSync(privateDir)) fs.mkdirSync(privateDir, { recursive: true })
    const filePath = path.join(privateDir, 'applications.json')
    let existing = []
    if (fs.existsSync(filePath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'))
        if (Array.isArray(parsed)) existing = parsed
      } catch {}
    }
    const { _localResumeBuffer, ...cleanRecord } = record || {}
    existing.push(cleanRecord)
    fs.writeFileSync(filePath, JSON.stringify(existing, null, 2))
    return true
  } catch {
    return false
  }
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
  const rateLimit = await checkRateLimit(`careers:${clientIp}`, { maxRequests: 5, windowSeconds: 600, keyPrefix: 'rl:careers' })
  if (rateLimit.serviceUnavailable) {
    return res.status(503).json({
      success: false,
      message: 'Application submission service is temporarily unavailable. Please email contact@srivoratech.in.'
    })
  }
  if (!rateLimit.allowed) {
    res.setHeader('Retry-After', rateLimit.ttl || 600)
    return res.status(429).json({
      success: false,
      message: 'Application submission limit reached. Please try again in a few minutes.'
    })
  }

  try {
    try {
      await parseMultipartIfPresent(req, res)
    } catch (uploadErr) {
      const status = uploadErr.code === 'LIMIT_FILE_SIZE' ? 413 : 400
      return res.status(status).json({
        success: false,
        message: uploadErr.code === 'LIMIT_FILE_SIZE'
          ? 'Resume file exceeds the 5MB size limit.'
          : uploadErr.message || 'Invalid resume file upload.'
      })
    }

    let body = req.body || {}
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body)
      } catch {
        return res.status(400).json({ success: false, message: 'Malformed JSON payload.' })
      }
    }

    const parsed = careersPayloadSchema.safeParse(body)
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Invalid application payload.'
      })
    }

    const data = parsed.data
    if (!validatePhone(data.phone)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid phone number.' })
    }

    const resumeUrl = (data.resume || data.resumeLink || '').trim()
    const portfolioUrl = (data.portfolio || '').trim()

    if (portfolioUrl && !validateSafeHttpUrl(portfolioUrl)) {
      return res.status(400).json({ success: false, message: 'Portfolio / GitHub / LinkedIn URL must start with http:// or https://.' })
    }

    const applicationId = `APP-${crypto.randomBytes(6).toString('hex').toUpperCase()}`

    let fileBuffer = null
    if (req.file) {
      fileBuffer = req.file.buffer || (req.file.path && fs.existsSync(req.file.path) ? fs.readFileSync(req.file.path) : null)
      const fileCheck = await validateAndScanResume({
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        buffer: fileBuffer,
        applicationId
      })
      if (!fileCheck.valid) {
        return res.status(fileCheck.status || 400).json({ success: false, message: fileCheck.error })
      }
    }

    if (!fileBuffer && !validateSafeHttpUrl(resumeUrl, { required: true })) {
      return res.status(400).json({
        success: false,
        message: 'Upload a PDF/DOC/DOCX resume (max 5MB) or provide a valid Resume URL starting with http:// or https://.'
      })
    }

    const urlObj = new URL(req.url || '/api/careers', 'http://localhost')
    const queryType = urlObj.searchParams.get('type')
    const appType = (queryType || data.type || 'fresher').toLowerCase().includes('exp') ? 'Experienced' : 'Fresher'

    let resumeMetadata = null
    if (fileBuffer) {
      if (isObjectStorageConfigured()) {
        resumeMetadata = await uploadResumeToObjectStorage({
          buffer: fileBuffer,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          applicationId
        })
      } else if (!process.env.VERCEL) {
        const ext = path.extname(req.file.originalname || '').toLowerCase() || '.pdf'
        resumeMetadata = {
          storage: 'local_private',
          filename: `${Date.now()}-${crypto.randomBytes(12).toString('hex')}${ext}`,
          size: fileBuffer.length,
          mimetype: req.file.mimetype
        }
      } else if (!validateSafeHttpUrl(resumeUrl)) {
        return res.status(503).json({
          success: false,
          message: 'Direct file storage is not configured on this server. Please provide a Google Drive / hosted Resume URL instead.'
        })
      }
    }

    let ipToken = 'unknown'
    try {
      ipToken = hashClientIp(clientIp)
    } catch {}

    const applicationRecord = {
      id: applicationId,
      applicationId,
      type: appType,
      fullName: sanitizeText(data.fullName, 120),
      email: data.email.toLowerCase(),
      phone: sanitizeText(data.phone, 32),
      category: sanitizeText(data.category || '', 100),
      role: sanitizeText(data.role, 100),
      skills: sanitizeText(data.skills, 400),
      portfolio: portfolioUrl,
      resume: resumeUrl,
      resumeFile: resumeMetadata,
      whySriVoraTech: sanitizeText(data.whySriVoraTech, 2000),
      college: appType === 'Fresher' ? sanitizeText(data.college || '', 160) : '',
      degree: appType === 'Fresher' ? sanitizeText(data.degree || '', 120) : '',
      graduationYear: appType === 'Fresher' ? sanitizeText(data.graduationYear || '', 20) : '',
      company: appType === 'Experienced' ? sanitizeText(data.company || '', 160) : '',
      designation: appType === 'Experienced' ? sanitizeText(data.designation || '', 120) : '',
      yearsOfExperience: appType === 'Experienced' ? sanitizeText(data.yearsOfExperience || '', 40) : '',
      noticePeriod: appType === 'Experienced' ? sanitizeText(data.noticePeriod || '', 40) : '',
      submittedAt: new Date().toISOString(),
      clientIpToken: ipToken
    }

    let persisted = false
    try {
      const { db } = await connectToDatabase()
      if (db) {
        await db.collection('career_applications').insertOne(applicationRecord, { writeConcern: { w: 'majority' } })
        persisted = true
      }
    } catch (dbErr) {
      logger.warn({ msg: 'Careers MongoDB write fallback', err: dbErr.message })
    }

    const googleScriptUrl = (process.env.GOOGLE_SCRIPT_URL || '').trim()
    if (googleScriptUrl) {
      try {
        const resp = await fetch(googleScriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({
            ...applicationRecord,
            clientIpToken: undefined
          })
        })
        if (resp.ok) persisted = true
      } catch (err) {
        logger.warn({ msg: 'Careers webhook sync warning', err: err.message })
      }
    }

    if (resumeMetadata?.storage === 'local_private' && fileBuffer) {
      saveLocalResumeFile(resumeMetadata.filename, fileBuffer)
    }

    if (!persisted && !process.env.VERCEL) {
      const savedLocal = saveLocalApplicationFallback(applicationRecord)
      if (savedLocal) persisted = true
    }

    if (!persisted) {
      return res.status(503).json({
        success: false,
        message: 'Application storage is temporarily unavailable. Please email your resume to contact@srivoratech.in.'
      })
    }

    logger.info({ msg: 'Career application processed', type: appType, ref: redactRef(applicationId), hasUpload: Boolean(resumeMetadata) })

    return res.status(200).json({
      success: true,
      applicationId,
      resumeStoredIn: resumeMetadata?.storage || (resumeUrl ? 'url' : 'none'),
      message: `${appType} application submitted successfully!`
    })
  } catch (err) {
    logger.error({ msg: 'Careers application processing failed', err: err.message })
    return res.status(500).json({
      success: false,
      message: 'Unable to submit application right now. Please email contact@srivoratech.in.'
    })
  }
}
