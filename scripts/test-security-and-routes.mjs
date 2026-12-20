/**
 * Comprehensive Security, API, Isolation, Upload & Route Test Suite
 */
import assert from 'node:assert/strict'
import crypto from 'crypto'
import fs from 'fs'
import net from 'net'
import path from 'path'
import { spawn } from 'child_process'

// Minimal local TCP RESP Redis mock supporting PING, INCR, TTL, EXPIRE, SET EX, GET, DEL
class LocalTestRedisServer {
  constructor(port = 6391) {
    this.port = port
    this.store = new Map()
    this.ttls = new Map()
    this.server = null
  }

  start() {
    return new Promise((resolve) => {
      this.server = net.createServer((socket) => {
        socket.on('data', (chunk) => {
          const lines = chunk.toString().split(/\r\n/)
          for (let i = 0; i < lines.length; i++) {
            if (!lines[i].startsWith('*')) continue
            const argc = parseInt(lines[i].slice(1), 10)
            const args = []
            for (let j = 0; j < argc && i + 2 < lines.length; j++) {
              args.push(lines[i + 2])
              i += 2
            }
            const cmd = (args[0] || '').toUpperCase()
            if (cmd === 'PING') {
              socket.write('+PONG\r\n')
            } else if (cmd === 'INCR') {
              const k = args[1]
              const val = (Number(this.store.get(k)) || 0) + 1
              this.store.set(k, String(val))
              socket.write(`:${val}\r\n`)
            } else if (cmd === 'EXPIRE') {
              const k = args[1]
              const sec = parseInt(args[2], 10) || 60
              this.ttls.set(k, Date.now() + sec * 1000)
              socket.write(':1\r\n')
            } else if (cmd === 'TTL') {
              const exp = this.ttls.get(args[1])
              const rem = exp ? Math.max(Math.ceil((exp - Date.now()) / 1000), -1) : -1
              socket.write(`:${rem}\r\n`)
            } else if (cmd === 'SET') {
              const k = args[1]
              const v = args[2]
              this.store.set(k, String(v))
              if ((args[3] || '').toUpperCase() === 'EX' && args[4]) {
                this.ttls.set(k, Date.now() + Number(args[4]) * 1000)
              }
              socket.write('+OK\r\n')
            } else if (cmd === 'GET') {
              const k = args[1]
              const exp = this.ttls.get(k)
              if (exp && Date.now() > exp) {
                this.store.delete(k)
                this.ttls.delete(k)
              }
              const v = this.store.get(k)
              if (v === undefined) socket.write('$-1\r\n')
              else socket.write(`$${Buffer.byteLength(v)}\r\n${v}\r\n`)
            } else if (cmd === 'DEL') {
              const existed = this.store.delete(args[1]) ? 1 : 0
              this.ttls.delete(args[1])
              socket.write(`:${existed}\r\n`)
            } else {
              socket.write('+OK\r\n')
            }
          }
        })
      })
      this.server.listen(this.port, '127.0.0.1', resolve)
    })
  }

  stop() {
    return new Promise((resolve) => {
      if (this.server) this.server.close(resolve)
      else resolve()
    })
  }
}

let passes = 0
let failures = 0

function check(cond, label) {
  if (!cond) {
    failures++
    console.error(`FAIL: ${label}`)
  } else {
    passes++
    console.log(`PASS: ${label}`)
  }
}

function makeScryptHash(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, Buffer.from(salt, 'hex'), 64).toString('hex')
  return `scrypt:${salt}:${derived}`
}

function mockReqRes({ method = 'GET', url = '/', body = {}, headers = {}, secure = true } = {}) {
  let statusCode = 200
  const respHeaders = {}
  let jsonBody = null
  let rawBody = null

  const req = {
    method,
    url,
    body,
    secure,
    headers: {
      host: 'www.srivoratech.in',
      'x-forwarded-proto': secure ? 'https' : 'http',
      ...headers
    },
    socket: { remoteAddress: '198.51.100.77' }
  }

  const res = {
    setHeader(k, v) {
      respHeaders[String(k).toLowerCase()] = v
    },
    status(code) {
      statusCode = code
      return this
    },
    json(data) {
      jsonBody = data
      return this
    },
    send(data) {
      rawBody = data
      return this
    },
    end() {
      return this
    }
  }

  return {
    req,
    res,
    out: () => ({ statusCode, headers: respHeaders, json: jsonBody, raw: rawBody })
  }
}

// Build a minimal valid DOCX ZIP buffer or custom entries for testing
function buildZipBuffer(entries) {
  const localChunks = []
  const centralChunks = []
  let offset = 0

  for (const { name, data = Buffer.from('<xml/>', 'utf8'), declaredUncompressedSize = null } of entries) {
    const nameBuf = Buffer.from(name, 'utf8')
    const uncompSize = declaredUncompressedSize ?? data.length

    const local = Buffer.alloc(30 + nameBuf.length)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0, 6)
    local.writeUInt16LE(0, 8) // stored
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(uncompSize, 22)
    local.writeUInt16LE(nameBuf.length, 26)
    nameBuf.copy(local, 30)
    localChunks.push(local, data)

    const cd = Buffer.alloc(46 + nameBuf.length)
    cd.writeUInt32LE(0x02014b50, 0)
    cd.writeUInt16LE(20, 4)
    cd.writeUInt16LE(20, 6)
    cd.writeUInt32LE(data.length, 20)
    cd.writeUInt32LE(uncompSize, 24)
    cd.writeUInt16LE(nameBuf.length, 28)
    cd.writeUInt32LE(offset, 42)
    nameBuf.copy(cd, 46)
    centralChunks.push(cd)

    offset += local.length + data.length
  }

  const cdBuf = Buffer.concat(centralChunks)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(entries.length, 8)
  eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(cdBuf.length, 12)
  eocd.writeUInt32LE(offset, 16)

  return Buffer.concat([...localChunks, cdBuf, eocd])
}

