/**
 * Prerender per-route static HTML metadata, route-specific visible HTML content (for no-JS / crawlers),
 * route-accurate JSON-LD schemas, and single canonical sitemap.xml from real source manifests.
 */
import fs from 'fs'
import path from 'path'
import { DEFAULT_SEO, PAGE_SEO_DATA, generateFounderPageSchemas } from '../src/lib/seo.js'
import { BLOG_POSTS } from '../src/data/blogPosts.js'
import { COMPANY_CONFIG } from '../src/config/company.js'
import {
  PRICING_POLICY,
  CORE_HOME_SERVICES,
  FEATURED_WORK,
  DELIVERY_PROCESS_STEPS,
  HOMEPAGE_FAQS,
  SERVICE_DETAILS,
  JOBS_CATALOG
} from '../src/data/siteCatalog.js'

const ROOT_DIR = process.cwd()
const DIST_DIR = path.join(ROOT_DIR, 'dist')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')
const DOMAIN = DEFAULT_SEO.domain
const SITE_STATIC_LASTMOD = '2026-12-20'

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function buildNavHeaderAndFooter(mainHtml) {
  return `
<header class="site-header">
  <div class="header-container">
    <a class="header-logo" href="/">SriVoraTech</a>
    <nav class="header-nav" aria-label="Primary Navigation">
      <a href="/services">Services</a>
      <a href="/work">Work</a>
      <a href="/#process">Process</a>
      <a href="/about">About</a>
      <a href="/blog">Blog</a>
      <a href="/contact">Request a Discovery Call</a>
    </nav>
  </div>
</header>
<main id="main-content">
${mainHtml}
</main>
<footer class="footer">
  <p>&copy; ${COMPANY_CONFIG.copyrightYear} ${escapeHtml(COMPANY_CONFIG.legalName)} &bull; ${escapeHtml(COMPANY_CONFIG.location.addressDisplay)} &bull; ${escapeHtml(COMPANY_CONFIG.location.openingHoursDisplay)} &bull; ${escapeHtml(COMPANY_CONFIG.email.support)} &bull; ${escapeHtml(COMPANY_CONFIG.phone.display)}</p>
  <nav aria-label="Footer Links">
    <a href="/services">Services</a> |
    <a href="/work">Work</a> |
    <a href="/pricing">Pricing</a> |
    <a href="/careers">Careers</a> |
    <a href="/reviews">Reviews</a> |
    <a href="/privacy">Privacy Policy</a> |
    <a href="/terms">Terms</a>
  </nav>
</footer>`
}

