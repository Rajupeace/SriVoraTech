import http from 'http'
import { spawn } from 'child_process'

const PORT = 3211

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = ''
      res.on('data', (chunk) => { body += chunk })
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body
        })
      })
    })
    req.on('error', reject)
    if (postData) req.write(postData)
    req.end()
  })
}

async function waitForServerReady(port, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await makeRequest({ hostname: '127.0.0.1', port, path: '/api/health', method: 'GET' })
      if (res.statusCode === 200 || res.statusCode === 503) return
    } catch {}
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error(`Local server did not become ready on port ${port} within ${timeoutMs}ms`)
}

async function runVerification() {
  console.log('── STARTING LOCAL FULL-SITE & ROUTE VERIFICATION ──\n')

  const serverProcess = spawn('node', ['server.js'], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'pipe']
  })

  const results = []
  const record = (name, pass, details = '') => {
    results.push({ test: name, pass: Boolean(pass), details })
    console.log(`  ${pass ? 'PASS' : 'FAIL'}: ${name}${details ? ` (${details})` : ''}`)
  }

  try {
    await waitForServerReady(PORT)

    // 1. Health check
    const health = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: '/api/health', method: 'GET' })
    const healthJson = JSON.parse(health.body || '{}')
    record('GET /api/health', health.statusCode === 200 && healthJson.status === 'ok', `status=${health.statusCode}`)

    // 2. Reviews API (valid JSON even with 0 approved reviews)
    const reviews = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: '/api/reviews', method: 'GET' })
    const reviewsParsed = JSON.parse(reviews.body || '{}')
    record('GET /api/reviews', reviews.statusCode === 200 && reviewsParsed.success === true && Array.isArray(reviewsParsed.reviews), `count=${reviewsParsed.totalCount}`)

    // 3. Contact API validation (rejects invalid input with 400)
    const invalidPayload = JSON.stringify({ name: 'T', email: 'bad @email', message: 'short' })
    const invalidContact = await makeRequest({
      hostname: '127.0.0.1',
      port: PORT,
      path: '/api/contact',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(invalidPayload)
      }
    }, invalidPayload)
    record('POST /api/contact invalid payload -> 400', invalidContact.statusCode === 400, `status=${invalidContact.statusCode}`)

    // 4. Canonical Sitemap & Robots
    const sitemap = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: '/sitemap.xml', method: 'GET' })
    record('GET /sitemap.xml', sitemap.statusCode === 200 && sitemap.body.includes('<urlset') && sitemap.body.includes('https://www.srivoratech.in/privacy'), `status=${sitemap.statusCode}`)

    const robots = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: '/robots.txt', method: 'GET' })
    record('GET /robots.txt', robots.statusCode === 200 && robots.body.includes('User-agent:'), `status=${robots.statusCode}`)

    // 5. Prerendered Valid Routes
    for (const validRoute of ['/', '/privacy', '/client-portal', '/blog/nextjs-15-seo-guide', '/services/ai-development']) {
      const resp = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: validRoute, method: 'GET' })
      record(`Valid route ${validRoute} -> 200`, resp.statusCode === 200 && resp.body.includes('<div id="root">'), `status=${resp.statusCode}`)
    }

    // 6. Real HTTP 404 for unknown routes & invalid slugs
    for (const badRoute of ['/nonexistent-route-xyz', '/blog/nonexistent-slug-xyz', '/services/nonexistent-slug-xyz']) {
      const resp = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: badRoute, method: 'GET' })
      record(`Unknown route ${badRoute} -> 404`, resp.statusCode === 404 && String(resp.headers['x-robots-tag'] || '').includes('noindex'), `status=${resp.statusCode}`)
    }
  } finally {
    try { serverProcess.kill() } catch {}
  }

  const passedCount = results.filter((r) => r.pass).length
  const failedCount = results.length - passedCount
  console.log(`\nFULL-SITE AUDIT SUMMARY: ${passedCount} PASSED, ${failedCount} FAILED`)

  if (results.length === 0 || failedCount > 0) {
    process.exit(1)
  }
}

runVerification().catch((err) => {
  console.error('Fatal full-site verification error:', err)
  process.exit(1)
})
