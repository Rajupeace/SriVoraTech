import { useState, useEffect } from 'react'
import { ArrowLeft, ArrowRight, MapPin, Clock, Phone, Mail, CheckCircle2, ChevronDown, ExternalLink, Building2 } from 'lucide-react'
import SEO from './SEO'
import { COMPANY_CONFIG } from '../config/company'
import { CORE_HOME_SERVICES, PRICING_POLICY } from '../data/siteCatalog'

const HYDERABAD_FAQS = [
  {
    q: 'Where is SriVoraTech located in Hyderabad?',
    a: `SriVoraTech operates out of ${COMPANY_CONFIG.location.addressDisplay}, working with startups and enterprises across Hyderabad, Telangana, India, and global remote clients.`
  },
  {
    q: 'Can Hyderabad clients schedule in-person or video discovery calls?',
    a: `Yes. Submit a request via our Contact page or call ${COMPANY_CONFIG.phone.display} (${COMPANY_CONFIG.location.openingHoursDisplay}) to arrange either a video architecture call or an in-person scoping session in Hyderabad.`
  },
  {
    q: 'What software, AI, and cloud services do you build from Hyderabad?',
    a: 'Our engineering studio delivers custom React/Next.js web applications, Android/iOS apps, applied LLM & RAG workflow automation, enterprise ERP/CRM systems, and AWS/Docker/Kubernetes CI/CD infrastructure.'
  },
  {
    q: 'What are typical engagement timelines and pricing for Hyderabad projects?',
    a: PRICING_POLICY.summaryFull
  }
]