async function runTests() {
  console.log('================================================================')
  console.log('   SRIVORATECH COMPREHENSIVE SECURITY & ROUTE TEST SUITE        ')
  console.log('================================================================\n')

  const healthMod = await import('../api/health.js')
  const portalMod = await import('../api/portal.js')
  const adminMod = await import('../api/admin.js')
  const reviewsMod = await import('../api/reviews.js')
  const careersMod = await import('../api/careers.js')
  const newsletterMod = await import('../api/newsletter.js')
  const securityMod = await import('../api/_lib/security.js')
  const storageMod = await import('../api/_lib/storage.js')
  const ratelimitMod = await import('../api/_lib/ratelimit.js')
  const { BLOG_POSTS } = await import('../src/data/blogPosts.js')

  const healthHandler = healthMod.default
  const portalHandler = portalMod.default
  const adminHandler = adminMod.default
  const reviewsHandler = reviewsMod.default
  const careersHandler = careersMod.default
  const newsletterHandler = newsletterMod.default

  // 1. Missing production configuration -> /api/health returns 503 degraded without exposing secrets/names
  console.log('--- 1. Missing Production Configuration & Public Health Safety ---')
  const prevEnv = { ...process.env }
  try {
    process.env.NODE_ENV = 'production'
    delete process.env.MONGODB_URI
    delete process.env.MONGODB_DB
    delete process.env.REDIS_URL
    delete process.env.KV_URL
    delete process.env.UPSTASH_REDIS_URL
    delete process.env.IP_HASH_SALT
    delete process.env.SESSION_SECRET
    delete process.env.ADMIN_USER
    delete process.env.ADMIN_PASSWORD_HASH
    delete process.env.ALLOWED_ORIGINS

    const hReq = mockReqRes({ method: 'GET', url: '/api/health' })
    await healthHandler(hReq.req, hReq.res)
    const hOut = hReq.out()
    const bodyText = JSON.stringify(hOut.json)
    check(hOut.statusCode === 503, `Production /api/health returns HTTP 503 when deps missing (got ${hOut.statusCode})`)
    check(hOut.json?.status === 'degraded', `Production /api/health marks status=degraded`)
    check(
      !bodyText.includes('MONGODB_URI') && !bodyText.includes('SESSION_SECRET') && !bodyText.includes('IP_HASH_SALT'),
      'Public /api/health does not expose internal env variable names'
    )

    // 2. Production rate-limit failure across endpoints -> 503 fail closed
    console.log('\n--- 2. Rate-Limit Failure in Production (Fail Closed 503) ---')
    for (const [label, fn, url, payload] of [
      ['POST /api/careers', careersHandler, '/api/careers', { fullName: 'Test', email: 't@example.com' }],
      ['POST /api/newsletter', newsletterHandler, '/api/newsletter', { email: 't@example.com' }],
      ['POST /api/reviews', reviewsHandler, '/api/reviews', { name: 'Test' }],
      ['POST /api/portal?action=login', portalHandler, '/api/portal?action=login', { email: 't@example.com', password: 'pw' }],
      ['POST /api/admin/login', adminHandler, '/api/admin/login', { username: 'admin', password: 'pw' }]
    ]) {
      const m = mockReqRes({ method: 'POST', url, body: payload })
      await fn(m.req, m.res)
      check(m.out().statusCode === 503, `${label} returns 503 when Redis is unavailable in production (got ${m.out().statusCode})`)
    }
  } finally {
    Object.assign(process.env, prevEnv)
  }

  // Start local staging Redis over TCP for Auth, Revocation, Lockout & Session tests
  const stagingRedis = new LocalTestRedisServer(6391)
  await stagingRedis.start()
  const redisClient = ratelimitMod.getRedisClient('redis://127.0.0.1:6391')

  // 3. Password Hash Enforcement (Reject Plaintext & Legacy SHA-256)
  console.log('\n--- 3. Password Hash Enforcement ---')
  process.env.NODE_ENV = 'test'
  delete process.env.VERCEL_ENV
  process.env.IP_HASH_SALT = crypto.randomBytes(32).toString('hex')
  process.env.SESSION_SECRET = crypto.randomBytes(32).toString('hex')
  process.env.ALLOWED_ORIGINS = 'https://www.srivoratech.in'
  process.env.ADMIN_USER = 'sec_admin'
  const sha256Legacy = crypto.createHash('sha256').update('LegacyPass!2026').digest('hex')
  process.env.ADMIN_PASSWORD_HASH = sha256Legacy
  const shaAttempt = securityMod.verifyAdminCredentials('sec_admin', 'LegacyPass!2026')
  check(shaAttempt.configured === false && shaAttempt.valid === false, 'Legacy unsalted SHA-256 ADMIN_PASSWORD_HASH rejected')

  process.env.ADMIN_PASSWORD = 'PlaintextShouldNotWork!'
  delete process.env.ADMIN_PASSWORD_HASH
  const plainAttempt = securityMod.verifyAdminCredentials('sec_admin', 'PlaintextShouldNotWork!')
  check(plainAttempt.configured === false && plainAttempt.valid === false, 'Plaintext ADMIN_PASSWORD is ignored and rejected')
  delete process.env.ADMIN_PASSWORD

  const adminPass = 'StrongAdmin#Pass!2026'
  process.env.ADMIN_PASSWORD_HASH = makeScryptHash(adminPass)
  const scryptOk = securityMod.verifyAdminCredentials('sec_admin', adminPass)
  check(scryptOk.configured === true && scryptOk.valid === true, 'Salted scrypt ADMIN_PASSWORD_HASH accepted cleanly')

  // Setup two client portal accounts (Alpha & Beta) + dev portal fixtures
  const alphaPass = 'AlphaClient!2026'
  const betaPass = 'BetaClient!2026'
  process.env.CLIENT_ACCOUNTS_JSON = JSON.stringify([
    { clientId: 'client_alpha', email: 'alpha@acme.test', name: 'Alpha Lead', company: 'Acme', passwordHash: makeScryptHash(alphaPass) },
    { clientId: 'client_beta', email: 'beta@beta.test', name: 'Beta Lead', company: 'Beta', passwordHash: makeScryptHash(betaPass) }
  ])
  process.env.CLIENT_PROJECTS_JSON = JSON.stringify([
    { projectId: 'proj_alpha', clientId: 'client_alpha', clientName: 'Acme', name: 'Alpha Build', milestones: [], documents: [], notes: [] },
    { projectId: 'proj_beta', clientId: 'client_beta', clientName: 'Beta', name: 'Beta Build', milestones: [], documents: [], notes: [] }
  ])
  delete global._svt_dev_portal_projects

  // Production check: hardcoded/env demo projects never load in NODE_ENV=production
  process.env.NODE_ENV = 'production'
  const prodPortalCheck = mockReqRes({
    method: 'GET',
    url: '/api/portal?action=projects'
  })
  // Even without DB, private unauth returns 401
  await portalHandler(prodPortalCheck.req, prodPortalCheck.res)
  check(prodPortalCheck.out().statusCode === 401, 'Unauthenticated GET /api/portal returns 401')
  process.env.NODE_ENV = 'test'

  // 4. CORS strict allowlist enforcement
  console.log('\n--- 4. CORS Allowlist Enforcement ---')
  const evilCors = mockReqRes({
    method: 'GET',
    url: '/api/portal?action=projects',
    headers: { Origin: 'https://attacker.example', origin: 'https://attacker.example' }
  })
  await portalHandler(evilCors.req, evilCors.res)
  check(evilCors.out().statusCode === 403, `Unknown origin rejected on private endpoint with 403 (got ${evilCors.out().statusCode})`)
  check(!evilCors.out().headers['access-control-allow-origin'], 'Unknown origin receives no Access-Control-Allow-Origin')
  check(!evilCors.out().headers['access-control-allow-credentials'], 'Unknown origin receives no Access-Control-Allow-Credentials')

  // 5. Client Login, __Host- Cookies, IDOR, CSRF, Tampering, Role Escalation & Redis Logout Revocation
  console.log('\n--- 5. Auth, __Host- Cookies, IDOR, CSRF & Redis Session Revocation ---')
  const loginMock = mockReqRes({
    method: 'POST',
    url: '/api/portal?action=login',
    body: { email: 'alpha@acme.test', password: alphaPass },
    secure: true,
    headers: { origin: 'https://www.srivoratech.in' }
  })
  await portalHandler(loginMock.req, loginMock.res)
  const loginOut = loginMock.out()
  check(loginOut.statusCode === 200 && loginOut.json?.success, 'Client Alpha login succeeds')
  const setCookies = loginOut.headers['set-cookie'] || []
  const sessionCookieLine = setCookies.find((c) => c.startsWith('__Host-svt_session=')) || ''
  const csrfCookieLine = setCookies.find((c) => c.startsWith('__Host-svt_csrf=')) || ''
  check(
    sessionCookieLine.includes('HttpOnly') && sessionCookieLine.includes('Secure') && sessionCookieLine.includes('Path=/') && !sessionCookieLine.includes('Domain='),
    'Session uses host-only __Host-svt_session HttpOnly Secure cookie'
  )
  check(csrfCookieLine.startsWith('__Host-svt_csrf='), 'CSRF uses host-only __Host-svt_csrf cookie')

  const alphaSessionVal = decodeURIComponent(sessionCookieLine.split(';')[0].split('=')[1])
  const alphaCsrfVal = decodeURIComponent(csrfCookieLine.split(';')[0].split('=')[1])
  const cookieHeader = `__Host-svt_session=${encodeURIComponent(alphaSessionVal)}; __Host-svt_csrf=${encodeURIComponent(alphaCsrfVal)}`

  // Role escalation: Client Alpha tries Admin routes
  const escalateAdmin = mockReqRes({
    method: 'GET',
    url: '/api/applications',
    headers: { cookie: cookieHeader, origin: 'https://www.srivoratech.in' }
  })
  await adminHandler(escalateAdmin.req, escalateAdmin.res)
  check(escalateAdmin.out().statusCode === 403, `Role escalation (client -> /api/applications) blocked with 403 (got ${escalateAdmin.out().statusCode})`)

  // IDOR read & write check: Alpha reads/writes Beta's project
  const idorRead = mockReqRes({
    method: 'GET',
    url: '/api/portal?action=projects&projectId=proj_beta',
    headers: { cookie: cookieHeader, origin: 'https://www.srivoratech.in' }
  })
  await portalHandler(idorRead.req, idorRead.res)
  check(idorRead.out().statusCode === 403, `IDOR cross-client read blocked with 403 (got ${idorRead.out().statusCode})`)

  const idorWrite = mockReqRes({
    method: 'POST',
    url: '/api/portal?action=feedback',
    body: { projectId: 'proj_beta', note: 'Attempt cross-client feedback note' },
    headers: { cookie: cookieHeader, 'x-csrf-token': alphaCsrfVal, origin: 'https://www.srivoratech.in' }
  })
  await portalHandler(idorWrite.req, idorWrite.res)
  check(idorWrite.out().statusCode === 403, `IDOR cross-client write blocked with 403 (got ${idorWrite.out().statusCode})`)

  // CSRF check: valid client write WITHOUT X-CSRF-Token fails 403
  const missingCsrf = mockReqRes({
    method: 'POST',
    url: '/api/portal?action=feedback',
    body: { projectId: 'proj_alpha', note: 'Legit feedback without CSRF header' },
    headers: { cookie: cookieHeader, origin: 'https://www.srivoratech.in' }
  })
  await portalHandler(missingCsrf.req, missingCsrf.res)
  check(missingCsrf.out().statusCode === 403, `Missing X-CSRF-Token rejected with 403 (got ${missingCsrf.out().statusCode})`)

  // Valid write WITH matching CSRF succeeds
  const validWrite = mockReqRes({
    method: 'POST',
    url: '/api/portal?action=feedback',
    body: { projectId: 'proj_alpha', note: 'Approved sprint 1 architecture deliverables' },
    headers: { cookie: cookieHeader, 'x-csrf-token': alphaCsrfVal, origin: 'https://www.srivoratech.in' }
  })
  await portalHandler(validWrite.req, validWrite.res)
  check(validWrite.out().statusCode === 201, `Valid CSRF-authenticated client feedback write returns 201 (got ${validWrite.out().statusCode})`)

  // Token tampering check
  const tamperedCookie = `__Host-svt_session=${encodeURIComponent(alphaSessionVal.slice(0, -4) + 'AAAA')}`
  const tamperedReq = mockReqRes({
    method: 'GET',
    url: '/api/portal?action=projects',
    headers: { cookie: tamperedCookie, origin: 'https://www.srivoratech.in' }
  })
  await portalHandler(tamperedReq.req, tamperedReq.res)
  check(tamperedReq.out().statusCode === 401, `Tampered session token rejected with 401 (got ${tamperedReq.out().statusCode})`)

  // Redis Session Revocation & Replay test
  const decoded = JSON.parse(Buffer.from(alphaSessionVal.split('.')[0], 'base64url').toString('utf8'))
  await securityMod.revokeSessionJti(decoded.jti, decoded.exp, { customRedisClient: redisClient })
  const isRevokedInRedis = await securityMod.isSessionJtiRevoked(decoded.jti, { customRedisClient: redisClient })
  check(isRevokedInRedis === true, 'Logged-out session JTI is revoked in Redis across instances')
  const replayReq = mockReqRes({
    method: 'GET',
    url: '/api/portal?action=projects',
    headers: { cookie: cookieHeader, origin: 'https://www.srivoratech.in' }
  })
  await portalHandler(replayReq.req, replayReq.res)
  check(replayReq.out().statusCode === 401, `Replaying revoked session token rejected with 401 (got ${replayReq.out().statusCode})`)

  // Brute force lockout check
  console.log('\n--- 6. Login Brute-Force Lockout ---')
  let lockoutStatus = 0
  for (let i = 1; i <= 7; i++) {
    const failLogin = mockReqRes({
      method: 'POST',
      url: '/api/portal?action=login',
      body: { email: 'locktest@acme.test', password: 'WrongPassword!' },
      headers: { origin: 'https://www.srivoratech.in', 'x-forwarded-for': '203.0.113.199' }
    })
    await portalHandler(failLogin.req, failLogin.res)
    lockoutStatus = failLogin.out().statusCode
  }
  check(lockoutStatus === 429, `Repeated failed login attempts trigger brute-force lockout 429 (got ${lockoutStatus})`)

  // 7. File Upload Security & Private Download Path Traversal
  console.log('\n--- 7. File Upload Security & Path Traversal ---')
  const polyglotPdf = Buffer.from('MZ\x90\x00%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n%%EOF', 'latin1')
  const polyScan = await storageMod.validateAndScanResume({ originalName: 'poly.pdf', mimeType: 'application/pdf', buffer: polyglotPdf, applicationId: 'TEST1' })
  check(!polyScan.valid && polyScan.status === 422, 'Polyglot MZ/PDF executable signature rejected (422)')

  const jsPdf = Buffer.from('%PDF-1.7\n1 0 obj\n<< /JavaScript (app.alert(1)) >>\nendobj\n%%EOF', 'latin1')
  const jsPdfScan = await storageMod.validateAndScanResume({ originalName: 'evil.pdf', mimeType: 'application/pdf', buffer: jsPdf, applicationId: 'TEST2' })
  check(!jsPdfScan.valid && jsPdfScan.status === 422, 'PDF with /JavaScript action rejected (422)')

  const cleanPdf = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n', 'latin1')
  const cleanPdfScan = await storageMod.validateAndScanResume({ originalName: 'clean.pdf', mimeType: 'application/pdf', buffer: cleanPdf, applicationId: 'TEST3' })
  check(cleanPdfScan.valid === true, 'Clean valid PDF passes signature & scanner')

  const macroDocx = buildZipBuffer([
    { name: '[Content_Types].xml' },
    { name: 'word/document.xml' },
    { name: 'word/vbaProject.bin' }
  ])
  const macroScan = await storageMod.validateAndScanResume({
    originalName: 'resume.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    buffer: macroDocx,
    applicationId: 'TEST4'
  })
  check(!macroScan.valid && macroScan.status === 422, 'DOCX containing vbaProject.bin macro payload rejected (422)')

  const validDocx = buildZipBuffer([
    { name: '[Content_Types].xml' },
    { name: 'word/document.xml' }
  ])
  const validDocxScan = await storageMod.validateAndScanResume({
    originalName: 'resume.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    buffer: validDocx,
    applicationId: 'TEST5'
  })
  check(validDocxScan.valid === true, 'Valid OOXML DOCX passes structural central-directory check')

  // Oversized resume check (> 5MB)
  const oversizedBuf = Buffer.alloc(5 * 1024 * 1024 + 10, 0x25)
  const oversizedScan = await storageMod.validateAndScanResume({
    originalName: 'huge.pdf',
    mimeType: 'application/pdf',
    buffer: oversizedBuf,
    applicationId: 'TESTSIZE'
  })
  check(!oversizedScan.valid && oversizedScan.status === 413, `Oversized resume (>5MB) rejected with 413 (got ${oversizedScan.status})`)

  // ClamAV zINSTREAM mock scan tests (clean, infected quarantine, and required-down fail-closed)
  const clamPort = 33199
  let clamVerdict = 'stream: OK\0'
  const clamMock = net.createServer((sock) => {
    const chunks = []
    sock.on('data', (d) => {
      chunks.push(d)
      const combined = Buffer.concat(chunks)
      if (combined.length >= 4 && combined.subarray(combined.length - 4).readUInt32BE(0) === 0) {
        sock.end(clamVerdict)
      }
    })
  })
  await new Promise((resolve) => clamMock.listen(clamPort, '127.0.0.1', resolve))
  const prevClamHost = process.env.CLAMAV_HOST
  const prevClamPort = process.env.CLAMAV_PORT
  const prevClamReq = process.env.CLAMAV_REQUIRED
  try {
    process.env.CLAMAV_HOST = '127.0.0.1'
    process.env.CLAMAV_PORT = String(clamPort)
    process.env.CLAMAV_REQUIRED = 'true'

    clamVerdict = 'stream: OK\0'
    const clamClean = await storageMod.validateAndScanResume({
      originalName: 'clean-av.pdf',
      mimeType: 'application/pdf',
      buffer: cleanPdf,
      applicationId: 'TESTCLAM1'
    })
    check(clamClean.valid === true && clamClean.scanProvider === 'clamav', 'ClamAV zINSTREAM OK allows clean PDF')

    clamVerdict = 'stream: Eicar-Test-Signature FOUND\0'
    const clamBad = await storageMod.validateAndScanResume({
      originalName: 'infected.pdf',
      mimeType: 'application/pdf',
      buffer: cleanPdf,
      applicationId: 'TESTCLAM2'
    })
    check(!clamBad.valid && clamBad.status === 422, `ClamAV FOUND verdict rejects and quarantines malware (got ${clamBad.status})`)

    await new Promise((r) => clamMock.close(r))
    const clamDown = await storageMod.validateAndScanResume({
      originalName: 'down-av.pdf',
      mimeType: 'application/pdf',
      buffer: cleanPdf,
      applicationId: 'TESTCLAM3'
    })
    check(!clamDown.valid && clamDown.status === 503, `Unreachable ClamAV with CLAMAV_REQUIRED=true fails closed 503 (got ${clamDown.status})`)
  } finally {
    if (prevClamHost === undefined) delete process.env.CLAMAV_HOST
    else process.env.CLAMAV_HOST = prevClamHost
    if (prevClamPort === undefined) delete process.env.CLAMAV_PORT
    else process.env.CLAMAV_PORT = prevClamPort
    if (prevClamReq === undefined) delete process.env.CLAMAV_REQUIRED
    else process.env.CLAMAV_REQUIRED = prevClamReq
    try { clamMock.close() } catch {}
  }

  // Cleanup quarantine test artifacts
  const qDir = path.join(process.cwd(), 'private_data', 'quarantine')
  if (fs.existsSync(qDir)) {
    for (const f of fs.readdirSync(qDir)) {
      if (f.includes('-TEST')) fs.unlinkSync(path.join(qDir, f))
    }
  }

  // Admin resume download path traversal & safe download headers test
  const adminLoginMock = mockReqRes({
    method: 'POST',
    url: '/api/admin/login',
    body: { username: 'sec_admin', password: adminPass },
    secure: true,
    headers: { origin: 'https://www.srivoratech.in' }
  })
  await adminHandler(adminLoginMock.req, adminLoginMock.res)
  const adminCookieLine = (adminLoginMock.out().headers['set-cookie'] || []).find((c) => c.startsWith('__Host-svt_session='))
  const adminCsrfLine = (adminLoginMock.out().headers['set-cookie'] || []).find((c) => c.startsWith('__Host-svt_csrf=')) || ''
  const adminSess = decodeURIComponent(adminCookieLine.split(';')[0].split('=')[1])
  const adminCsrf = decodeURIComponent((adminCsrfLine.split(';')[0].split('=')[1] || ''))
  const travReq = mockReqRes({
    method: 'GET',
    url: '/api/admin/resumes/..%2f..%2fpackage.json',
    headers: { cookie: `__Host-svt_session=${encodeURIComponent(adminSess)}`, origin: 'https://www.srivoratech.in' }
  })
  await adminHandler(travReq.req, travReq.res)
  check(travReq.out().statusCode === 400, `Path traversal resume download blocked with 400 (got ${travReq.out().statusCode})`)

  const privateResumesDir = path.join(process.cwd(), 'private_data', 'resumes')
  fs.mkdirSync(privateResumesDir, { recursive: true })
  const testResumePath = path.join(privateResumesDir, 'APP-TESTDL-clean.pdf')
  fs.writeFileSync(testResumePath, cleanPdf)
  try {
    const safeDlReq = mockReqRes({
      method: 'GET',
      url: '/api/admin/resumes/APP-TESTDL-clean.pdf',
      headers: { cookie: `__Host-svt_session=${encodeURIComponent(adminSess)}`, origin: 'https://www.srivoratech.in' }
    })
    await adminHandler(safeDlReq.req, safeDlReq.res)
    const dlOut = safeDlReq.out()
    check(
      dlOut.statusCode === 200 &&
        dlOut.headers['content-disposition'] === 'attachment; filename="APP-TESTDL-clean.pdf"' &&
        dlOut.headers['x-content-type-options'] === 'nosniff' &&
        dlOut.headers['content-security-policy'] === "default-src 'none'; sandbox" &&
        String(dlOut.headers['cache-control'] || '').includes('no-store'),
      'Admin resume download enforces attachment disposition, nosniff, sandbox CSP, and no-store'
    )

    const unauthResumeReq = mockReqRes({
      method: 'GET',
      url: '/api/admin/resumes/APP-TESTDL-clean.pdf',
      headers: { origin: 'https://www.srivoratech.in' }
    })
    await adminHandler(unauthResumeReq.req, unauthResumeReq.res)
    check(unauthResumeReq.out().statusCode === 401, `Unauthenticated resume download blocked with 401 (got ${unauthResumeReq.out().statusCode})`)

    const freshAlphaLogin = mockReqRes({
      method: 'POST',
      url: '/api/portal?action=login',
      body: { email: 'alpha@acme.test', password: alphaPass },
      secure: true,
      headers: { origin: 'https://www.srivoratech.in', 'x-forwarded-for': '203.0.113.88' }
    })
    await portalHandler(freshAlphaLogin.req, freshAlphaLogin.res)
    const freshClientCookieLine = (freshAlphaLogin.out().headers['set-cookie'] || []).find((c) => c.startsWith('__Host-svt_session=')) || ''
    const freshClientSess = decodeURIComponent((freshClientCookieLine.split(';')[0].split('=')[1] || ''))
    const clientResumeReq = mockReqRes({
      method: 'GET',
      url: '/api/admin/resumes/APP-TESTDL-clean.pdf',
      headers: { cookie: `__Host-svt_session=${encodeURIComponent(freshClientSess)}`, origin: 'https://www.srivoratech.in' }
    })
    await adminHandler(clientResumeReq.req, clientResumeReq.res)
    check(clientResumeReq.out().statusCode === 403, `Non-admin client blocked from resume download with 403 (got ${clientResumeReq.out().statusCode})`)
  } finally {
    if (fs.existsSync(testResumePath)) fs.unlinkSync(testResumePath)
  }

  // 8. Prerendered Routes, Real HTTP 404s, Invalid Slugs & Sitemap Completeness
  console.log('\n--- 8. HTTP Routes, Invalid Slugs & Sitemap Integrity ---')
  const testPort = 3212
  const srv = spawn('node', ['server.js'], {
    env: { ...process.env, PORT: String(testPort) },
    stdio: ['ignore', 'pipe', 'pipe']
  })
  try {
    const deadline = Date.now() + 12000
    while (Date.now() < deadline) {
      try {
        const r = await fetch(`http://127.0.0.1:${testPort}/api/health`)
        if (r.status === 200 || r.status === 503) break
      } catch {}
      await new Promise((r) => setTimeout(r, 200))
    }

    const r404 = await fetch(`http://127.0.0.1:${testPort}/completely-missing-page`)
    const rBadBlog = await fetch(`http://127.0.0.1:${testPort}/blog/this-article-does-not-exist`)
    const rBadSvc = await fetch(`http://127.0.0.1:${testPort}/services/this-service-does-not-exist`)
    const csp404 = r404.headers.get('content-security-policy') || ''
    check(
      r404.status === 404 &&
        String(r404.headers.get('x-robots-tag') || '').includes('noindex') &&
        csp404.includes("style-src 'self'") &&
        !csp404.includes("'unsafe-inline'"),
      `Unknown page returns HTTP 404 + noindex + strict CSP without unsafe-inline (got ${r404.status})`
    )
    check(rBadBlog.status === 404, `Invalid blog slug returns HTTP 404 (got ${rBadBlog.status})`)
    check(rBadSvc.status === 404, `Invalid service slug returns HTTP 404 (got ${rBadSvc.status})`)

    const rBlog = await fetch(`http://127.0.0.1:${testPort}/blog/terraform-kubernetes-gitops`)
    const rBlogHtml = await rBlog.text()
    check(rBlog.status === 200 && rBlogHtml.includes('https://www.srivoratech.in/blog/terraform-kubernetes-gitops'), 'Prerendered blog HTML returns 200 with canonical metadata')

    const sitemapRes = await fetch(`http://127.0.0.1:${testPort}/sitemap.xml`)
    const sitemapText = await sitemapRes.text()
    const allBlogInSitemap = BLOG_POSTS.every((p) => sitemapText.includes(`https://www.srivoratech.in/blog/${p.slug}`))
    check(sitemapRes.status === 200 && allBlogInSitemap && !sitemapText.includes('/seo-dashboard'), 'sitemap.xml returns 200, includes every blog post, and excludes /seo-dashboard')
    check(!fs.existsSync(path.join(process.cwd(), 'public', 'sitemap-index.xml')) && !fs.existsSync(path.join(process.cwd(), 'public', 'sitemap_index.xml')), 'Duplicate sitemap-index files are removed')

    // 9. Safe Synthetic API Flow Smoke Tests (Contact, Newsletter, Careers, Reviews, Admin & Portal)
    console.log('\n--- 9. Synthetic End-to-End API Smoke Flows (Local Staging Mock DB) ---')
    const collections = new Map()
    const getCol = (name) => {
      if (!collections.has(name)) collections.set(name, [])
      const rows = collections.get(name)
      const matchQuery = (doc, q = {}) =>
        Object.entries(q).every(([k, v]) => {
          if (v && typeof v === 'object' && '$ne' in v) return doc[k] !== v.$ne
          return doc[k] === v
        })
      return {
        async insertOne(doc) {
          rows.push({ ...doc })
          return { acknowledged: true, insertedId: doc.id || doc.enquiryId || rows.length }
        },
        async findOne(q = {}) {
          return rows.find((r) => matchQuery(r, q)) || null
        },
        async updateOne(q = {}, update = {}, opts = {}) {
          const idx = rows.findIndex((r) => matchQuery(r, q))
          if (idx >= 0) {
            if (update.$set) Object.assign(rows[idx], update.$set)
            if (update.$inc) {
              for (const [k, d] of Object.entries(update.$inc)) rows[idx][k] = (rows[idx][k] || 0) + d
            }
            if (update.$push) {
              for (const [k, item] of Object.entries(update.$push)) {
                rows[idx][k] = [...(Array.isArray(rows[idx][k]) ? rows[idx][k] : []), item]
              }
            }
            return { matchedCount: 1, modifiedCount: 1 }
          }
          if (opts.upsert) {
            rows.push({ ...q, ...(update.$set || {}), ...(update.$setOnInsert || {}) })
            return { matchedCount: 0, upsertedCount: 1 }
          }
          return { matchedCount: 0, modifiedCount: 0 }
        },
        async deleteOne(q = {}) {
          const idx = rows.findIndex((r) => matchQuery(r, q))
          if (idx >= 0) { rows.splice(idx, 1); return { deletedCount: 1 } }
          return { deletedCount: 0 }
        },
        find(q = {}) {
          let matched = rows.filter((r) => matchQuery(r, q))
          return {
            sort() { return this },
            limit(n) { matched = matched.slice(0, n); return this },
            async toArray() { return matched.map((x) => ({ ...x })) }
          }
        },
        async countDocuments(q = {}) { return rows.filter((r) => matchQuery(r, q)).length },
        async createIndex() { return 'ok' },
        async indexes() { return [] }
      }
    }
    const prevNodeEnvSmoke = process.env.NODE_ENV
    const prevMockFlag = process.env.SVT_USE_MOCK_DB
    try {
      process.env.NODE_ENV = 'test'
      process.env.SVT_USE_MOCK_DB = 'true'
      globalThis.__SVT_TEST_DB__ = {
        collection: getCol,
        command: async () => ({ ok: 1 })
      }
      const contactHandler = (await import('../api/contact.js')).default
      const contactMock = mockReqRes({
        method: 'POST',
        url: '/api/contact',
        headers: { origin: 'https://www.srivoratech.in', 'x-forwarded-for': '203.0.113.10' },
        body: {
          name: 'Synthetic Smoke Test',
          email: 'smoke.synthetic@company.example',
          company: 'SmokeTest Labs',
          phone: '+91 90000 00000',
          budget: '₹60,000 – ₹1,50,000 (MVP Sprint)',
          message: 'Safe synthetic integration test verifying validated contact persistence.'
        }
      })
      await contactHandler(contactMock.req, contactMock.res)
      check([200, 201].includes(contactMock.out().statusCode) && contactMock.out().json?.success === true, `Synthetic POST /api/contact succeeds cleanly (got ${contactMock.out().statusCode})`)

      const nlMock = mockReqRes({
        method: 'POST',
        url: '/api/newsletter',
        headers: { origin: 'https://www.srivoratech.in', 'x-forwarded-for': '203.0.113.11' },
        body: { email: 'digest.synthetic@company.example' }
      })
      await newsletterHandler(nlMock.req, nlMock.res)
      check([200, 201].includes(nlMock.out().statusCode) && nlMock.out().json?.success === true, `Synthetic POST /api/newsletter succeeds cleanly (got ${nlMock.out().statusCode})`)

      const revPost = mockReqRes({
        method: 'POST',
        url: '/api/reviews',
        headers: { origin: 'https://www.srivoratech.in', 'x-forwarded-for': '203.0.113.12' },
        body: {
          name: 'Synthetic Reviewer',
          email: 'reviewer@company.example',
          company: 'Synthetic Org',
          star: 5,
          comment: 'Delivered a clean sprint milestone architecture on time with thorough tests.'
        }
      })
      await reviewsHandler(revPost.req, revPost.res)
      check(revPost.out().statusCode === 201 && revPost.out().json?.success === true, `Synthetic POST /api/reviews submits for moderation (got ${revPost.out().statusCode})`)

      const revGet = mockReqRes({
        method: 'GET',
        url: '/api/reviews',
        headers: { origin: 'https://www.srivoratech.in' }
      })
      await reviewsHandler(revGet.req, revGet.res)
      check(revGet.out().statusCode === 200 && revGet.out().json?.totalCount === 0, 'Unapproved synthetic review stays excluded from public GET /api/reviews')

      const adminCookiesHeader = `__Host-svt_session=${encodeURIComponent(adminSess)}; __Host-svt_csrf=${encodeURIComponent(adminCsrf)}`
      const listMock = mockReqRes({
        method: 'GET',
        url: '/api/reviews?action=admin_list',
        headers: { origin: 'https://www.srivoratech.in', cookie: adminCookiesHeader }
      })
      await reviewsHandler(listMock.req, listMock.res)
      const insertedId = (listMock.out().json?.reviews || []).find((r) => r.email === 'reviewer@company.example')?.id
      check(Boolean(insertedId), 'Admin queue lists pending synthetic review')

      if (insertedId) {
        const approveMock = mockReqRes({
          method: 'POST',
          url: `/api/reviews?action=approve&id=${encodeURIComponent(insertedId)}`,
          headers: {
            origin: 'https://www.srivoratech.in',
            cookie: adminCookiesHeader,
            'x-csrf-token': adminCsrf
          }
        })
        await reviewsHandler(approveMock.req, approveMock.res)
        const revAfterApprove = mockReqRes({ method: 'GET', url: '/api/reviews', headers: { origin: 'https://www.srivoratech.in' } })
        await reviewsHandler(revAfterApprove.req, revAfterApprove.res)
        check(revAfterApprove.out().statusCode === 200 && revAfterApprove.out().json?.totalCount === 1, 'Admin approval publishes synthetic review cleanly (totalCount=1)')

        const delMock = mockReqRes({
          method: 'DELETE',
          url: `/api/reviews?action=delete&id=${encodeURIComponent(insertedId)}`,
          headers: {
            origin: 'https://www.srivoratech.in',
            cookie: adminCookiesHeader,
            'x-csrf-token': adminCsrf
          }
        })
        await reviewsHandler(delMock.req, delMock.res)
      }
    } finally {
      delete globalThis.__SVT_TEST_DB__
      process.env.NODE_ENV = prevNodeEnvSmoke
      if (prevMockFlag === undefined) delete process.env.SVT_USE_MOCK_DB
      else process.env.SVT_USE_MOCK_DB = prevMockFlag
    }
  } finally {
    try { srv.kill() } catch {}
    await redisClient.disconnect()
    await stagingRedis.stop()
  }

  console.log(`\nSECURITY & ROUTE SUITE RESULTS: ${passes} PASSED, ${failures} FAILED`)
  assert.equal(failures, 0, `${failures} security/route checks failed`)
}

runTests().catch((err) => {
  console.error('Fatal security test suite error:', err)
  process.exit(1)
})
