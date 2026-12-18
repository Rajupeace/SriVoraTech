import fs from 'fs'
import path from 'path'
import { execFileSync } from 'child_process'

const roots = ['api', 'scripts', 'server.js']
const targets = []

function walk(entry) {
  const full = path.resolve(entry)
  if (!fs.existsSync(full)) return
  const stat = fs.statSync(full)
  if (stat.isFile()) {
    if (/\.(js|mjs|cjs)$/i.test(full)) targets.push(full)
    return
  }
  for (const item of fs.readdirSync(full, { withFileTypes: true })) {
    walk(path.join(entry, item.name))
  }
}

roots.forEach(walk)

let failures = 0
for (const file of targets) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' })
  } catch (err) {
    failures++
    console.error(`Syntax check failed in ${file}:`, err.stderr?.toString() || err.message)
  }
}

// Verify frontend bundle sources have no hardcoded server webhook or fallback secrets
const srcFiles = []
function walkSrc(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, item.name)
    if (item.isDirectory()) walkSrc(p)
    else if (/\.(js|jsx)$/i.test(item.name)) srcFiles.push(p)
  }
}
walkSrc('src')

const forbidden = [
  { label: 'Hardcoded Google Apps Script URL in frontend', re: /script\.google\.com\/macros/i },
  { label: 'Hardcoded fallback admin password literal', re: /srivoratech2026/i }
]

for (const file of srcFiles) {
  const content = fs.readFileSync(file, 'utf8')
  for (const rule of forbidden) {
    if (rule.re.test(content)) {
      failures++
      console.error(`Security lint violation (${rule.label}) in ${file}`)
    }
  }
}

if (failures > 0) {
  process.exit(1)
}
console.log(`Lint checks passed (${targets.length} backend/script files, ${srcFiles.length} frontend modules).`)
