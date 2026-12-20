import crypto from 'crypto'
import fs from 'fs'
import net from 'net'
import path from 'path'
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import { logger } from './logger.js'

export const MAX_RESUME_BYTES = 5 * 1024 * 1024 // 5MB
export const MAX_UNCOMPRESSED_ARCHIVE_BYTES = 25 * 1024 * 1024 // 25MB anti-zip-bomb ceiling
export const ALLOWED_RESUME_EXTENSIONS = new Set(['.pdf', '.doc', '.docx'])
export const ALLOWED_RESUME_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
])

const EICAR_SIGNATURE = 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*'

let cachedS3Client = null

export function isObjectStorageConfigured() {
  return Boolean(
    process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY
  )
}

function getS3Client() {
  if (cachedS3Client) return cachedS3Client
  if (!isObjectStorageConfigured()) return null

  cachedS3Client = new S3Client({
    region: process.env.S3_REGION || 'auto',
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY
    }
  })

  return cachedS3Client
}

export function verifyResumeBufferMagic(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 8) return false
  if (ext === '.pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-'
  }
  if (ext === '.doc') {
    return buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0
  }
  if (ext === '.docx') {
    return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04
  }
  return false
}

/**
 * Inspect ZIP Central Directory for DOCX structural integrity, path traversal,
 * executable/macro entries, and zip-bomb uncompressed size ratios.
 */
function inspectDocxZipArchive(buffer) {
  // Locate End of Central Directory (PK\x05\x06 = 0x06054b50) within last 64KB
  const minSearch = Math.max(0, buffer.length - 65557)
  let eocdOffset = -1
  for (let i = buffer.length - 22; i >= minSearch; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i
      break
    }
  }
  if (eocdOffset === -1) {
    return { valid: false, error: 'Invalid DOCX archive structure (missing ZIP central directory).' }
  }

  const totalEntries = buffer.readUInt16LE(eocdOffset + 10)
  const cdSize = buffer.readUInt32LE(eocdOffset + 12)
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16)

  if (totalEntries === 0 || totalEntries > 500 || cdOffset + cdSize > eocdOffset) {
    return { valid: false, error: 'Malformed DOCX archive entry directory.' }
  }

  const entryNames = []
  let totalUncompressed = 0
  let cursor = cdOffset

  for (let idx = 0; idx < totalEntries; idx++) {
    if (cursor + 46 > buffer.length || buffer.readUInt32LE(cursor) !== 0x02014b50) {
      return { valid: false, error: 'Corrupted ZIP entry header in DOCX resume.' }
    }
    const compSize = buffer.readUInt32LE(cursor + 20)
    const uncompSize = buffer.readUInt32LE(cursor + 24)
    const nameLen = buffer.readUInt16LE(cursor + 28)
    const extraLen = buffer.readUInt16LE(cursor + 30)
    const commentLen = buffer.readUInt16LE(cursor + 32)

    if (cursor + 46 + nameLen > buffer.length) {
      return { valid: false, error: 'Truncated ZIP entry metadata in DOCX resume.' }
    }

    const name = buffer.subarray(cursor + 46, cursor + 46 + nameLen).toString('utf8')
    if (name.includes('..') || name.startsWith('/') || name.startsWith('\\') || name.includes('\0')) {
      return { valid: false, error: 'Unsafe archive path traversal entry rejected.' }
    }

    const lower = name.toLowerCase()
    if (
      lower.includes('vbaproject.bin') ||
      /\.(exe|dll|bat|cmd|ps1|js|vbs|hta|sh|scr)$/.test(lower)
    ) {
      return { valid: false, error: 'Executable or macro payload inside DOCX archive is rejected.' }
    }

    totalUncompressed += uncompSize
    if (totalUncompressed > MAX_UNCOMPRESSED_ARCHIVE_BYTES) {
      return { valid: false, error: 'DOCX archive exceeds safe uncompressed size limit.' }
    }
    if (compSize > 0 && uncompSize / compSize > 120 && uncompSize > 1024 * 1024) {
      return { valid: false, error: 'Suspicious compression ratio detected in DOCX archive.' }
    }

    entryNames.push(lower)
    cursor += 46 + nameLen + extraLen + commentLen
  }

  const hasContentTypes = entryNames.includes('[content_types].xml')
  const hasWordDoc = entryNames.some((n) => n === 'word/document.xml')
  if (!hasContentTypes || !hasWordDoc) {
    return { valid: false, error: 'DOCX archive is missing required OOXML document entries.' }
  }

  return { valid: true }
}

