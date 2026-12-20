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
  </head>
  <body style="font-family:system-ui,sans-serif;background:#fafafa;color:#0f172a;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center;">
    <main style="max-width:520px;background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:40px 28px;">
      <div style="font-size:64px;font-weight:900;color:#0067f4;line-height:1;">404</div>
      <h1 style="font-size:24px;margin:16px 0 12px;">Page Not Found</h1>
      <p style="color:#475569;line-height:1.6;margin-bottom:24px;">The requested URL does not match an active page on SriVoraTech.</p>
      <a href="/" style="display:inline-block;background:#0f172a;color:#fff;padding:12px 24px;border-radius:9999px;text-decoration:none;font-weight:700;">Return to Homepage</a>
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