function renderInnerRouteHtml(routePath, cfg) {
  if (routePath === '/') {
    return buildNavHeaderAndFooter(`
  <section id="home">
    <h1>Custom software, AI &amp; cloud engineered to scale.</h1>
    <p>SriVoraTech is a Hyderabad-based software engineering studio building production web applications, applied AI automation, and resilient cloud systems for startups and growing businesses.</p>
    <p>${escapeHtml(PRICING_POLICY.summaryShort)}</p>
    <p><a href="/contact">Request a Discovery Call</a> | <a href="/work">See Our Work</a> | <a href="/pricing">Open Budget Estimator</a></p>
  </section>
  <section id="work">
    <h2>Engineered Platforms &amp; Case Studies</h2>
    <ul>
      ${FEATURED_WORK.map((w) => `<li><strong>${escapeHtml(w.title)}</strong> (${escapeHtml(w.statusLabel)}) — ${escapeHtml(w.summary)}</li>`).join('\n      ')}
    </ul>
    <p><a href="/work">Explore Full Portfolio &amp; Interactive Previews</a></p>
  </section>
  <section id="services">
    <h2>What SriVoraTech Builds &amp; Operates</h2>
    <ul>
      ${CORE_HOME_SERVICES.map((s) => `<li><a href="/services/${escapeHtml(s.slug)}">${escapeHtml(s.title)}</a> (${escapeHtml(s.startingAt)}) — ${escapeHtml(s.summary)}</li>`).join('\n      ')}
    </ul>
  </section>
  <section id="process">
    <h2>Four Steps From Scope to Production</h2>
    <ol>
      ${DELIVERY_PROCESS_STEPS.map((p) => `<li><strong>${escapeHtml(p.title)}</strong> — ${escapeHtml(p.description)}</li>`).join('\n      ')}
    </ol>
  </section>
  <section id="trust">
    <h2>Security, Ownership &amp; Verified Delivery</h2>
    <p>OWASP-aligned validation, 100% source code &amp; IP ownership, and <a href="/reviews">verified client feedback</a>.</p>
  </section>
  <section id="faq">
    <h2>Frequently Asked Questions</h2>
    <dl>
      ${HOMEPAGE_FAQS.map((f) => `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd>`).join('\n      ')}
    </dl>
  </section>`)
  }

  if (routePath === '/about') {
    return buildNavHeaderAndFooter(`
  <section>
    <h1>About SriVoraTech</h1>
    <p>${escapeHtml(cfg.description)}</p>
    <h2>Leadership Team in Hyderabad</h2>
    <ul>
      ${COMPANY_CONFIG.leadership.map((l) => `<li><strong>${escapeHtml(l.name)}</strong> — ${escapeHtml(l.title)}: ${escapeHtml(l.bio)}</li>`).join('\n      ')}
    </ul>
    <p><a href="/founder">Read Founder Profile (Badisa Srikanth)</a> | <a href="/contact">Request a Discovery Call</a></p>
  </section>`)
  }

  if (routePath === '/founder') {
    return buildNavHeaderAndFooter(`
  <section>
    <h1>Badisa Srikanth — Founder &amp; CEO of SriVoraTech</h1>
    <p>${escapeHtml(cfg.description)}</p>
    <p>Location: ${escapeHtml(COMPANY_CONFIG.location.addressDisplay)} | Direct email: ${escapeHtml(COMPANY_CONFIG.email.founder)}</p>
    <p><a href="/about">About SriVoraTech</a> | <a href="/services">Explore Engineering Services</a> | <a href="/contact">Request a Discovery Call</a></p>
  </section>`)
  }

  if (routePath === '/services') {
    const services = Object.values(SERVICE_DETAILS)
    return buildNavHeaderAndFooter(`
  <section>
    <h1>Custom Software, Applied AI &amp; Cloud Services</h1>
    <p>${escapeHtml(cfg.description)}</p>
    <ul>
      ${services.map((s) => `<li><a href="/services/${escapeHtml(s.slug)}">${escapeHtml(s.h1)}</a> — ${escapeHtml(s.whatWeProvide)} (${escapeHtml(s.typicalTimeline)})</li>`).join('\n      ')}
    </ul>
  </section>`)
  }

  if (routePath.startsWith('/services/')) {
    const slug = routePath.replace('/services/', '')
    const s = SERVICE_DETAILS[slug]
    if (s) {
      return buildNavHeaderAndFooter(`
  <article>
    <h1>${escapeHtml(s.h1)}</h1>
    <p>${escapeHtml(s.subtitle)}</p>
    <h2>What SriVoraTech Provides</h2>
    <p>${escapeHtml(s.whatWeProvide)}</p>
    <h2>Who This Service Is For</h2>
    <p>${escapeHtml(s.whoItIsFor)}</p>
    <h2>Technologies Used</h2>
    <p>${escapeHtml(s.technologiesUsed.join(', '))}</p>
    <h2>What Is Delivered</h2>
    <ul>${s.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
    <h2>Timeline &amp; Pricing Model</h2>
    <p>Typical timeline: ${escapeHtml(s.typicalTimeline)}. ${escapeHtml(s.engagementPricingModel)}</p>
    <h2>Related Proof</h2>
    <p><a href="${escapeHtml(s.relatedProof.href)}">${escapeHtml(s.relatedProof.title)}</a> — ${escapeHtml(s.relatedProof.note)}</p>
    <h2>Frequently Asked Questions</h2>
    <dl>${s.faqs.map((f) => `<dt>${escapeHtml(f.q)}</dt><dd>${escapeHtml(f.a)}</dd>`).join('')}</dl>
  </article>`)
    }
  }

  if (routePath === '/work' || routePath === '/case-studies') {
    const heading =
      routePath === '/work'
        ? 'Selected Work, Architectures & Interactive Demos'
        : 'SriVoraTech Case Studies & Success Stories'
    return buildNavHeaderAndFooter(`
  <section>
    <h1>${heading}</h1>
    <p>${escapeHtml(cfg.description)}</p>
    <ul>
      ${FEATURED_WORK.map((w) => `<li><strong>${escapeHtml(w.title)}</strong> (${escapeHtml(w.statusLabel)}): ${escapeHtml(w.summary)}</li>`).join('\n      ')}
    </ul>
    <p><a href="/services">Explore Services</a> | <a href="/contact">Request a Discovery Call</a></p>
  </section>`)
  }

  if (routePath === '/pricing') {
    return buildNavHeaderAndFooter(`
  <section>
    <h1>Transparent Pricing &amp; Project Cost Estimator</h1>
    <p>${escapeHtml(PRICING_POLICY.summaryFull)}</p>
    <ul>
      ${PRICING_POLICY.budgetTiers.map((t) => `<li>${escapeHtml(t.label)}</li>`).join('\n      ')}
    </ul>
    <h2>Frequently Asked Questions</h2>
    <dl>
      ${HOMEPAGE_FAQS.map((f) => `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd>`).join('\n      ')}
    </dl>
    <p><a href="/contact">Request a Discovery Call</a> | <a href="/work">View Selected Work</a></p>
  </section>`)
  }

  if (routePath === '/careers') {
    return buildNavHeaderAndFooter(`
  <section>
    <h1>Join Our Team — Careers at SriVoraTech</h1>
    <p>${escapeHtml(cfg.description)}</p>
    <h2>Open Positions</h2>
    <ul>
      ${JOBS_CATALOG.map((j) => `<li><a href="/careers/${escapeHtml(j.slug)}">${escapeHtml(j.title)}</a> (${escapeHtml(j.experience)}, ${escapeHtml(j.workMode)}) — ${escapeHtml(j.summary)}</li>`).join('\n      ')}
    </ul>
  </section>`)
  }

  if (routePath === '/blog') {
    return buildNavHeaderAndFooter(`
  <section>
    <h1>SriVoraTech Technical Engineering Blog</h1>
    <p>${escapeHtml(cfg.description)}</p>
    <ul>
      ${BLOG_POSTS.map((p) => `<li><a href="/blog/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a> — By ${escapeHtml(p.author)} (${escapeHtml(p.date)}): ${escapeHtml(p.excerpt)}</li>`).join('\n      ')}
    </ul>
  </section>`)
  }

  if (routePath === '/contact') {
    return buildNavHeaderAndFooter(`
  <section>
    <h1>Contact SriVoraTech &amp; Request a Discovery Call</h1>
    <p>${escapeHtml(cfg.description)}</p>
    <p>Address: ${escapeHtml(COMPANY_CONFIG.location.addressDisplay)} | Hours: ${escapeHtml(COMPANY_CONFIG.location.openingHoursDisplay)} | Email: ${escapeHtml(COMPANY_CONFIG.email.support)} | Phone: ${escapeHtml(COMPANY_CONFIG.phone.display)}</p>
    <p>${escapeHtml(PRICING_POLICY.summaryFull)}</p>
  </section>`)
  }

  if (routePath === '/locations/hyderabad') {
    return buildNavHeaderAndFooter(`
  <section>
    <h1>Custom Software, Applied AI &amp; Cloud Engineering in Hyderabad</h1>
    <p>${escapeHtml(cfg.description)}</p>
    <p>Studio: ${escapeHtml(COMPANY_CONFIG.legalName)}, ${escapeHtml(COMPANY_CONFIG.location.addressDisplay)} &bull; Hours: ${escapeHtml(COMPANY_CONFIG.location.openingHoursDisplay)} &bull; Phone: ${escapeHtml(COMPANY_CONFIG.phone.display)} &bull; Email: ${escapeHtml(COMPANY_CONFIG.email.support)}</p>
    <h2>Core Engineering Services in Hyderabad</h2>
    <ul>
      ${CORE_HOME_SERVICES.map((s) => `<li><a href="/services/${escapeHtml(s.slug)}">${escapeHtml(s.title)}</a> (${escapeHtml(s.startingAt)}) — ${escapeHtml(s.summary)}</li>`).join('\n      ')}
    </ul>
    <p><a href="/contact">Request a Discovery Call</a> | <a href="/pricing">Open Cost Estimator</a></p>
  </section>`)
  }

  if (routePath === '/locations/hyderabad') {
    const locUrl = `${DOMAIN}/locations/hyderabad`
    return [
      {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': ['ProfessionalService', 'LocalBusiness'],
            '@id': `${locUrl}#localbusiness`,
            name: COMPANY_CONFIG.name,
            legalName: COMPANY_CONFIG.legalName,
            url: locUrl,
            image: `${DOMAIN}/og-image.png`,
            description: PAGE_SEO_DATA['/locations/hyderabad'].description,
            telephone: COMPANY_CONFIG.phone.display,
            email: COMPANY_CONFIG.email.support,
            priceRange: '₹60,000 - ₹15,00,000+',
            address: {
              '@type': 'PostalAddress',
              streetAddress: COMPANY_CONFIG.location.streetAddress,
              addressLocality: COMPANY_CONFIG.location.city,
              addressRegion: COMPANY_CONFIG.location.state,
              postalCode: COMPANY_CONFIG.location.postalCode,
              addressCountry: COMPANY_CONFIG.location.countryCode
            },
            geo: {
              '@type': 'GeoCoordinates',
              latitude: COMPANY_CONFIG.location.geo.latitude,
              longitude: COMPANY_CONFIG.location.geo.longitude
            },
            openingHoursSpecification: [
              {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: COMPANY_CONFIG.location.openingHoursSchema.dayOfWeek,
                opens: COMPANY_CONFIG.location.openingHoursSchema.opens,
                closes: COMPANY_CONFIG.location.openingHoursSchema.closes
              }
            ],
            areaServed: ['Hyderabad', 'Telangana', 'India', 'Global Remote']
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Hyderabad Engineering Hub', item: locUrl }
            ]
          },
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'Where is SriVoraTech located in Hyderabad?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: `SriVoraTech operates out of ${COMPANY_CONFIG.location.addressDisplay}, working with startups and enterprises across Hyderabad, Telangana, India, and global remote clients.`
                }
              },
              {
                '@type': 'Question',
                name: 'Can Hyderabad clients schedule in-person or video discovery calls?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: `Yes. Submit a request via our Contact page or call ${COMPANY_CONFIG.phone.display} (${COMPANY_CONFIG.location.openingHoursDisplay}) to arrange a discovery session.`
                }
              }
            ]
          }
        ]
      }
    ]
  }

  if (routePath === '/reviews') {
    return buildNavHeaderAndFooter(`
  <section>
    <h1>Verified Client Reviews &amp; Sprint Feedback</h1>
    <p>${escapeHtml(cfg.description)}</p>
    <p><a href="/work">See Our Work</a> | <a href="/contact">Request a Discovery Call</a></p>
  </section>`)
  }

  return buildNavHeaderAndFooter(`
  <section>
    <h1>${escapeHtml(cfg.title)}</h1>
    <p>${escapeHtml(cfg.description)}</p>
    <p><a href="/">Return to Homepage</a> | <a href="/services">Services</a> | <a href="/contact">Contact Us</a></p>
  </section>`)
}

