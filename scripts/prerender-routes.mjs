/**
 * Prerender per-route static HTML metadata + generate canonical sitemap.xml from real source routes & blog posts.
 */
import fs from 'fs'
import path from 'path'
import { DEFAULT_SEO, PAGE_SEO_DATA } from '../src/lib/seo.js'
import { BLOG_POSTS } from '../src/data/blogPosts.js'

const ROOT_DIR = process.cwd()
const DIST_DIR = path.join(ROOT_DIR, 'dist')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')
const DOMAIN = DEFAULT_SEO.domain
const SITE_STATIC_LASTMOD = '2026-12-20'

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function replaceMetaInHtml(html, meta) {
  let out = html
  const titleEsc = escapeHtmlAttr(meta.title)
  const descEsc = escapeHtmlAttr(meta.description)
  const kwEsc = escapeHtmlAttr(meta.keywords || DEFAULT_SEO.defaultKeywords)
  const canonicalEsc = escapeHtmlAttr(meta.canonical)
  const ogImgEsc = escapeHtmlAttr(meta.ogImage || DEFAULT_SEO.defaultOgImage)
  const ogTypeEsc = escapeHtmlAttr(meta.ogType || 'website')
  const robotsVal = meta.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${titleEsc}</title>`)
  out = out.replace(/(<meta\s+name="title"\s+content=")[^"]*(")/i, `$1${titleEsc}$2`)
  out = out.replace(/(<meta\s+name="description"\s+content=")[^"]*(")/i, `$1${descEsc}$2`)
  out = out.replace(/(<meta\s+name="keywords"\s+content=")[^"]*(")/i, `$1${kwEsc}$2`)
  out = out.replace(/(<meta\s+name="robots"\s+content=")[^"]*(")/i, `$1${robotsVal}$2`)
  out = out.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/i, `$1${canonicalEsc}$2`)
  out = out.replace(/(<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href=")[^"]*(")/gi, `$1${canonicalEsc}$2`)
  out = out.replace(/(<meta\s+property="og:type"\s+content=")[^"]*(")/i, `$1${ogTypeEsc}$2`)
  out = out.replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/i, `$1${canonicalEsc}$2`)
  out = out.replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/i, `$1${titleEsc}$2`)
  out = out.replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/i, `$1${descEsc}$2`)
  out = out.replace(/(<meta\s+property="og:image"\s+content=")[^"]*(")/i, `$1${ogImgEsc}$2`)
  out = out.replace(/(<meta\s+property="og:image:secure_url"\s+content=")[^"]*(")/i, `$1${ogImgEsc}$2`)
  out = out.replace(/(<meta\s+name="twitter:url"\s+content=")[^"]*(")/i, `$1${canonicalEsc}$2`)
  out = out.replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i, `$1${titleEsc}$2`)
  out = out.replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i, `$1${descEsc}$2`)
  out = out.replace(/(<meta\s+name="twitter:image"\s+content=")[^"]*(")/i, `$1${ogImgEsc}$2`)

  if (meta.extraSchema) {
    const schemaTag = `<script type="application/ld+json">${JSON.stringify(meta.extraSchema)}</script>`
    out = out.replace('</head>', `    ${schemaTag}\n  </head>`)
  }

  return out
}

function generateSitemapXml() {
  const indexableStatic = Object.entries(PAGE_SEO_DATA)
    .filter(([routePath, cfg]) => routePath !== '/seo-dashboard' && !cfg.noindex)

  const urlBlocks = []

  for (const [routePath, cfg] of indexableStatic) {
    const priorityMap = {
      '/': '1.0',
      '/founder': '0.95',
      '/services': '0.95',
      '/about': '0.9',
      '/case-studies': '0.85',
      '/pricing': '0.85',
      '/blog': '0.85',
      '/contact': '0.85',
      '/careers': '0.8'
    }
    const priority = routePath.startsWith('/services/') ? '0.9' : (priorityMap[routePath] || '0.7')
    const changefreq = routePath === '/' ? 'daily' : (routePath === '/privacy' || routePath === '/terms' || routePath === '/data-deletion' ? 'monthly' : 'weekly')
    const loc = escapeXml(cfg.canonical || `${DOMAIN}${routePath}`)

    let extra = ''
    if (routePath === '/') {
      const langs = ['en-in', 'en-us', 'en-gb', 'en-ca', 'en-au', 'en-ae', 'x-default']
      extra += langs.map((lang) => `\n    <xhtml:link rel="alternate" hreflang="${lang}" href="${loc}" />`).join('')
      extra += `\n    <image:image>\n      <image:loc>${DOMAIN}/og-image.png</image:loc>\n      <image:title>SriVoraTech — Custom Software, AI &amp; Cloud Solutions</image:title>\n    </image:image>`
      extra += `\n    <image:image>\n      <image:loc>${DOMAIN}/badisa_srikanth.jpg</image:loc>\n      <image:title>SriVoraTech Founder &amp; CEO Badisa Srikanth</image:title>\n    </image:image>`
    } else if (routePath === '/founder') {
      extra += `\n    <image:image>\n      <image:loc>${DOMAIN}/badisa_srikanth.jpg</image:loc>\n      <image:title>Founder of SriVoraTech | Badisa Srikanth</image:title>\n    </image:image>`
    }

    urlBlocks.push(`  <url>\n    <loc>${loc}</loc>\n    <lastmod>${SITE_STATIC_LASTMOD}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>${extra}\n  </url>`)
  }

  for (const post of BLOG_POSTS) {
    const loc = escapeXml(`${DOMAIN}/blog/${post.slug}`)
    const lastmod = escapeXml(post.isoDate || SITE_STATIC_LASTMOD)
    urlBlocks.push(`  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.75</priority>\n  </url>`)
  }

  for (const docFile of ['/llms.txt', '/llms-full.txt']) {
    urlBlocks.push(`  <url>\n    <loc>${escapeXml(`${DOMAIN}${docFile}`)}</loc>\n    <lastmod>${SITE_STATIC_LASTMOD}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`)
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlBlocks.join('\n\n')}\n</urlset>\n`
}

