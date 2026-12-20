/**
 * Real-time Ratings & Review Service
 * SriVoraTech Genuine Client Feedback Engine
 *
 * Security model:
 * - Admin authentication uses HttpOnly expiring cookies + double-submit CSRF headers.
 * - No credentials or long-lived tokens are stored in localStorage.
 */

let cachedCsrfToken = ''

export function getCsrfToken() {
  if (typeof document !== 'undefined') {
    const cookies = document.cookie.split(';').map(c => c.trim())
    const hostCookie = cookies.find(c => c.startsWith('__Host-svt_csrf='))
    if (hostCookie) {
      return decodeURIComponent(hostCookie.slice('__Host-svt_csrf='.length))
    }
    const localCookie = cookies.find(c => c.startsWith('svt_csrf='))
    if (localCookie) {
      return decodeURIComponent(localCookie.slice('svt_csrf='.length))
    }
  }
  return cachedCsrfToken || ''
}

export function clearLegacyAdminToken() {
  try {
    localStorage.removeItem('svt_admin_token')
  } catch {}
}

export async function checkAdminSession() {
  clearLegacyAdminToken()
  try {
    const res = await fetch('/api/reviews?action=session', {
      credentials: 'include',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
    if (!res.ok) return { authenticated: false }
    const data = await res.json()
    if (data?.csrfToken) cachedCsrfToken = data.csrfToken
    return {
      authenticated: Boolean(data?.authenticated),
      user: data?.user || null
    }
  } catch {
    return { authenticated: false }
  }
}

export async function adminLogout() {
  cachedCsrfToken = ''
  clearLegacyAdminToken()
  try {
    await fetch('/api/reviews?action=logout', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'X-CSRF-Token': getCsrfToken()
      }
    })
  } catch {}
}

function calculateMetrics(reviewsList = []) {
  const approved = reviewsList.filter(r => {
    if (!r) return false
    const s = String(r.status || '').trim().toLowerCase()
    const isInternal = Boolean(r.isFounder) ||
      (r.name && (r.name.toLowerCase().includes('founder') || r.name.toLowerCase().includes('ceo') || r.name.toLowerCase().includes('cto')))
    return s === 'approved' && !isInternal
  })

  approved.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))

  const totalCount = approved.length
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }

  approved.forEach(r => {
    const s = parseInt(r.star, 10)
    if (s >= 1 && s <= 5 && counts[s] !== undefined) {
      counts[s]++
    }
  })

  let averageRating = null
  let satisfactionRate = null
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }

  if (totalCount > 0) {
    const sum = approved.reduce((acc, curr) => acc + (parseInt(curr.star, 10) || 0), 0)
    averageRating = parseFloat((sum / totalCount).toFixed(1))

    Object.keys(counts).forEach(star => {
      distribution[star] = Math.round((counts[star] / totalCount) * 100)
    })

    const highRatings = counts[5] + counts[4]
    satisfactionRate = Math.round((highRatings / totalCount) * 100)
  }

  return {
    ratings: approved.map(r => parseInt(r.star, 10)),
    reviews: approved,
    totalCount,
    averageRating,
    distribution,
    counts,
    satisfactionRate
  }
}

let sessionReviews = []
let subscribers = []

function notifySubscribers() {
  const metrics = calculateMetrics(sessionReviews)
  subscribers.forEach(cb => {
    try { cb(metrics) } catch (e) { console.error('Rating subscriber error:', e) }
  })
}

export async function fetchLiveReviews() {
  try {
    const res = await fetch('/api/reviews', {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
    if (res.ok) {
      const data = await res.json()
      if (data && Array.isArray(data.reviews)) {
        sessionReviews = data.reviews
        notifySubscribers()
        return calculateMetrics(sessionReviews)
      }
    }
  } catch {}
  return calculateMetrics(sessionReviews)
}

export function subscribeToRatings(callback) {
  subscribers.push(callback)
  callback(calculateMetrics(sessionReviews))
  fetchLiveReviews()

  const interval = setInterval(fetchLiveReviews, 30000)

  return () => {
    subscribers = subscribers.filter(cb => cb !== callback)
    clearInterval(interval)
  }
}

export async function submitRating(reviewData) {
  const { name, email, star, comment, company, profileImagePreview, profileImage } = reviewData

  if (!name || !email || !star || !comment) {
    throw new Error('Name, email, star rating, and review comment are required.')
  }

  const payload = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    company: (company || '').trim(),
    star: parseInt(star, 10),
    comment: comment.trim(),
    profileImage: profileImage || profileImagePreview || ''
  }

  const res = await fetch('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}))
    throw new Error(errorBody.message || `Server error (${res.status}) while submitting review.`)
  }

  return {
    success: true,
    message: 'Thank you! Your review has been submitted for moderation and will appear after verification.'
  }
}

export async function adminLogin(username, password) {
  const u = (username || '').trim()
  const p = password || ''

  if (!u || !p) {
    throw new Error('Username and password are required.')
  }

  const response = await fetch('/api/reviews?action=login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: u, password: p })
  })

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.message || 'Authentication failed. Please verify your administrator credentials.')
  }

  const result = await response.json()
  if (result.csrfToken) cachedCsrfToken = result.csrfToken
  if (result.success) {
    return { success: true, user: result.user }
  }

  throw new Error('Authentication failed.')
}

export async function adminGetReviews({ search = '', rating = '', status = '' } = {}) {
  const params = new URLSearchParams()
  if (search) params.append('search', search)
  if (rating) params.append('rating', rating)
  if (status) params.append('status', status)

  const res = await fetch(`/api/reviews?action=admin_list&${params.toString()}`, {
    credentials: 'include',
    headers: { Accept: 'application/json' }
  })

  if (!res.ok) {
    throw new Error(`Admin fetch failed: HTTP ${res.status}`)
  }

  const data = await res.json()
  return data.reviews || []
}

export async function adminApproveReview(id) {
  const res = await fetch(`/api/reviews?action=approve&id=${encodeURIComponent(id)}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'X-CSRF-Token': getCsrfToken(),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ status: 'Approved' })
  })

  if (!res.ok) {
    throw new Error('Failed to approve review.')
  }
  await fetchLiveReviews()
  return res.json()
}

export async function adminRejectReview(id) {
  const res = await fetch(`/api/reviews?action=reject&id=${encodeURIComponent(id)}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'X-CSRF-Token': getCsrfToken(),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ status: 'Rejected' })
  })

  if (!res.ok) {
    throw new Error('Failed to reject review.')
  }
  await fetchLiveReviews()
  return res.json()
}

export async function adminEditReview(id, updates) {
  const res = await fetch(`/api/reviews?action=edit&id=${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'X-CSRF-Token': getCsrfToken(),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updates)
  })

  if (!res.ok) {
    throw new Error('Failed to update review.')
  }
  await fetchLiveReviews()
  return res.json()
}

export async function adminDeleteReview(id) {
  const res = await fetch(`/api/reviews?action=delete&id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: {
      'X-CSRF-Token': getCsrfToken()
    }
  })

  if (!res.ok) {
    throw new Error('Failed to delete review.')
  }
  await fetchLiveReviews()
  return res.json()
}

export async function markReviewHelpful(id) {
  try {
    await fetch(`/api/reviews?action=helpful&id=${encodeURIComponent(id)}`, { method: 'POST' })
  } catch {}
}

export async function incrementViewCount() {
  return 0
}