function inspectPdfPayload(buffer) {
  const ascii = buffer.toString('latin1')
  if (!ascii.includes('%%EOF')) {
    return { valid: false, error: 'Malformed PDF file (missing PDF EOF marker).' }
  }
  if (/\/(?:JavaScript|JS|Launch|RichMedia|EmbeddedFile)\b/i.test(ascii) || /\/OpenAction\b/i.test(ascii)) {
    return { valid: false, error: 'PDF containing active scripts, launch actions, or embedded files is rejected.' }
  }
  return { valid: true }
}

function inspectDocPayload(buffer) {
  const slice = buffer.subarray(0, Math.min(buffer.length, 512 * 1024)).toString('latin1')
  if (/(?:<script|WScript\.Shell|_VBA_PROJECT)/i.test(slice)) {
    return { valid: false, error: 'DOC file containing macro or script signatures is rejected.' }
  }
  return { valid: true }
}

function containsPolyglotExecutableSignatures(buffer) {
  // Reject PE executables (MZ), ELF binaries, or shell scripts disguised in document trailers/headers
  if (buffer.subarray(0, 2).toString('ascii') === 'MZ') return true
  if (buffer.subarray(0, 4).toString('hex') === '7f454c46') return true
  if (buffer.includes(Buffer.from(EICAR_SIGNATURE, 'ascii'))) return true
  return false
}

async function scanWithClamAv(buffer) {
  const host = (process.env.CLAMAV_HOST || '').trim()
  const port = Number(process.env.CLAMAV_PORT || 3310)
  const required = process.env.CLAMAV_REQUIRED === 'true'

  if (!host) {
    if (required) {
      return { clean: false, serviceUnavailable: true, reason: 'Antivirus scanner is not configured.' }
    }
    return { clean: true, provider: 'builtin_heuristic' }
  }

  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port })
    socket.setTimeout(5000)
    let reply = ''

    socket.on('connect', () => {
      socket.write('zINSTREAM\0')
      const chunkSize = 64 * 1024
      for (let offset = 0; offset < buffer.length; offset += chunkSize) {
        const chunk = buffer.subarray(offset, offset + chunkSize)
        const lenBuf = Buffer.alloc(4)
        lenBuf.writeUInt32BE(chunk.length, 0)
        socket.write(lenBuf)
        socket.write(chunk)
      }
      socket.write(Buffer.alloc(4)) // zero-length terminator
    })

    socket.on('data', (d) => { reply += d.toString('utf8') })
    socket.on('timeout', () => {
      socket.destroy()
      resolve(required ? { clean: false, serviceUnavailable: true, reason: 'Antivirus scanner timeout.' } : { clean: true, provider: 'fallback' })
    })
    socket.on('error', () => {
      resolve(required ? { clean: false, serviceUnavailable: true, reason: 'Antivirus scanner unreachable.' } : { clean: true, provider: 'fallback' })
    })
    socket.on('end', () => {
      if (reply.includes('FOUND')) {
        resolve({ clean: false, reason: 'Malware signature detected by antivirus scanner.' })
      } else if (reply.includes('OK')) {
        resolve({ clean: true, provider: 'clamav' })
      } else {
        resolve(required ? { clean: false, serviceUnavailable: true, reason: 'Unexpected antivirus response.' } : { clean: true, provider: 'fallback' })
      }
    })
  })
}

export async function quarantineRejectedUpload({ buffer, reason, applicationId }) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) return
  const safeId = String(applicationId || 'UNKNOWN').replace(/[^a-zA-Z0-9_-]/g, '')
  const keyName = `${Date.now()}-${safeId}-${crypto.randomBytes(6).toString('hex')}.quarantine`

  if (isObjectStorageConfigured()) {
    try {
      const client = getS3Client()
      await client.send(new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: `quarantine/${keyName}`,
        Body: buffer,
        ContentType: 'application/octet-stream',
        Metadata: { reason: String(reason || 'rejected').slice(0, 120) }
      }))
      return
    } catch {}
  }

  if (!process.env.VERCEL) {
    try {
      const qDir = path.join(process.cwd(), 'private_data', 'quarantine')
      if (!fs.existsSync(qDir)) fs.mkdirSync(qDir, { recursive: true })
      fs.writeFileSync(path.join(qDir, keyName), buffer)
    } catch {}
  }
}

