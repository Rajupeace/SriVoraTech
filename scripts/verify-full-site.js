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
  console.log('── STARTING LOCAL FULL-SITE, NO-JS HTML, AEO & ROUTE VERIFICATION ──\n')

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

    // 1. Health & Public API Contracts
    const health = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: '/api/health', method: 'GET' })
    const healthJson = JSON.parse(health.body || '{}')
    record('GET /api/health', health.statusCode === 200 && healthJson.status === 'ok', `status=${health.statusCode}`)

    const reviews = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: '/api/reviews', method: 'GET' })
    const reviewsParsed = JSON.parse(reviews.body || '{}')
    record('GET /api/reviews', reviews.statusCode === 200 && reviewsParsed.success === true && Array.isArray(reviewsParsed.reviews), `count=${reviewsParsed.totalCount}`)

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

    // 2. Canonical Sitemap & Robots + Every Sitemap URL Returns HTTP 200
    const sitemap = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: '/sitemap.xml', method: 'GET' })
    record(
      'GET /sitemap.xml',
      sitemap.statusCode === 200 &&
        sitemap.body.includes('<urlset') &&
        !sitemap.body.includes('/admin/') &&
        !sitemap.body.includes('/client-portal') &&
        !sitemap.body.includes('/seo-dashboard') &&
        !sitemap.body.includes('https://srivoratech.in'),
      `status=${sitemap.statusCode}`
    )

    const locMatches = [...sitemap.body.matchAll(/<loc>(https:\/\/www\.srivoratech\.in([^<]*))<\/loc>/g)]
    let allSitemapOk = locMatches.length > 15
    for (const match of locMatches) {
      const targetPath = match[2] || '/'
      const r = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: targetPath, method: 'GET' })
      if (r.statusCode !== 200) {
        allSitemapOk = false
        record(`Sitemap URL ${targetPath} -> 200`, false, `got ${r.statusCode}`)
      }
    }
    record(`All ${locMatches.length} sitemap URLs return HTTP 200`, allSitemapOk)

    const robots = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: '/robots.txt', method: 'GET' })
    record('GET /robots.txt', robots.statusCode === 200 && robots.body.includes('Disallow: /admin/reviews'), `status=${robots.statusCode}`)

    // 3. No-JS Prerendered HTML Content, Unique H1, and Strict Per-Route Schema Validation
    const extractJsonLdTypes = (html) => {
      const types = []
      const matches = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
      for (const m of matches) {
        const parsed = JSON.parse(m[1])
        const collect = (node) => {
          if (!node || typeof node !== 'object') return
          if (Array.isArray(node)) return node.forEach(collect)
          if (node['@type']) {
            if (Array.isArray(node['@type'])) types.push(...node['@type'])
            else types.push(node['@type'])
          }
          if (Array.isArray(node['@graph'])) collect(node['@graph'])
          if (Array.isArray(node.blogPost)) collect(node.blogPost)
        }
        collect(parsed)
      }
      return types
    }

    const routeChecks = [
      {
        path: '/',
        expectH1: 'Custom software, AI &amp; cloud engineered to scale.',
        requireTypes: ['Organization', 'WebSite', 'ProfessionalService', 'FAQPage', 'BreadcrumbList'],
        forbidTypes: ['JobPosting', 'TechArticle']
      },
      {
        path: '/about',
        expectH1: 'About SriVoraTech',
        requireTypes: ['AboutPage', 'Organization', 'Person'],
        forbidTypes: ['FAQPage', 'JobPosting']
      },
      {
        path: '/founder',
        expectH1: 'Badisa Srikanth',
        requireTypes: ['ProfilePage', 'Person', 'Organization'],
        forbidTypes: ['JobPosting', 'TechArticle']
      },
      {
        path: '/services',
        expectH1: 'Custom Software, Applied AI',
        requireTypes: ['CollectionPage', 'ItemList'],
        forbidTypes: ['FAQPage', 'JobPosting']
      },
      {
        path: '/services/ai-development',
        expectH1: 'Applied AI Engineering',
        requireTypes: ['Service', 'FAQPage', 'BreadcrumbList'],
        forbidTypes: ['JobPosting', 'TechArticle'],
        alsoCheck: 'What SriVoraTech Provides'
      },
      {
        path: '/services/cloud-services',
        expectH1: 'Cloud Architecture',
        requireTypes: ['Service', 'FAQPage', 'BreadcrumbList'],
        forbidTypes: ['JobPosting']
      },
      {
        path: '/work',
        expectH1: 'Selected Work',
        requireTypes: ['CollectionPage', 'ItemList'],
        forbidTypes: ['FAQPage', 'JobPosting']
      },
      {
        path: '/case-studies',
        expectH1: 'SriVoraTech Case Studies',
        requireTypes: ['CollectionPage', 'ItemList'],
        forbidTypes: ['FAQPage', 'JobPosting']
      },
      {
        path: '/pricing',
        expectH1: 'Transparent Pricing',
        requireTypes: ['OfferCatalog', 'FAQPage'],
        forbidTypes: ['JobPosting', 'AggregateRating'],
        alsoCheck: 'Frequently Asked Questions'
      },
      {
        path: '/contact',
        expectH1: 'Contact SriVoraTech',
        requireTypes: ['ContactPage', 'Organization'],
        forbidTypes: ['FAQPage', 'JobPosting']
      },
      {
        path: '/locations/hyderabad',
        expectH1: 'Engineering in Hyderabad',
        requireTypes: ['LocalBusiness', 'ProfessionalService', 'FAQPage', 'BreadcrumbList'],
        forbidTypes: ['JobPosting', 'TechArticle']
      },
      {
        path: '/reviews',
        expectH1: 'Verified Client Reviews',
        requireTypes: ['CollectionPage'],
        forbidTypes: ['AggregateRating', 'Review', 'FAQPage', 'JobPosting']
      },
      {
        path: '/careers',
        expectH1: 'Join Our Team',
        requireTypes: ['CollectionPage', 'ItemList'],
        forbidTypes: ['JobPosting', 'FAQPage']
      },
      {
        path: '/careers/cloud-devops-engineer',
        expectH1: 'Cloud &amp; DevOps Engineer',
        requireTypes: ['JobPosting'],
        forbidTypes: ['FAQPage', 'TechArticle'],
        exactCount: { JobPosting: 1 }
      },
      {
        path: '/blog',
        expectH1: 'SriVoraTech Technical Engineering Blog',
        requireTypes: ['Blog', 'BlogPosting'],
        forbidTypes: ['FAQPage', 'JobPosting']
      },
      {
        path: '/blog/nextjs-15-seo-guide',
        expectH1: 'Next.js 15',
        requireTypes: ['TechArticle', 'BreadcrumbList'],
        forbidTypes: ['FAQPage', 'JobPosting']
      }
    ]

    for (const rc of routeChecks) {
      const resp = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: rc.path, method: 'GET' })
      const okStatus = resp.statusCode === 200
      const hasRouteH1 = resp.body.includes(`<h1>`) && resp.body.includes(rc.expectH1)
      const leaksHomeH1 = rc.path !== '/' && resp.body.includes('<h1>Custom software, AI &amp; cloud engineered to scale.</h1>')
      const schemaTypes = extractJsonLdTypes(resp.body)
      const missingTypes = (rc.requireTypes || []).filter((t) => !schemaTypes.includes(t))
      const leakedTypes = (rc.forbidTypes || []).filter((t) => schemaTypes.includes(t))
      let exactCountOk = true
      if (rc.exactCount) {
        for (const [k, expected] of Object.entries(rc.exactCount)) {
          if (schemaTypes.filter((t) => t === k).length !== expected) exactCountOk = false
        }
      }
      const hasAlso = rc.alsoCheck ? resp.body.includes(rc.alsoCheck) : true
      record(
        `No-JS HTML & Schema ${rc.path}`,
        okStatus && hasRouteH1 && !leaksHomeH1 && missingTypes.length === 0 && leakedTypes.length === 0 && exactCountOk && hasAlso,
        `types=[${[...new Set(schemaTypes)].join(',')}] missing=[${missingTypes}] leaked=[${leakedTypes}]`
      )
    }

    // 4. Restricted / Noindex Routes
    for (const noindexPath of ['/admin/reviews', '/client-portal', '/seo-dashboard']) {
      const resp = await makeRequest({ hostname: '127.0.0.1', port: PORT, path: noindexPath, method: 'GET' })
      record(`Noindex metadata on ${noindexPath}`, resp.statusCode === 200 && resp.body.includes('noindex, nofollow'))
    }

    // 5. Real HTTP 404 for unknown routes, invalid blog slugs, invalid service slugs & invalid job slugs
    for (const badRoute of [
      '/nonexistent-route-xyz',
      '/blog/nonexistent-slug-xyz',
      '/services/nonexistent-slug-xyz',
      '/careers/nonexistent-job-xyz'
    ]) {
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