export default function LocationHyderabadPage({ onBack, onNavigate }) {
  const [openFaq, setOpenFaq] = useState(0)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const handleNav = (e, path) => {
    if (e) e.preventDefault()
    if (onNavigate) onNavigate(path)
    else window.location.href = path
  }

  const sameAsProfiles = [
    COMPANY_CONFIG.social.linkedin,
    COMPANY_CONFIG.social.github,
    COMPANY_CONFIG.directories?.googleBusiness,
    COMPANY_CONFIG.directories?.justdial,
    COMPANY_CONFIG.directories?.sulekha,
    COMPANY_CONFIG.directories?.indiamart
  ].filter(Boolean)

  const hyderabadSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['ProfessionalService', 'LocalBusiness'],
        '@id': 'https://www.srivoratech.in/locations/hyderabad#localbusiness',
        name: COMPANY_CONFIG.name,
        legalName: COMPANY_CONFIG.legalName,
        url: 'https://www.srivoratech.in/locations/hyderabad',
        mainEntityOfPage: 'https://www.srivoratech.in/locations/hyderabad',
        image: 'https://www.srivoratech.in/og-image.png',
        description:
          'SriVoraTech is a Hyderabad-based software engineering, applied AI automation, and cloud DevOps studio operating in HITEC City, Hyderabad, Telangana.',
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
        areaServed: ['Hyderabad', 'Telangana', 'India', 'Global Remote'],
        sameAs: sameAsProfiles
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.srivoratech.in/' },
          { '@type': 'ListItem', position: 2, name: 'Hyderabad Engineering Hub', item: 'https://www.srivoratech.in/locations/hyderabad' }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: HYDERABAD_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      }
    ]
  }

  return (
    <main
      id="main-content"
      style={{
        padding: '108px 20px 88px',
        maxWidth: '1120px',
        margin: '0 auto',
        color: '#0f172a'
      }}
    >
      <SEO
        pathname="/locations/hyderabad"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Hyderabad Studio', url: '/locations/hyderabad' }
        ]}
        schema={hyderabadSchema}
      />

      <nav aria-label="Breadcrumb" style={{ marginBottom: '20px' }}>
        <a
          href="/"
          onClick={(e) => {
            if (onBack) {
              e.preventDefault()
              onBack()
            } else {
              handleNav(e, '/')
            }
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            minHeight: '44px',
            padding: '0 14px',
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            color: '#0f172a',
            fontSize: '14px',
            fontWeight: '700',
            textDecoration: 'none'
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Home</span>
        </a>
      </nav>

      <header style={{ marginBottom: '40px' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 14px',
            borderRadius: '999px',
            background: 'rgba(0, 103, 244, 0.08)',
            border: '1px solid rgba(0, 103, 244, 0.22)',
            color: '#0051c3',
            fontSize: '13px',
            fontWeight: '700',
            marginBottom: '14px'
          }}
        >
          <MapPin size={14} aria-hidden="true" /> HITEC City, Hyderabad • Primary Engineering Studio
        </span>

        <h1
          style={{
            fontFamily: 'var(--font-heading, sans-serif)',
            fontSize: 'clamp(2rem, 4vw, 2.95rem)',
            fontWeight: '800',
            lineHeight: 1.15,
            letterSpacing: '-0.025em',
            color: '#0f172a',
            margin: '0 0 16px'
          }}
        >
          Custom Software, Applied AI &amp; Cloud Engineering in Hyderabad
        </h1>

        <p style={{ fontSize: '17px', lineHeight: 1.7, color: '#334155', maxWidth: '760px', margin: '0 0 24px' }}>
          Founded in 2024 by CEO <strong>Badisa Srikanth</strong> in <strong>HITEC City, Hyderabad</strong>, SriVoraTech partners with founders, product leaders, and enterprise teams across Telangana and India to build reliable web platforms, AI automation workflows, and AWS/Kubernetes cloud infrastructure.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <a
            href="/contact"
            onClick={(e) => handleNav(e, '/contact')}
            className="btn-primary"
            style={{ minHeight: '46px', padding: '0 22px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <span>Request a Discovery Call</span>
            <ArrowRight size={16} aria-hidden="true" />
          </a>
          <a
            href="/pricing"
            onClick={(e) => handleNav(e, '/pricing')}
            style={{
              minHeight: '46px',
              padding: '0 20px',
              borderRadius: '10px',
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              color: '#0f172a',
              fontSize: '14.5px',
              fontWeight: '700',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <span>Open Cost Estimator</span>
          </a>
        </div>
      </header>

      {/* Studio Contact & NAP Card */}
      <section
        aria-labelledby="studio-nap-heading"
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '18px',
          padding: '26px',
          marginBottom: '44px',
          boxShadow: '0 6px 20px rgba(15, 23, 42, 0.04)'
        }}
      >
        <h2 id="studio-nap-heading" style={{ fontSize: '1.35rem', fontWeight: '800', margin: '0 0 16px', color: '#0f172a' }}>
          Hyderabad Studio Details
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <Building2 size={18} style={{ color: '#0051c3', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong style={{ display: 'block', fontSize: '14px', color: '#0f172a' }}>{COMPANY_CONFIG.legalName}</strong>
              <span style={{ fontSize: '14px', color: '#334155' }}>{COMPANY_CONFIG.location.addressDisplay}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <Clock size={18} style={{ color: '#0051c3', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong style={{ display: 'block', fontSize: '14px', color: '#0f172a' }}>Operating Hours</strong>
              <span style={{ fontSize: '14px', color: '#334155' }}>{COMPANY_CONFIG.location.openingHoursDisplay}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <Phone size={18} style={{ color: '#0051c3', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong style={{ display: 'block', fontSize: '14px', color: '#0f172a' }}>Phone &amp; WhatsApp</strong>
              <a href={`tel:${COMPANY_CONFIG.phone.international}`} style={{ fontSize: '14px', color: '#0051c3', fontWeight: '600' }}>
                {COMPANY_CONFIG.phone.display}
              </a>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <Mail size={18} style={{ color: '#0051c3', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong style={{ display: 'block', fontSize: '14px', color: '#0f172a' }}>Direct Email</strong>
              <a href={`mailto:${COMPANY_CONFIG.email.support}`} style={{ fontSize: '14px', color: '#0051c3', fontWeight: '600' }}>
                {COMPANY_CONFIG.email.support}
              </a>
            </div>
          </div>
        </div>

        {COMPANY_CONFIG.directories?.activeList?.length > 0 && (
          <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#334155' }}>Verified Profiles:</span>
            {COMPANY_CONFIG.directories.activeList.map((dir) => (
              <a
                key={dir.label}
                href={dir.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '13px',
                  fontWeight: '700',
                  color: '#0051c3',
                  padding: '6px 12px',
                  borderRadius: '999px',
                  border: '1px solid #bfdbfe',
                  background: '#eff6ff',
                  textDecoration: 'none'
                }}
              >
                <span>{dir.label}</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Engineering Capabilities in Hyderabad */}
      <section aria-labelledby="hyderabad-services-heading" style={{ marginBottom: '48px' }}>
        <h2 id="hyderabad-services-heading" style={{ fontSize: '1.65rem', fontWeight: '800', margin: '0 0 18px', color: '#0f172a' }}>
          Core Engineering Capabilities Delivered from Hyderabad
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '18px' }}>
          {CORE_HOME_SERVICES.map((svc) => (
            <article
              key={svc.slug}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#0051c3' }}>Starting {svc.startingAt}</div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>{svc.title}</h3>
              <p style={{ fontSize: '14.5px', lineHeight: 1.65, color: '#334155', margin: 0 }}>{svc.summary}</p>
              <ul style={{ listStyle: 'none', padding: 0, margin: '6px 0', display: 'grid', gap: '6px' }}>
                {(svc.highlights || []).map((item) => (
                  <li key={item} style={{ fontSize: '13.5px', color: '#334155', display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <CheckCircle2 size={14} style={{ color: '#047857', flexShrink: 0 }} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href={`/services/${svc.slug}`}
                onClick={(e) => handleNav(e, `/services/${svc.slug}`)}
                style={{
                  marginTop: 'auto',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '14px',
                  fontWeight: '700',
                  color: '#0051c3',
                  minHeight: '44px',
                  textDecoration: 'none'
                }}
              >
                <span>Explore {svc.title}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* Hyderabad FAQs */}
      <section aria-labelledby="hyderabad-faq-heading">
        <h2 id="hyderabad-faq-heading" style={{ fontSize: '1.55rem', fontWeight: '800', margin: '0 0 18px', color: '#0f172a' }}>
          Hyderabad Studio — Frequently Asked Questions
        </h2>
        <div style={{ display: 'grid', gap: '12px' }}>
          {HYDERABAD_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx
            const panelId = `hyd-faq-panel-${idx}`
            const btnId = `hyd-faq-btn-${idx}`
            return (
              <div
                key={item.q}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  overflow: 'hidden'
                }}
              >
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  style={{
                    width: '100%',
                    padding: '18px 20px',
                    minHeight: '52px',
                    background: 'transparent',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    textAlign: 'left',
                    fontSize: '15.5px',
                    fontWeight: '700',
                    color: '#0f172a',
                    cursor: 'pointer'
                  }}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    style={{
                      flexShrink: 0,
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 180ms ease'
                    }}
                  />
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  hidden={!isOpen}
                  style={{ padding: '0 20px 18px', fontSize: '14.5px', lineHeight: 1.68, color: '#334155' }}
                >
                  {item.a}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </main>
  )
}
