/**
 * Static Application Security Testing (SAST) & Secret-Leak Scanner
 */
import fs from 'fs'
import path from 'path'

const failures = []

function scanFiles(dir, exts, callback) {
  if (!fs.existsSync(dir)) return
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      scanFiles(full, exts, callback)
    } else if (exts.some((ext) => entry.name.toLowerCase().endsWith(ext))) {
      callback(full, fs.readFileSync(full, 'utf8'))
    }
  }
}

// 1. Check frontend source & built client bundles for server secrets or unsafe patterns
const clientLeakRules = [
  { label: 'Server env secret key referenced in client', re: /\b(MONGODB_URI|REDIS_URL|SESSION_SECRET|IP_HASH_SALT|ADMIN_PASSWORD_HASH|S3_SECRET_ACCESS_KEY|CLIENT_ACCOUNTS_JSON)\b/ },
  { label: 'Legacy plaintext ADMIN_PASSWORD literal', re: /\bADMIN_PASSWORD\b(?!_HASH)/ },
  { label: 'Stale vercel.app domain', re: /srivoratech\.vercel\.app/i },
  { label: 'Dangerous eval/Function sink', re: /\b(eval|new Function)\s*\(/ }
]

scanFiles('src', ['.js', '.jsx'], (file, content) => {
  for (const rule of clientLeakRules) {
    if (rule.re.test(content)) {
      failures.push(`[SAST frontend] ${rule.label} in ${file}`)
    }
  }
})

scanFiles(path.join('dist', 'assets'), ['.js'], (file, content) => {
  for (const rule of clientLeakRules) {
    if (rule.re.test(content)) {
      failures.push(`[SAST bundle] ${rule.label} in ${file}`)
    }
  }
})

// 2. Check backend files for insecure password checks or weak fallback defaults
const backendRules = [
  { label: 'Legacy plaintext ADMIN_PASSWORD usage in backend', re: /process\.env\.ADMIN_PASSWORD\b(?!_HASH)/ },
  { label: 'Child process shell exec in API handlers', re: /child_process/ },
  { label: 'Hardcoded fallback secret or password', re: /change_me_local_|srivoratech2026/i }
]

scanFiles('api', ['.js'], (file, content) => {
  for (const rule of backendRules) {
    if (rule.re.test(content)) {
      failures.push(`[SAST api] ${rule.label} in ${file}`)
    }
  }
})

// 3. Check docker-compose.yml has no hardcoded default passwords
if (fs.existsSync('docker-compose.yml')) {
  const dc = fs.readFileSync('docker-compose.yml', 'utf8')
  if (/change_me|password123|admin123/i.test(dc)) {
    failures.push('[SAST docker] Weak fallback password literal found in docker-compose.yml')
  }
}

if (failures.length > 0) {
  failures.forEach((f) => console.error(f))
  process.exit(1)
}

console.log('SAST & Secret-Leak checks passed cleanly (src/, api/, dist/assets/, docker-compose.yml).')