function replaceMetaInHtml(baseHtml, meta, routePath, isInnerRoute = true) {
  let out = baseHtml

  // Strip the homepage hardcoded JSON-LD script block on inner routes so unrelated schemas never leak
  if (isInnerRoute) {
    out = out.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, '')
  }

  const titleEsc = escapeHtml(meta.title)
  const descEsc = escapeHtml(meta.description)
  const kwEsc = escapeHtml(meta.keywords || DEFAULT_SEO.defaultKeywords)
  const canonicalEsc = escapeHtml(meta.canonical)
  const ogImgEsc = escapeHtml(meta.ogImage || DEFAULT_SEO.defaultOgImage)
  const ogTypeEsc = escapeHtml(meta.ogType || 'website')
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

  const bingCode = (process.env.BING_SITE_VERIFICATION || '').trim()
  if (bingCode && !/name="msvalidate\.01"/i.test(out)) {
    out = out.replace('</head>', `    <meta name="msvalidate.01" content="${escapeHtml(bingCode)}" />\n  </head>`)
  }

  if (meta.schemas && meta.schemas.length > 0) {
    const schemaTags = meta.schemas
      .map((s) => `    <script type="application/ld+json" data-prerendered-schema="true">${JSON.stringify(s)}</script>`)
      .join('\n')
    out = out.replace('</head>', `${schemaTags}\n  </head>`)
  }

  if (meta.bodyHtml) {
    out = out.replace('<div id="root"></div>', `<div id="root">${meta.bodyHtml}</div>`)
  }

  return out
}

