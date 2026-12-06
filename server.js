import express from 'express'
import multer from 'multer'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { GoogleSpreadsheet } from 'google-spreadsheet'
import dotenv from 'dotenv'
import contactHandler from './api/contact.js'
import reviewsHandler from './api/reviews.js'
import portalHandler from './api/portal.js'
import { checkRateLimit } from './api/ratelimit.js'
import {
  applyCors,
  applySecurityHeaders,
  clearSessionCookies,
  createSessionCookies,
  redactRef,
  requireRole,
  sanitizeText,
  verifyAdminCredentials,
  validateEmail,
  validatePhone,
  validateSafeHttpUrl
} from './api/security.js'

dotenv.config()

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1)

const PORT = Number(process.env.PORT) || 3001
const REPORT_ONLY_CSP = process.env.CSP_MODE === 'report-only'
const IS_PROD = process.env.NODE_ENV === 'production'

// 1. Production HTTPS redirect (when behind a TLS proxy on a non-localhost host)
const CANONICAL_HTTPS_HOST = 'www.srivoratech.in'
const ALLOWED_REDIRECT_HOSTS = new Set(['www.srivoratech.in', 'srivoratech.in'])
app.use((req, res, next) => {
  if (IS_PROD) {
    const rawHost = String(req.headers.host || '').split(':')[0].trim().toLowerCase()
    const isLocal = rawHost === 'localhost' || rawHost === '127.0.0.1'
    const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase()
    if (!isLocal && proto === 'http') {
      const targetHost = ALLOWED_REDIRECT_HOSTS.has(rawHost) ? rawHost : CANONICAL_HTTPS_HOST
      return res.redirect(301, `https://${targetHost}${req.originalUrl}`)
    }
  }
  next()
})

// 2. Global Security Headers (CSP, HSTS on HTTPS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy)
app.use((req, res, next) => {
  const isApi = req.path.startsWith('/api/')
  applySecurityHeaders(req, res, {
    isHtml: !isApi && !path.extname(req.path),
    reportOnlyCsp: REPORT_ONLY_CSP
  })
  next()
})

// 3. Body Parsers with strict size bounds (prevent oversized DoS payloads)
app.use(express.json({ limit: '512kb' }))
app.use(express.urlencoded({ extended: true, limit: '512kb' }))

// 4. Private Storage Directories (NEVER served statically)
const privateDataDir = path.join(process.cwd(), 'private_data')
const privateResumesDir = path.join(privateDataDir, 'resumes')
if (!fs.existsSync(privateResumesDir)) {
  fs.mkdirSync(privateResumesDir, { recursive: true })
}
const localDataPath = path.join(privateDataDir, 'applications.json')

// 5. Hardened Multer Resume Upload Config (5MB, strict extension + MIME + magic bytes)
const ALLOWED_RESUME_EXTENSIONS = new Set(['.pdf', '.doc', '.docx'])
const ALLOWED_RESUME_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
])

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, privateResumesDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase()
    const safeExt = ALLOWED_RESUME_EXTENSIONS.has(ext) ? ext : '.bin'
    const token = crypto.randomBytes(16).toString('hex')
    cb(null, `${Date.now()}-${token}${safeExt}`)
  }
})

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB strict ceiling
    files: 1,
    fields: 30,
    fieldSize: 64 * 1024
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase()
    if (!ALLOWED_RESUME_EXTENSIONS.has(ext) || !ALLOWED_RESUME_MIMES.has(file.mimetype)) {
      return cb(new Error('Only PDF, DOC, and DOCX resume files (max 5MB) are allowed.'))
    }
    cb(null, true)
  }
})