function run() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html')
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build before prerender-routes.')
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8')
  const validRoutes = ['/']

  // 1. Prerender all known static & service pages as clean HTML files (avoids /route -> /route/ 301 redirects)
  for (const [routePath, meta] of Object.entries(PAGE_SEO_DATA)) {
    if (routePath === '/' || routePath === '/404') continue
    const cleanRel = routePath.replace(/^\/+/, '')
    const outFile = path.join(DIST_DIR, `${cleanRel}.html`)
    fs.mkdirSync(path.dirname(outFile), { recursive: true })
    const isAdminRoute = routePath === '/seo-dashboard'
    const rendered = replaceMetaInHtml(baseHtml, {
      ...meta,
      noindex: Boolean(meta.noindex || isAdminRoute)
    })
    fs.writeFileSync(outFile, rendered)
    validRoutes.push(routePath)
  }

  // 2. Prerender all blog posts from shared blog catalog
  for (const post of BLOG_POSTS) {
    const routePath = `/blog/${post.slug}`
    const outFile = path.join(DIST_DIR, 'blog', `${post.slug}.html`)
    fs.mkdirSync(path.dirname(outFile), { recursive: true })
    const canonical = `${DOMAIN}${routePath}`
    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: post.title,
      description: post.excerpt,
      image: DEFAULT_SEO.defaultOgImage,
      author: { '@type': 'Person', name: post.author, jobTitle: post.authorRole },
      publisher: { '@type': 'Organization', name: 'SriVoraTech', url: `${DOMAIN}/` },
      datePublished: post.isoDate,
      dateModified: post.isoDate,
      mainEntityOfPage: canonical
    }
    const rendered = replaceMetaInHtml(baseHtml, {
      title: `${post.title} | SriVoraTech Blog`,
      description: post.excerpt,
      keywords: [...(post.tags || []), 'SriVoraTech', post.category].join(', '),
      canonical,
      ogType: 'article',
      ogImage: DEFAULT_SEO.defaultOgImage,
      extraSchema: articleSchema
    })
    fs.writeFileSync(outFile, rendered)
    validRoutes.push(routePath)
  }

  // 3. Render dedicated noindex 404.html
  const html404 = replaceMetaInHtml(baseHtml, {
    ...PAGE_SEO_DATA['/404'],
    noindex: true
  })
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), html404)

  // 4. Write single canonical sitemap.xml to public/ and dist/
  const sitemapXml = generateSitemapXml()
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml)
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml)

  // 5. Write valid route manifest
  fs.writeFileSync(path.join(DIST_DIR, 'routes-manifest.json'), JSON.stringify({ routes: validRoutes }, null, 2))

  console.log(`Prerendered ${validRoutes.length} routes + 404.html and generated canonical sitemap.xml`)
}

run()