function getRouteSchemas(routePath) {
  if (routePath === '/founder') {
    return generateFounderPageSchemas()
  }

  if (routePath === '/about') {
    const orgId = `${DOMAIN}/#organization`
    const people = COMPANY_CONFIG.leadership.map((leader) => ({
      '@type': 'Person',
      '@id': `${DOMAIN}/#${leader.id}`,
      name: leader.name,
      jobTitle: leader.title,
      email: leader.email,
      sameAs: [leader.linkedin],
      worksFor: { '@id': orgId }
    }))
    return [
      {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'AboutPage',
            '@id': `${DOMAIN}/about#aboutpage`,
            name: 'About SriVoraTech | Software Engineering & Applied AI Company',
            url: `${DOMAIN}/about`,
            description: PAGE_SEO_DATA['/about'].description,
            mainEntity: { '@id': orgId }
          },
          {
            '@type': 'Organization',
            '@id': orgId,
            name: COMPANY_CONFIG.name,
            legalName: COMPANY_CONFIG.legalName,
            url: `${DOMAIN}/`,
            foundingDate: String(COMPANY_CONFIG.yearEstablished),
            founder: { '@id': `${DOMAIN}/#badisa-srikanth` },
            employee: COMPANY_CONFIG.leadership.map((l) => ({ '@id': `${DOMAIN}/#${l.id}` }))
          },
          ...people
        ]
      }
    ]
  }

  if (routePath === '/services') {
    const list = Object.values(SERVICE_DETAILS)
    return [
      {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            name: PAGE_SEO_DATA['/services'].title,
            url: `${DOMAIN}/services`,
            description: PAGE_SEO_DATA['/services'].description
          },
          {
            '@type': 'ItemList',
            name: 'SriVoraTech Engineering Services',
            itemListElement: list.map((s, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: s.h1,
              url: `${DOMAIN}/services/${s.slug}`
            }))
          }
        ]
      }
    ]
  }

  if (routePath.startsWith('/services/')) {
    const slug = routePath.replace('/services/', '')
    const s = SERVICE_DETAILS[slug]
    if (!s) return []
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: s.h1,
        description: s.whatWeProvide,
        provider: {
          '@type': 'Organization',
          '@id': `${DOMAIN}/#organization`,
          name: COMPANY_CONFIG.name,
          url: DOMAIN
        },
        areaServed: COMPANY_CONFIG.serviceAreas,
        url: `${DOMAIN}/services/${s.slug}`
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: s.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${DOMAIN}/services` },
          { '@type': 'ListItem', position: 3, name: s.h1, item: `${DOMAIN}/services/${s.slug}` }
        ]
      }
    ]
  }

  if (routePath === '/work' || routePath === '/case-studies') {
    const isCaseStudies = routePath === '/case-studies'
    const pageUrl = `${DOMAIN}${routePath}`
    return [
      {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            name: PAGE_SEO_DATA[routePath].title,
            url: pageUrl,
            description: PAGE_SEO_DATA[routePath].description
          },
          {
            '@type': 'ItemList',
            name: isCaseStudies ? 'SriVoraTech Engineering Case Studies' : 'SriVoraTech Selected Work & Demos',
            itemListElement: FEATURED_WORK.map((w, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: `${w.title} (${w.statusLabel})`,
              url: `${DOMAIN}${w.href}`
            }))
          }
        ]
      }
    ]
  }

  if (routePath === '/pricing') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'OfferCatalog',
        name: 'SriVoraTech Software & AI Engagement Models',
        url: `${DOMAIN}/pricing`,
        description: PRICING_POLICY.summaryFull,
        itemListElement: PRICING_POLICY.budgetTiers.map((t, idx) => ({
          '@type': 'Offer',
          position: idx + 1,
          name: t.value,
          description: t.label,
          priceCurrency: 'INR'
        }))
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: HOMEPAGE_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer }
        }))
      }
    ]
  }

  if (routePath === '/contact') {
    return [
      {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ContactPage',
            name: PAGE_SEO_DATA['/contact'].title,
            url: `${DOMAIN}/contact`,
            description: PAGE_SEO_DATA['/contact'].description
          },
          {
            '@type': 'Organization',
            '@id': `${DOMAIN}/#organization`,
            name: COMPANY_CONFIG.name,
            legalName: COMPANY_CONFIG.legalName,
            url: `${DOMAIN}/`,
            email: COMPANY_CONFIG.email.support,
            telephone: COMPANY_CONFIG.phone.display,
            address: {
              '@type': 'PostalAddress',
              streetAddress: COMPANY_CONFIG.location.streetAddress,
              addressLocality: COMPANY_CONFIG.location.city,
              addressRegion: COMPANY_CONFIG.location.state,
              postalCode: COMPANY_CONFIG.location.postalCode,
              addressCountry: COMPANY_CONFIG.location.countryCode
            }
          }
        ]
      }
    ]
  }

  if (routePath === '/locations/hyderabad') {
    const locUrl = `${DOMAIN}/locations/hyderabad`
    return [
      {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': ['ProfessionalService', 'LocalBusiness'],
            '@id': `${locUrl}#localbusiness`,
            name: COMPANY_CONFIG.name,
            legalName: COMPANY_CONFIG.legalName,
            url: locUrl,
            image: `${DOMAIN}/og-image.png`,
            description: PAGE_SEO_DATA['/locations/hyderabad'].description,
            telephone: COMPANY_CONFIG.phone.display,
            email: COMPANY_CONFIG.email.support,
            priceRange: '₹60,000 - ₹15,00,000+',
            address: {
              '@type': 'PostalAddress',
              streetAddress: COMPANY_CONFIG.location.streetAddress,
              addressLocality: COMPANY_CONFIG.location.city,
              addressRegion: COMPANY_CONFIG.location.state,
              postalCode: COMPANY_CONFIG.location.postalCode,
              addressCountry: COMPANY_CONFIG.location.countryCode
            },
            geo: {
              '@type': 'GeoCoordinates',
              latitude: COMPANY_CONFIG.location.geo.latitude,
              longitude: COMPANY_CONFIG.location.geo.longitude
            },
            openingHoursSpecification: [
              {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: COMPANY_CONFIG.location.openingHoursSchema.dayOfWeek,
                opens: COMPANY_CONFIG.location.openingHoursSchema.opens,
                closes: COMPANY_CONFIG.location.openingHoursSchema.closes
              }
            ],
            areaServed: ['Hyderabad', 'Telangana', 'India', 'Global Remote']
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Hyderabad Engineering Hub', item: locUrl }
            ]
          },
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'Where is SriVoraTech located in Hyderabad?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: `SriVoraTech operates out of ${COMPANY_CONFIG.location.addressDisplay}, working with startups and enterprises across Hyderabad, Telangana, India, and global remote clients.`
                }
              },
              {
                '@type': 'Question',
                name: 'Can Hyderabad clients schedule in-person or video discovery calls?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: `Yes. Submit a request via our Contact page or call ${COMPANY_CONFIG.phone.display} (${COMPANY_CONFIG.location.openingHoursDisplay}) to arrange a discovery session.`
                }
              }
            ]
          }
        ]
      }
    ]
  }

  if (routePath === '/reviews') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: PAGE_SEO_DATA['/reviews'].title,
        url: `${DOMAIN}/reviews`,
        description: PAGE_SEO_DATA['/reviews'].description
      }
    ]
  }

  if (routePath === '/careers') {
    return [
      {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            name: PAGE_SEO_DATA['/careers'].title,
            url: `${DOMAIN}/careers`,
            description: PAGE_SEO_DATA['/careers'].description
          },
          {
            '@type': 'ItemList',
            name: 'Open Positions at SriVoraTech',
            itemListElement: JOBS_CATALOG.map((job, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: job.title,
              url: `${DOMAIN}/careers/${job.slug}`
            }))
          }
        ]
      }
    ]
  }

  if (routePath === '/blog') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: PAGE_SEO_DATA['/blog'].title,
        url: `${DOMAIN}/blog`,
        description: PAGE_SEO_DATA['/blog'].description,
        publisher: {
          '@type': 'Organization',
          name: COMPANY_CONFIG.name,
          url: `${DOMAIN}/`
        },
        blogPost: BLOG_POSTS.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.isoDate,
          url: `${DOMAIN}/blog/${post.slug}`,
          author: {
            '@type': 'Person',
            name: post.author
          }
        }))
      }
    ]
  }

  return []
}

