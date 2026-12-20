import fs from 'fs'
import path from 'path'
import { applySecurityHeaders } from './_lib/security.js'

const FALLBACK_404_HTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>404 - Page Not Found | SriVoraTech</title>
    <meta name="robots" content="noindex, nofollow" />
    <link rel="canonical" href="https://www.srivoratech.in/404" />
    <link rel="stylesheet" href="/404.css" />
  </head>
  <body>
    <main class="not-found-card">
      <div class="not-found-code">404</div>
      <h1 class="not-found-title">Page Not Found</h1>
      <p class="not-found-copy">The requested URL does not match an active page on SriVoraTech.</p>
      <a href="/" class="not-found-cta">Return to Homepage</a>
    </main>
  </body>
</html>`

export default function handler(req, res) {
  applySecurityHeaders(req, res, { isHtml: true })
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')

  const built404 = path.join(process.cwd(), 'dist', '404.html')
  if (fs.existsSync(built404)) {
    return res.status(404).send(fs.readFileSync(built404, 'utf8'))
  }

  return res.status(404).send(FALLBACK_404_HTML)
}