function verifyResumeMagicBytes(filePath, ext) {
  let fd
  try {
    fd = fs.openSync(filePath, 'r')
    const buf = Buffer.alloc(8)
    const bytesRead = fs.readSync(fd, buf, 0, 8, 0)
    if (bytesRead < 4) return false

    if (ext === '.pdf') {
      return buf.subarray(0, 5).toString('ascii') === '%PDF-'
    }
    if (ext === '.doc') {
      return buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0
    }
    if (ext === '.docx') {
      return buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05)
    }
    return false
  } catch {
    return false
  } finally {
    if (fd !== undefined) fs.closeSync(fd)
  }
}

function safeUnlink(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath)
  } catch {}
}

// 6. Optional Google Sheets sync
let sheet = null
async function initGoogleSheets() {
  try {
    const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID
    const credentialsPath = path.join(process.cwd(), 'credentials.json')
    if (!spreadsheetId || !fs.existsSync(credentialsPath)) return
    const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'))
    const doc = new GoogleSpreadsheet(spreadsheetId)
    if (typeof doc.useServiceAccountAuth === 'function') {
      await doc.useServiceAccountAuth({
        client_email: credentials.client_email,
        private_key: credentials.private_key
      })
    }
    await doc.loadInfo()
    sheet = doc.sheetsByIndex[0]
  } catch (err) {
    console.warn('[Sheets] Optional initialization skipped:', err.message)
  }
}
initGoogleSheets()

async function addRowToSheet(rowData) {
  if (!sheet) return
  try {
    await sheet.addRow(rowData)
  } catch (error) {
    console.warn('[Sheets] Row sync failed:', error.message)
  }
}

function loadLocalApplications() {
  try {
    if (fs.existsSync(localDataPath)) {
      const parsed = JSON.parse(fs.readFileSync(localDataPath, 'utf8'))
      if (Array.isArray(parsed)) return parsed
    }
  } catch {}
  return []
}

const applications = loadLocalApplications()

function saveApplicationLocally(application) {
  try {
    applications.push(application)
    fs.writeFileSync(localDataPath, JSON.stringify(applications, null, 2))
  } catch (err) {
    console.error('[Careers] Local store write error:', err.message)
  }
}

// 7. Mount Shared Hardened API Handlers (Contact, Reviews, Client Portal)
app.all('/api/contact', (req, res) => contactHandler(req, res))
app.all('/api/reviews', (req, res) => reviewsHandler(req, res))
app.all('/api/portal', (req, res) => portalHandler(req, res))
app.all('/api/portal/*', (req, res) => portalHandler(req, res))

// Legacy alias routes backed by hardened session + CSRF auth
app.post('/api/admin/login', (req, res) => {
  req.url = '/api/reviews?action=login'
  return reviewsHandler(req, res)
})
app.post('/api/admin/logout', (req, res) => {
  clearSessionCookies(req, res)
  return res.json({ success: true })
})
app.get('/api/admin/reviews', (req, res) => {
  const qs = new URLSearchParams(req.query || {})
  qs.set('action', 'admin_list')
  req.url = `/api/reviews?${qs.toString()}`
  return reviewsHandler(req, res)
})

// 8. Hardened Careers Application Endpoints (JSON or Multipart Upload)
function handleResumeUploadMiddleware(req, res, next) {
  const ct = String(req.headers['content-type'] || '').toLowerCase()
  if (!ct.includes('multipart/form-data')) {
    return next()
  }
  upload.single('resume')(req, res, (err) => {
    if (err) {
      const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400
      return res.status(status).json({
        success: false,
        message: err.code === 'LIMIT_FILE_SIZE'
          ? 'Resume file exceeds the 5MB size limit.'
          : err.message || 'Invalid resume file upload.'
      })
    }
    next()
  })
}

