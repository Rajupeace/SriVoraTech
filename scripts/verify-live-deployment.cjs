/**
 * Read-Only Production Deployment Smoke Verification (Zero Fake Leads)
 * Uses strictly safe GET/OPTIONS requests and fails with non-zero exit code on any failed assertion.
 */
const https = require('https')

let passes = 0
let failures = 0

function assert(cond, label) {
  if (!cond) {
    failures++
    console.error(`FAIL: ${label}`)
  } else {
    passes++
    console.log(`PASS: ${label}`)
  }
}

function fetchUrl(url, options = {}) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, { timeout: 15000, ...options }, (res) => {
      let data = ''
      res.on('data', (chunk) => { data += chunk })
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data
        })
      })
    })
    req.on('timeout', () => {
      req.destroy(new Error(`Request timeout for ${url}`))
    })
    req.on('error', reject)
    req.end()
  })
}

async function verifyLive() {
  console.log('========================================================')
  console.log('   SRIVORATECH READ-ONLY LIVE DEPLOYMENT VERIFICATION   ')
  console.log('========================================================\n')

  // 1. Apex Canonical Redirect (https://srivoratech.in -> https://www.srivoratech.in/)
  const apex = await fetchUrl('https://srivoratech.in/', { method: 'GET' })
  assert([301, 308].includes(apex.statusCode), `Apex redirects cleanly (got HTTP ${apex.statusCode})`)
  assert((apex.headers.location || '').startsWith('https://www.srivoratech.in'), `Apex redirect target is canonical www (got "${apex.headers.location || ''}")`)

  // 2. Canonical Homepage & Security Headers
  const home = await fetchUrl('https://www.srivoratech.in/', { method: 'GET' })
  assert(home.statusCode === 200, `Homepage returns HTTP 200 (got ${home.statusCode})`)
  assert(home.body.includes('<link rel="canonical" href="https://www.srivoratech.in/"'), 'Homepage canonical link uses www.srivoratech.in')
  assert(!home.body.includes('srivoratech.vercel.app'), 'Homepage contains no stale srivoratech.vercel.app links')
  assert(Boolean(home.headers['strict-transport-security']), 'HSTS header present on homepage')
  assert(home.headers['x-content-type-options'] === 'nosniff', 'X-Content-Type-Options: nosniff present')
  assert(Boolean(home.headers['content-security-policy']), 'Content-Security-Policy header enforced')

  // 3. Unknown Route Real HTTP 404 + noindex
  const notFound = await fetchUrl('https://www.srivoratech.in/nonexistent-smoke-route-404', { method: 'GET' })
  assert(notFound.statusCode === 404, `Unknown route returns HTTP 404 (got ${notFound.statusCode})`)
  assert(String(notFound.headers['x-robots-tag'] || '').includes('noindex') || notFound.body.includes('noindex'), '404 response includes noindex directive')

  // 4. robots.txt & canonical sitemap.xml
  const robots = await fetchUrl('https://www.srivoratech.in/robots.txt', { method: 'GET' })
  assert(robots.statusCode === 200, `robots.txt returns HTTP 200 (got ${robots.statusCode})`)
  assert(robots.body.includes('Disallow: /seo-dashboard'), 'robots.txt disallows /seo-dashboard')
  assert(robots.body.includes('Sitemap: https://www.srivoratech.in/sitemap.xml'), 'robots.txt lists canonical sitemap.xml')

  const sitemap = await fetchUrl('https://www.srivoratech.in/sitemap.xml', { method: 'GET' })
  assert(sitemap.statusCode === 200, `sitemap.xml returns HTTP 200 (got ${sitemap.statusCode})`)
  assert(!sitemap.body.includes('/seo-dashboard'), 'sitemap.xml excludes /seo-dashboard')
  assert(sitemap.body.includes('https://www.srivoratech.in/blog/terraform-kubernetes-gitops'), 'sitemap.xml includes terraform-kubernetes-gitops blog post')

  // 5. Public Reviews API & Private Admin Auth Rejection
  const reviews = await fetchUrl('https://www.srivoratech.in/api/reviews', { method: 'GET' })
  assert(reviews.statusCode === 200, `GET /api/reviews returns HTTP 200 (got ${reviews.statusCode})`)
  const reviewsJson = JSON.parse(reviews.body || '{}')
  assert(reviewsJson.success === true && Array.isArray(reviewsJson.reviews), 'GET /api/reviews returns expected JSON array shape')

  const unauthAdmin = await fetchUrl('https://www.srivoratech.in/api/applications', {
    method: 'GET',
    headers: { Origin: 'https://evil.example' }
  })
  assert([401, 403].includes(unauthAdmin.statusCode), `Unauthenticated cross-origin GET /api/applications denied (got ${unauthAdmin.statusCode})`)
  assert(!unauthAdmin.headers['access-control-allow-origin'], 'Unknown origin receives no Access-Control-Allow-Origin on private endpoint')

  // 6. Health Endpoint JSON Contract Check
  const health = await fetchUrl('https://www.srivoratech.in/api/health', { method: 'GET' })
  const healthJson = JSON.parse(health.body || '{}')
  assert([200, 503].includes(health.statusCode), `GET /api/health returns valid readiness status (got ${health.statusCode})`)
  assert(typeof healthJson.status === 'string' && typeof healthJson.uptime === 'number' && typeof healthJson.services === 'object', 'GET /api/health exposes expected JSON contract')
  assert(!health.body.includes('MONGODB_URI') && !health.body.includes('REDIS_URL') && !health.body.includes('SESSION_SECRET'), 'GET /api/health hides internal env var names/secrets')

  if (process.env.REQUIRE_PROD_HEALTH === 'true') {
    assert(health.statusCode === 200 && healthJson.status === 'ok', `Production health check strictly requires HTTP 200 ok (got ${health.statusCode} ${healthJson.status})`)
  }

  console.log(`\nLIVE AUDIT SUMMARY: ${passes} PASSED, ${failures} FAILED`)
  if (passes === 0 || failures > 0) {
    process.exit(1)
  }
}

verifyLive().catch((err) => {
  console.error('Fatal live smoke verification error:', err.message)
  process.exit(1)
})