export async function validateAndScanResume({ originalName, mimeType, buffer, applicationId = 'APP' }) {
  const cleanName = path.basename(String(originalName || ''))
  if (!cleanName || cleanName.includes('..') || cleanName.includes('\0') || String(originalName || '').includes('/..') || String(originalName || '').includes('\\..')) {
    return { valid: false, status: 400, error: 'Invalid filename.' }
  }

  const ext = path.extname(cleanName).toLowerCase()
  if (!ALLOWED_RESUME_EXTENSIONS.has(ext) || !ALLOWED_RESUME_MIMES.has(mimeType)) {
    return { valid: false, status: 400, error: 'Only PDF, DOC, and DOCX resume files (max 5MB) are allowed.' }
  }

  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return { valid: false, status: 400, error: 'Resume file must be non-empty.' }
  }
  if (buffer.length > MAX_RESUME_BYTES) {
    return { valid: false, status: 413, error: 'Resume file exceeds maximum 5MB limit.' }
  }

  if (containsPolyglotExecutableSignatures(buffer)) {
    await quarantineRejectedUpload({ buffer, reason: 'malware_or_polyglot', applicationId })
    return { valid: false, status: 422, error: 'Uploaded file rejected by security scanner.' }
  }

  if (!verifyResumeBufferMagic(buffer, ext)) {
    return { valid: false, status: 400, error: 'Uploaded resume file failed binary signature verification.' }
  }

  if (ext === '.pdf') {
    const pdfCheck = inspectPdfPayload(buffer)
    if (!pdfCheck.valid) {
      await quarantineRejectedUpload({ buffer, reason: pdfCheck.error, applicationId })
      return { valid: false, status: 422, error: pdfCheck.error }
    }
  } else if (ext === '.docx') {
    const zipCheck = inspectDocxZipArchive(buffer)
    if (!zipCheck.valid) {
      await quarantineRejectedUpload({ buffer, reason: zipCheck.error, applicationId })
      return { valid: false, status: 422, error: zipCheck.error }
    }
  } else if (ext === '.doc') {
    const docCheck = inspectDocPayload(buffer)
    if (!docCheck.valid) {
      await quarantineRejectedUpload({ buffer, reason: docCheck.error, applicationId })
      return { valid: false, status: 422, error: docCheck.error }
    }
  }

  const av = await scanWithClamAv(buffer)
  if (!av.clean) {
    if (av.serviceUnavailable) {
      return { valid: false, status: 503, error: av.reason }
    }
    await quarantineRejectedUpload({ buffer, reason: av.reason, applicationId })
    return { valid: false, status: 422, error: av.reason }
  }

  return { valid: true, ext, scanProvider: av.provider }
}

// Keep synchronous helper exported cleanly for callers expecting quick header checks
export function validateResumeFileMeta({ originalName, mimeType, buffer }) {
  const ext = path.extname(String(originalName || '')).toLowerCase()
  if (!ALLOWED_RESUME_EXTENSIONS.has(ext) || !ALLOWED_RESUME_MIMES.has(mimeType)) {
    return { valid: false, error: 'Only PDF, DOC, and DOCX resume files (max 5MB) are allowed.' }
  }
  if (!Buffer.isBuffer(buffer) || buffer.length === 0 || buffer.length > MAX_RESUME_BYTES) {
    return { valid: false, error: 'Resume file must be non-empty and under 5MB.' }
  }
  if (containsPolyglotExecutableSignatures(buffer) || !verifyResumeBufferMagic(buffer, ext)) {
    return { valid: false, error: 'Uploaded resume file failed binary signature verification.' }
  }
  return { valid: true, ext, scanProvider: av.provider }
}

/**
 * Upload resume buffer to Cloudflare R2 / AWS S3-compatible private bucket.
 */
export async function uploadResumeToObjectStorage({ buffer, originalName, mimeType, applicationId }) {
  const client = getS3Client()
  if (!client) {
    return { uploaded: false, reason: 'object_storage_not_configured' }
  }

  const ext = path.extname(String(originalName || '')).toLowerCase()
  const safeExt = ALLOWED_RESUME_EXTENSIONS.has(ext) ? ext : '.pdf'
  const prefix = (process.env.S3_PREFIX || 'resumes').replace(/^\/+|\/+$/g, '')
  const key = `${prefix}/${applicationId}-${crypto.randomBytes(12).toString('hex')}${safeExt}`
  const bucket = process.env.S3_BUCKET

  await client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: buffer,
    ContentType: mimeType || 'application/octet-stream',
    Metadata: {
      applicationId: String(applicationId)
    }
  }))

  logger.info({ msg: 'Resume uploaded to private object storage', key, size: buffer.length })

  return {
    uploaded: true,
    storage: 's3',
    bucket,
    key,
    size: buffer.length,
    mimetype: mimeType
  }
}

export async function getResumeFromObjectStorage({ key }) {
  const client = getS3Client()
  if (!client || !key) return null
  const bucket = process.env.S3_BUCKET
  const response = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }))
  const bytes = await response.Body?.transformToByteArray()
  if (!bytes) return null
  return {
    buffer: Buffer.from(bytes),
    contentType: response.ContentType || 'application/octet-stream'
  }
}