async function processCareerApplication(req, res, appType) {
  if (!applyCors(req, res, { isPrivate: false, allowPublicGet: false, methods: 'POST,OPTIONS' })) {
    return
  }

  const clientIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown'
  const rate = await checkRateLimit(`careers:${clientIp}`, { maxRequests: 5, windowSeconds: 600 })
  if (!rate.allowed) {
    safeUnlink(req.file?.path)
    res.setHeader('Retry-After', rate.ttl || 600)
    return res.status(429).json({
      success: false,
      message: 'Submission limit reached. Please try again in a few minutes.'
    })
  }

  const resumeFile = req.file
  try {
    if (resumeFile) {
      const ext = path.extname(resumeFile.originalname || '').toLowerCase()
      if (!verifyResumeMagicBytes(resumeFile.path, ext)) {
        safeUnlink(resumeFile.path)
        return res.status(400).json({
          success: false,
          message: 'Uploaded resume file failed binary signature verification. Upload a genuine PDF, DOC, or DOCX file.'
        })
      }
    }

    const body = req.body || {}
    const fullName = sanitizeText(body.fullName || '', 120)
    const emailRaw = typeof body.email === 'string' ? body.email.trim() : ''
    const phoneRaw = typeof body.phone === 'string' ? body.phone.trim() : ''
    const role = sanitizeText(body.role || '', 100)
    const skills = sanitizeText(body.skills || '', 400)
    const portfolio = typeof body.portfolio === 'string' ? body.portfolio.trim() : ''
    const resumeUrl = typeof body.resume === 'string' ? body.resume.trim() : ''
    const whySriVoraTech = sanitizeText(body.whySriVoraTech || '', 2000)

    if (fullName.length < 2) {
      safeUnlink(resumeFile?.path)
      return res.status(400).json({ success: false, message: 'Full name is required (min 2 characters).' })
    }
    if (!validateEmail(emailRaw)) {
      safeUnlink(resumeFile?.path)
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' })
    }
    if (!validatePhone(phoneRaw)) {
      safeUnlink(resumeFile?.path)
      return res.status(400).json({ success: false, message: 'Please enter a valid phone number.' })
    }
    if (!role) {
      safeUnlink(resumeFile?.path)
      return res.status(400).json({ success: false, message: 'Please select a role.' })
    }
    if (portfolio && !validateSafeHttpUrl(portfolio)) {
      safeUnlink(resumeFile?.path)
      return res.status(400).json({ success: false, message: 'Portfolio link must start with http:// or https://.' })
    }
    if (!resumeFile && !validateSafeHttpUrl(resumeUrl, { required: true })) {
      return res.status(400).json({ success: false, message: 'Provide a valid Resume URL (http/https) or upload a PDF/DOC/DOCX file.' })
    }

    const applicationId = `APP-${crypto.randomBytes(6).toString('hex').toUpperCase()}`
    const application = {
      id: applicationId,
      type: appType,
      fullName,
      email: emailRaw.toLowerCase(),
      phone: phoneRaw.slice(0, 32),
      category: sanitizeText(body.category || '', 100),
      role,
      skills,
      portfolio,
      resumeUrl: resumeFile ? '' : resumeUrl,
      resumeFile: resumeFile ? {
        filename: resumeFile.filename,
        size: resumeFile.size,
        mimetype: resumeFile.mimetype
      } : null,
      college: appType === 'Fresher' ? sanitizeText(body.college || '', 160) : '',
      degree: appType === 'Fresher' ? sanitizeText(body.degree || '', 120) : '',
      graduationYear: appType === 'Fresher' ? sanitizeText(body.graduationYear || '', 20) : '',
      company: appType === 'Experienced' ? sanitizeText(body.company || '', 160) : '',
      designation: appType === 'Experienced' ? sanitizeText(body.designation || '', 120) : '',
      yearsOfExperience: appType === 'Experienced' ? sanitizeText(body.yearsOfExperience || '', 40) : '',
      noticePeriod: appType === 'Experienced' ? sanitizeText(body.noticePeriod || '', 40) : '',
      whySriVoraTech,
      submittedAt: new Date().toISOString()
    }

    saveApplicationLocally(application)

    addRowToSheet({
      'Application ID': application.id,
      Type: appType,
      'Full Name': application.fullName,
      Email: application.email,
      Phone: application.phone,
      Role: application.role,
      Skills: application.skills,
      Portfolio: application.portfolio,
      'Submitted At': application.submittedAt
    }).catch(() => {})

    console.info(`[Careers] Processed ${appType} application ref=${redactRef(application.id)}`)

    return res.status(200).json({
      success: true,
      message: 'Application submitted successfully',
      applicationId: application.id
    })
  } catch (err) {
    safeUnlink(resumeFile?.path)
    console.error('[Careers] Application processing error:', err.message)
    return res.status(500).json({
      success: false,
      message: 'Error processing application'
    })
  }
}

