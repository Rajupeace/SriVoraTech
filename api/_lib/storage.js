import crypto from 'crypto'
import path from 'path'
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import { logger } from './logger.js'

export const MAX_RESUME_BYTES = 5 * 1024 * 1024 // 5MB
export const ALLOWED_RESUME_EXTENSIONS = new Set(['.pdf', '.doc', '.docx'])
export const ALLOWED_RESUME_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
])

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
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return false
  if (ext === '.pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-'
  }
  if (ext === '.doc') {
    return buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0
  }
  if (ext === '.docx') {
    return buffer[0] === 0x50 && buffer[1] === 0x4b && (buffer[2] === 0x03 || buffer[2] === 0x05)
  }
  return false
}

export function validateResumeFileMeta({ originalName, mimeType, buffer }) {
  const ext = path.extname(String(originalName || '')).toLowerCase()
  if (!ALLOWED_RESUME_EXTENSIONS.has(ext) || !ALLOWED_RESUME_MIMES.has(mimeType)) {
    return { valid: false, error: 'Only PDF, DOC, and DOCX resume files (max 5MB) are allowed.' }
  }
  if (!Buffer.isBuffer(buffer) || buffer.length === 0 || buffer.length > MAX_RESUME_BYTES) {
    return { valid: false, error: 'Resume file must be non-empty and under 5MB.' }
  }
  if (!verifyResumeBufferMagic(buffer, ext)) {
    return { valid: false, error: 'Uploaded resume file failed binary signature verification.' }
  }
  return { valid: true, ext }
}

/**
 * Upload resume buffer to Cloudflare R2 / AWS S3-compatible private bucket.
 * Never makes objects public; stores private object key + bucket metadata.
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

  logger.info({ msg: 'Resume uploaded to object storage', key, size: buffer.length })

  return {
    uploaded: true,
    storage: 's3',
    bucket,
    key,
    size: buffer.length,
    mimetype: mimeType
  }
}

/**
 * Retrieve a stored resume object cleanly for authenticated admin downloads.
 */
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
