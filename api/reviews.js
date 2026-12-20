import fs from 'fs'
import path from 'path'
import { connectToDatabase } from './_lib/mongodb.js'
import { checkRateLimit } from './_lib/ratelimit.js'
import { isProductionEnv } from './_lib/config.js'
import {
  applyCors,
  applySecurityHeaders,
  checkLoginLockout,
  clearSessionCookies,
  createSessionCookies,
  readSession,
  recordLoginAttempt,
  requireRole,
  sanitizeText,
  verifyAdminCredentials,
  verifyCsrf
} from './_lib/security.js'
import { adminLoginSchema, reviewEditSchema, reviewSubmitSchema } from './_lib/schemas.js'
import { logger } from './_lib/logger.js'

const DEFAULT_REVIEWS = []

function getWritableStoragePath() {
  const tmpPath = path.join('/tmp', 'reviews.json')
  const dataDir = path.join(process.cwd(), 'private_data')
  const dataPath = path.join(dataDir, 'reviews.json')

  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
    const testFile = path.join(dataDir, '.write_test')
    fs.writeFileSync(testFile, 'test')
    fs.unlinkSync(testFile)
    return dataPath
  } catch {
    return tmpPath
  }
}

function getLocalReviews() {
  const targetPath = getWritableStoragePath()
  try {
    if (fs.existsSync(targetPath)) {
      const data = fs.readFileSync(targetPath, 'utf8')
      const parsed = JSON.parse(data)
      if (Array.isArray(parsed)) {
        global._svt_in_memory_reviews = parsed
        return parsed
      }
    }
  } catch {}

  if (!global._svt_in_memory_reviews) {
    global._svt_in_memory_reviews = [...DEFAULT_REVIEWS]
  }
  return global._svt_in_memory_reviews
}

function saveLocalReviews(reviews) {
  global._svt_in_memory_reviews = reviews
  try {
    const targetPath = getWritableStoragePath()
    const dir = path.dirname(targetPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(targetPath, JSON.stringify(reviews, null, 2))
  } catch {}
}

async function getReviewsFromDb() {
  const localList = getLocalReviews()
  try {
    const { db } = await connectToDatabase()
    if (db) {
      const dbReviews = await db.collection('reviews').find({}).toArray()
      if (Array.isArray(dbReviews) && dbReviews.length > 0) {
        return dbReviews
      }
    }
  } catch (e) {
    logger.warn({ msg: 'Reviews MongoDB read fallback', err: e.message })
  }
  return localList
}

async function saveReviewToDb(review) {
  try {
    const { db } = await connectToDatabase()
    if (db) {
      await db.collection('reviews').updateOne(
        { id: review.id },
        { $set: review },
        { upsert: true }
      )
      return true
    }
  } catch (e) {
    logger.warn({ msg: 'Reviews MongoDB write failed', err: e.message })
  }
  return false
}

async function deleteReviewFromDb(id) {
  try {
    const { db } = await connectToDatabase()
    if (db) {
      await db.collection('reviews').deleteOne({
        $or: [{ id: String(id) }, { id: parseInt(id, 10) }]
      })
      return true
    }
  } catch (e) {
    logger.warn({ msg: 'Reviews MongoDB delete failed', err: e.message })
  }
  return false
}

function sanitizePublicReview(r) {
  return {
    id: r.id,
    name: r.name,
    company: r.company || '',
    star: r.star,
    comment: r.comment,
    adminReply: r.adminReply || '',
    helpfulCount: Number(r.helpfulCount || 0),
    date: r.date,
    timestamp: r.timestamp,
    verified: Boolean(r.verified),
    profileImage: typeof r.profileImage === 'string' && r.profileImage.startsWith('data:image/')
      ? r.profileImage
      : null
  }
}

function validateProfileImage(img) {
  if (!img || typeof img !== 'string') return ''
  const trimmed = img.trim()
  if (trimmed.length > 350 * 1024) return ''
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed
  }
  return ''
}