app.options('/api/apply/*', (req, res) => {
  applyCors(req, res, { isPrivate: false, allowPublicGet: false, methods: 'POST,OPTIONS' })
})
app.post('/api/apply/fresher', handleResumeUploadMiddleware, (req, res) => processCareerApplication(req, res, 'Fresher'))
app.post('/api/apply/experienced', handleResumeUploadMiddleware, (req, res) => processCareerApplication(req, res, 'Experienced'))

// 9. Restricted Admin Applications & Stored Resume Download (Never Public)
app.get('/api/applications', (req, res) => {
  if (!applyCors(req, res, { isPrivate: true, methods: 'GET,OPTIONS' })) return
  const session = requireRole(req, res, ['admin'])
  if (!session) return
  res.setHeader('Cache-Control', 'no-store')
  return res.json({ success: true, applications })
})

app.get('/api/admin/resumes/:filename', (req, res) => {
  if (!applyCors(req, res, { isPrivate: true, methods: 'GET,OPTIONS' })) return
  const session = requireRole(req, res, ['admin'])
  if (!session) return

  const safeName = path.basename(String(req.params.filename || ''))
  if (!safeName || safeName !== req.params.filename) {
    return res.status(400).json({ success: false, error: 'Invalid filename.' })
  }
  const target = path.resolve(privateResumesDir, safeName)
  if (!target.startsWith(path.resolve(privateResumesDir) + path.sep) || !fs.existsSync(target)) {
    return res.status(404).json({ success: false, error: 'Resume not found.' })
  }

  res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`)
  res.setHeader('Cache-Control', 'no-store')
  return res.sendFile(target)
})

// 10. Public Static Assets & SEO Endpoints
const publicDir = path.join(process.cwd(), 'public')
const distDir = path.join(process.cwd(), 'dist')

app.get('/sitemap.xml', (req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  res.sendFile(path.join(publicDir, 'sitemap.xml'))
})

app.get('/sitemap_index.xml', (req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  res.sendFile(path.join(publicDir, 'sitemap_index.xml'))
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
  app.use(express.static(distDir))
}
app.use(express.static(publicDir))

app.get('/api/health', (req, res) => {
  if (!applyCors(req, res, { isPrivate: false, allowPublicGet: true, methods: 'GET,OPTIONS' })) return
  res.json({ status: 'ok', serverTime: new Date().toISOString() })
})

// SPA Fallback Route
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API endpoint not found.' })
  }

  const distIndex = path.join(distDir, 'index.html')
  const rootIndex = path.join(process.cwd(), 'index.html')

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  if (fs.existsSync(distIndex)) return res.sendFile(distIndex)
  if (fs.existsSync(rootIndex)) return res.sendFile(rootIndex)
  next()
})

// Global Error Handler (never leak stack traces or internal file paths)
app.use((error, req, res, next) => {
  console.error('[Server] Unhandled error:', error?.code || 'ERR_INTERNAL')
  res.status(error?.status || 500).json({
    success: false,
    message: 'Internal server error'
  })
})

app.listen(PORT, () => {
  console.log(`SriVoraTech server listening on http://localhost:${PORT} (csp=${REPORT_ONLY_CSP ? 'report-only' : 'enforced'})`)
})