function generateSitemapXml() {
  const indexableStatic = Object.entries(PAGE_SEO_DATA)
    .filter(([routePath, cfg]) => routePath !== '/seo-dashboard' && routePath !== '/admin/reviews' && routePath !== '/client-portal' && !cfg.noindex)

  const urlBlocks = []

  for (const [routePath, cfg] of indexableStatic) {
    const priorityMap = {
      '/': '1.0',
      '/founder': '0.95',
      '/services': '0.95',
      '/work': '0.9',
      '/about': '0.9',
      '/case-studies': '0.85',
      '/pricing': '0.85',
      '/locations/hyderabad': '0.9',
      '/blog': '0.85',
      '/contact': '0.85',
      '/reviews': '0.8',
      '/careers': '0.8'
    }
    const priority = routePath.startsWith('/services/') ? '0.9' : (priorityMap[routePath] || '0.7')
    const changefreq = routePath === '/' ? 'daily' : (routePath === '/privacy' || routePath === '/terms' || routePath === '/data-deletion' ? 'monthly' : 'weekly')
    const loc = escapeXml(cfg.canonical || `${DOMAIN}${routePath}`)

    let extra = ''
    if (routePath === '/') {
      extra += `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${loc}" />`
      extra += `\n    <image:image>\n      <image:loc>${DOMAIN}/og-image.png</image:loc>\n      <image:title>SriVoraTech — Custom Software, AI &amp; Cloud Solutions</image:title>\n    </image:image>`
      extra += `\n    <image:image>\n      <image:loc>${DOMAIN}/badisa_srikanth.jpg</image:loc>\n      <image:title>SriVoraTech Founder &amp; CEO Badisa Srikanth</image:title>\n    </image:image>`
    } else if (routePath === '/founder') {
      extra += `\n    <image:image>\n      <image:loc>${DOMAIN}/badisa_srikanth.jpg</image:loc>\n      <image:title>Founder of SriVoraTech | Badisa Srikanth</image:title>\n    </image:image>`
    }

    urlBlocks.push(`  <url>\n    <loc>${loc}</loc>\n    <lastmod>${SITE_STATIC_LASTMOD}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>${extra}\n  </url>`)
  }

  for (const job of JOBS_CATALOG) {
    const loc = escapeXml(`${DOMAIN}/careers/${job.slug}`)
    urlBlocks.push(`  <url>\n    <loc>${loc}</loc>\n    <lastmod>${escapeXml(job.datePosted)}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.75</priority>\n  </url>`)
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

  const rawTemplateHtml = fs.readFileSync(indexHtmlPath, 'utf8')
  const validRoutes = ['/']

  // 0. Enrich dist/index.html with initial Home body HTML matching the visible homepage
  const homeBody = renderInnerRouteHtml('/', PAGE_SEO_DATA['/'])
  const homeHtml = replaceMetaInHtml(rawTemplateHtml, { ...PAGE_SEO_DATA['/'], bodyHtml: homeBody }, '/', false)
  fs.writeFileSync(indexHtmlPath, homeHtml)

  // 1. Prerender all static & service pages with strictly route-specific schemas + content
  for (const [routePath, meta] of Object.entries(PAGE_SEO_DATA)) {
    if (routePath === '/' || routePath === '/404') continue
    const cleanRel = routePath.replace(/^\/+/, '')
    const outFile = path.join(DIST_DIR, `${cleanRel}.html`)
    fs.mkdirSync(path.dirname(outFile), { recursive: true })
    const isAdminOrPrivate = routePath === '/seo-dashboard' || routePath === '/admin/reviews' || routePath === '/client-portal'
    const rendered = replaceMetaInHtml(
      rawTemplateHtml,
      {
        ...meta,
        noindex: Boolean(meta.noindex || isAdminOrPrivate),
        schemas: getRouteSchemas(routePath),
        bodyHtml: renderInnerRouteHtml(routePath, meta)
      },
      routePath,
      true
    )
    fs.writeFileSync(outFile, rendered)
    validRoutes.push(routePath)
  }

  // 2. Prerender individual job detail pages (/careers/:slug) — 1 JobPosting schema per page
  for (const job of JOBS_CATALOG) {
    const routePath = `/careers/${job.slug}`
    const outFile = path.join(DIST_DIR, 'careers', `${job.slug}.html`)
    fs.mkdirSync(path.dirname(outFile), { recursive: true })
    const canonical = `${DOMAIN}${routePath}`
    const jobSchema = {
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: job.title,
      description: `${job.summary} Responsibilities: ${job.responsibilities.join(' ')}`,
      datePosted: job.datePosted,
      validThrough: job.validThrough,
      employmentType: job.employmentType,
      hiringOrganization: {
        '@type': 'Organization',
        name: COMPANY_CONFIG.name,
        sameAs: DOMAIN
      },
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          streetAddress: COMPANY_CONFIG.location.streetAddress,
          addressLocality: COMPANY_CONFIG.location.city,
          addressRegion: COMPANY_CONFIG.location.state,
          postalCode: COMPANY_CONFIG.location.postalCode,
          addressCountry: COMPANY_CONFIG.location.countryCode
        }
      }
    }
    const bodyHtml = buildNavHeaderAndFooter(`
  <article>
    <h1>${escapeHtml(job.title)}</h1>
    <p>${escapeHtml(job.summary)}</p>
    <p>Department: ${escapeHtml(job.department)} | Experience: ${escapeHtml(job.experience)} | Location: ${escapeHtml(job.locationLabel)}</p>
    <h2>Key Responsibilities</h2>
    <ul>${job.responsibilities.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
    <h2>Qualifications &amp; Skills</h2>
    <ul>${job.requirements.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
    <p><a href="/careers?role=${escapeHtml(job.slug)}">Apply for this Role</a> | <a href="/careers">All Open Positions</a></p>
  </article>`)
    const rendered = replaceMetaInHtml(
      rawTemplateHtml,
      {
        title: `${job.title} | Careers at SriVoraTech`,
        description: `${job.title} (${job.experience}, ${job.workMode}) at SriVoraTech in Hyderabad. ${job.summary}`,
        keywords: `${job.title}, ${job.skills.join(', ')}, SriVoraTech Careers`,
        canonical,
        ogType: 'article',
        ogImage: DEFAULT_SEO.defaultOgImage,
        schemas: [jobSchema],
        bodyHtml
      },
      routePath,
      true
    )
    fs.writeFileSync(outFile, rendered)
    validRoutes.push(routePath)
  }

  // 3. Prerender all blog posts (/blog/:slug) with TechArticle + BreadcrumbList + visible excerpt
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
    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${DOMAIN}/blog` },
        { '@type': 'ListItem', position: 3, name: post.title, item: canonical }
      ]
    }
    const bodyHtml = buildNavHeaderAndFooter(`
  <article>
    <h1>${escapeHtml(post.title)}</h1>
    <p>By <strong>${escapeHtml(post.author)}</strong> (${escapeHtml(post.authorRole)}) &bull; Updated ${escapeHtml(post.date)} &bull; ${escapeHtml(post.readTime)}</p>
    <p>${escapeHtml(post.excerpt)}</p>
    <p><a href="/blog">Back to Engineering Blog</a> | <a href="/contact">Request a Discovery Call</a></p>
  </article>`)
    const rendered = replaceMetaInHtml(
      rawTemplateHtml,
      {
        title: `${post.title} | SriVoraTech Blog`,
        description: post.excerpt,
        keywords: [...(post.tags || []), 'SriVoraTech', post.category].join(', '),
        canonical,
        ogType: 'article',
        ogImage: DEFAULT_SEO.defaultOgImage,
        schemas: [articleSchema, breadcrumbSchema],
        bodyHtml
      },
      routePath,
      true
    )
    fs.writeFileSync(outFile, rendered)
    validRoutes.push(routePath)
  }

  // 4. Render dedicated noindex 404.html
  const html404 = replaceMetaInHtml(
    rawTemplateHtml,
    {
      ...PAGE_SEO_DATA['/404'],
      noindex: true,
      bodyHtml: renderInnerRouteHtml('/404', PAGE_SEO_DATA['/404'])
    },
    '/404',
    true
  )
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), html404)

  // 5. Write single canonical sitemap.xml to public/ and dist/
  const sitemapXml = generateSitemapXml()
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml)
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml)

  const bingCode = (process.env.BING_SITE_VERIFICATION || '').trim()
  if (bingCode) {
    const bingXml = `<?xml version="1.0"?>\n<users>\n\t<user>${escapeXml(bingCode)}</user>\n</users>\n`
    fs.writeFileSync(path.join(DIST_DIR, 'BingSiteAuth.xml'), bingXml)
  }

  // 6. Write valid route manifest
  fs.writeFileSync(path.join(DIST_DIR, 'routes-manifest.json'), JSON.stringify({ routes: validRoutes }, null, 2))

  console.log(`Prerendered ${validRoutes.length} routes + 404.html and generated canonical sitemap.xml`)
}

run()