export default async function handler(req, res) {
  applySecurityHeaders(req, res)
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')

  const url = req.url || ''
  const urlObj = new URL(url, 'http://localhost')
  const action = (urlObj.searchParams.get('action') || '').toLowerCase()

  const isPrivateAction = ['login', 'logout', 'session', 'admin_list', 'approve', 'reject', 'edit', 'delete'].includes(action) ||
    url.includes('/login')

  if (!applyCors(req, res, {
    isPrivate: isPrivateAction,
    allowPublicGet: !isPrivateAction,
    methods: 'GET,POST,PUT,DELETE,OPTIONS'
  })) {
    return
  }

  const clientIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown'

  // ── 1. Admin Login ──
  if ((action === 'login' || url.includes('/login')) && req.method === 'POST') {
    const rate = await checkRateLimit(`admin_login:${clientIp}`, { maxRequests: 5, windowSeconds: 900, keyPrefix: 'rl:admin' })
    if (rate.serviceUnavailable) {
      return res.status(503).json({ success: false, message: 'Authentication rate limiter is unavailable on this server.' })
    }
    if (!rate.allowed) {
      res.setHeader('Retry-After', rate.ttl || 900)
      return res.status(429).json({ success: false, message: 'Too many login attempts. Please try again later.' })
    }

    let body = req.body || {}
    if (typeof body === 'string') {
      try { body = JSON.parse(body) } catch { body = {} }
    }

    const parsedLogin = adminLoginSchema.safeParse(body)
    if (!parsedLogin.success) {
      return res.status(400).json({ success: false, message: parsedLogin.error.issues[0]?.message || 'Username and password are required.' })
    }

    const lockout = await checkLoginLockout('admin', parsedLogin.data.username, clientIp)
    if (lockout.serviceUnavailable) {
      return res.status(503).json({ success: false, message: 'Authentication service is temporarily unavailable.' })
    }
    if (lockout.locked) {
      res.setHeader('Retry-After', lockout.retryAfter || 900)
      return res.status(429).json({ success: false, message: 'Too many failed attempts. Account temporarily locked.' })
    }

    const { configured, valid } = verifyAdminCredentials(parsedLogin.data.username, parsedLogin.data.password)
    if (!configured) {
      return res.status(503).json({ success: false, message: 'Administrator authentication is not configured on this server.' })
    }
    if (!valid) {
      await recordLoginAttempt(lockout.lockKey, false)
      logger.warn({ msg: 'Audit: admin login rejected' })
      return res.status(401).json({ success: false, message: 'Invalid credentials.' })
    }
    await recordLoginAttempt(lockout.lockKey, true)

    try {
      const { csrf } = createSessionCookies(req, res, {
        sub: parsedLogin.data.username,
        role: 'admin',
        name: 'Administrator',
        ttlSeconds: 7200
      })
      logger.info({ msg: 'Audit: admin session issued' })
      return res.status(200).json({
        success: true,
        user: { username: parsedLogin.data.username, role: 'admin' },
        csrfToken: csrf
      })
    } catch {
      return res.status(503).json({ success: false, message: 'Session secret is not configured.' })
    }
  }

  // ── 2. Admin Logout & Session Check ──
  if (action === 'logout' && req.method === 'POST') {
    const existingSession = await readSession(req)
    if (existingSession && !verifyCsrf(req, existingSession)) {
      return res.status(403).json({ success: false, error: 'Invalid or missing CSRF token.' })
    }
    await clearSessionCookies(req, res)
    return res.status(200).json({ success: true })
  }

  if (action === 'session' && req.method === 'GET') {
    const session = await readSession(req)
    if (!session || session.role !== 'admin') {
      return res.status(200).json({ authenticated: false })
    }
    return res.status(200).json({
      authenticated: true,
      user: { username: session.sub, role: 'admin' },
      csrfToken: session.csrf
    })
  }

  // ── 3. Admin Moderation Operations ──
  if (['admin_list', 'approve', 'reject', 'edit', 'delete'].includes(action)) {
    const session = await requireRole(req, res, ['admin'])
    if (!session) return

    const reviews = await getReviewsFromDb()
    const id = urlObj.searchParams.get('id')

    if (action === 'admin_list' && req.method === 'GET') {
      const searchQ = (urlObj.searchParams.get('search') || '').trim().toLowerCase()
      const ratingQ = urlObj.searchParams.get('rating') || ''
      const statusQ = (urlObj.searchParams.get('status') || '').trim().toLowerCase()
      const filtered = reviews.filter(r => {
        if (ratingQ && Number(r.star) !== Number(ratingQ)) return false
        if (statusQ && String(r.status || '').toLowerCase() !== statusQ) return false
        if (searchQ) {
          const match = [r.name, r.company, r.comment].some(v => String(v || '').toLowerCase().includes(searchQ))
          if (!match) return false
        }
        return true
      })
      return res.status(200).json({ success: true, reviews: filtered })
    }

    if (action === 'approve' && (req.method === 'POST' || req.method === 'PATCH')) {
      const match = reviews.find(r => String(r.id) === String(id))
      if (!match) return res.status(404).json({ success: false, message: 'Review not found.' })
      match.status = 'Approved'
      const savedDb = await saveReviewToDb(match)
      if (isProductionEnv() && !savedDb) {
        return res.status(503).json({ success: false, message: 'Database storage is temporarily unavailable.' })
      }
      if (!isProductionEnv()) saveLocalReviews(reviews)
      return res.status(200).json({ success: true, review: match })
    }

    if (action === 'reject' && (req.method === 'POST' || req.method === 'PATCH')) {
      const match = reviews.find(r => String(r.id) === String(id))
      if (!match) return res.status(404).json({ success: false, message: 'Review not found.' })
      match.status = 'Rejected'
      const savedDb = await saveReviewToDb(match)
      if (isProductionEnv() && !savedDb) {
        return res.status(503).json({ success: false, message: 'Database storage is temporarily unavailable.' })
      }
      if (!isProductionEnv()) saveLocalReviews(reviews)
      return res.status(200).json({ success: true, review: match })
    }

    if (action === 'edit' && req.method === 'PUT') {
      let body = req.body || {}
      if (typeof body === 'string') {
        try { body = JSON.parse(body) } catch { body = {} }
      }
      const parsedEdit = reviewEditSchema.safeParse(body)
      if (!parsedEdit.success) {
        return res.status(400).json({ success: false, message: parsedEdit.error.issues[0]?.message || 'Invalid review update payload.' })
      }

      const match = reviews.find(r => String(r.id) === String(id))
      if (!match) return res.status(404).json({ success: false, message: 'Review not found.' })

      const e = parsedEdit.data
      if (e.name !== undefined) match.name = sanitizeText(e.name, 100) || match.name
      if (e.comment !== undefined) match.comment = sanitizeText(e.comment, 2000) || match.comment
      if (e.company !== undefined) match.company = sanitizeText(e.company, 120)
      if (e.adminReply !== undefined) match.adminReply = sanitizeText(e.adminReply, 1000)
      if (e.star !== undefined) match.star = e.star

      const savedDb = await saveReviewToDb(match)
      if (isProductionEnv() && !savedDb) {
        return res.status(503).json({ success: false, message: 'Database storage is temporarily unavailable.' })
      }
      if (!isProductionEnv()) saveLocalReviews(reviews)
      return res.status(200).json({ success: true, review: match })
    }

    if (action === 'delete' && req.method === 'DELETE') {
      const filtered = reviews.filter(r => String(r.id) !== String(id))
      const deletedDb = await deleteReviewFromDb(id)
      if (isProductionEnv() && !deletedDb) {
        return res.status(503).json({ success: false, message: 'Database storage is temporarily unavailable.' })
      }
      if (!isProductionEnv()) saveLocalReviews(filtered)
      return res.status(200).json({ success: true, message: 'Review deleted.' })
    }

    return res.status(405).json({ success: false, message: 'Method Not Allowed' })
  }

  // ── 4. Helpful Vote ──
  if (action === 'helpful' && req.method === 'POST') {
    const rate = await checkRateLimit(`reviews_helpful:${clientIp}`, { maxRequests: 20, windowSeconds: 600, keyPrefix: 'rl:reviews' })
    if (rate.serviceUnavailable) {
      return res.status(503).json({ success: false, message: 'Review service is temporarily unavailable.' })
    }
    if (!rate.allowed) {
      return res.status(429).json({ success: false, message: 'Too many requests.' })
    }
    const id = urlObj.searchParams.get('id')
    const reviews = await getReviewsFromDb()
    const match = reviews.find(r => String(r.id) === String(id) && String(r.status || '').toLowerCase() === 'approved')
    if (!match) {
      return res.status(404).json({ success: false, message: 'Review not found.' })
    }
    match.helpfulCount = (Number(match.helpfulCount) || 0) + 1
    const savedDb = await saveReviewToDb(match)
    if (isProductionEnv() && !savedDb) {
      return res.status(503).json({ success: false, message: 'Database storage is temporarily unavailable.' })
    }
    if (!isProductionEnv()) saveLocalReviews(reviews)
    return res.status(200).json({ success: true, helpfulCount: match.helpfulCount })
  }

  // ── 5. Public GET /api/reviews ──
  if (req.method === 'GET') {
    const allReviews = await getReviewsFromDb()
    const approved = allReviews.filter(r => {
      if (!r) return false
      const s = String(r.status || '').toLowerCase()
      const isInternal = Boolean(r.isFounder) ||
        (r.name && (r.name.toLowerCase().includes('founder') || r.name.toLowerCase().includes('ceo') || r.name.toLowerCase().includes('cto')))
      return s === 'approved' && !isInternal
    })

    approved.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
    const totalApproved = approved.length

    let averageRating = null
    let satisfactionRate = null
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }

    if (totalApproved > 0) {
      const sum = approved.reduce((acc, curr) => acc + (parseInt(curr.star, 10) || 0), 0)
      averageRating = parseFloat((sum / totalApproved).toFixed(1))

      approved.forEach(r => {
        const s = parseInt(r.star, 10)
        if (s >= 1 && s <= 5 && counts[s] !== undefined) counts[s]++
      })

      Object.keys(counts).forEach(s => {
        distribution[s] = Math.round((counts[s] / totalApproved) * 100)
      })

      const highRatings = counts[5] + counts[4]
      satisfactionRate = Math.round((highRatings / totalApproved) * 100)
    }

    return res.status(200).json({
      success: true,
      reviews: approved.map(sanitizePublicReview),
      totalCount: totalApproved,
      averageRating,
      distribution,
      counts,
      satisfactionRate
    })
  }

  // ── 6. Public POST /api/reviews ──
  if (req.method === 'POST') {
    const rate = await checkRateLimit(`reviews_submit:${clientIp}`, { maxRequests: 5, windowSeconds: 600, keyPrefix: 'rl:reviews' })
    if (rate.serviceUnavailable) {
      return res.status(503).json({ success: false, message: 'Review submission service is temporarily unavailable.' })
    }
    if (!rate.allowed) {
      res.setHeader('Retry-After', rate.ttl || 600)
      return res.status(429).json({ success: false, message: 'Too many submissions. Please try again later.' })
    }

    let body = req.body || {}
    if (typeof body === 'string') {
      try { body = JSON.parse(body) } catch { body = {} }
    }

    const parsedSubmit = reviewSubmitSchema.safeParse(body)
    if (!parsedSubmit.success) {
      return res.status(400).json({
        success: false,
        message: parsedSubmit.error.issues[0]?.message || 'Name (min 2 chars), valid email, star rating (1-5), and review comment (min 10 chars) are required.'
      })
    }

    const d = parsedSubmit.data
    const newReview = {
      id: Date.now(),
      name: sanitizeText(d.name, 100),
      email: d.email.toLowerCase(),
      company: sanitizeText(d.company || '', 120),
      star: d.star,
      comment: sanitizeText(d.comment, 2000),
      profileImage: validateProfileImage(d.profileImage),
      helpfulCount: 0,
      status: 'Pending',
      isFounder: false,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      timestamp: Date.now()
    }

    const reviews = await getReviewsFromDb()
    reviews.push(newReview)
    const savedDb = await saveReviewToDb(newReview)
    if (isProductionEnv() && !savedDb) {
      return res.status(503).json({
        success: false,
        message: 'Review storage is temporarily unavailable. Please try again later.'
      })
    }
    if (!isProductionEnv()) {
      saveLocalReviews(reviews)
    }

    logger.info({ msg: 'Review queued for moderation', reviewId: newReview.id, stars: newReview.star })

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been submitted for moderation and will appear after verification.'
    })
  }

  return res.status(405).json({ success: false, message: 'Method Not Allowed' })
}
