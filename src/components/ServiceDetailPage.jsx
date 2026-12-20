import React from 'react'
import { ArrowRight, CheckCircle2, ShieldCheck, ExternalLink } from 'lucide-react'
import SEO from './SEO'
import NotFoundPage from './NotFoundPage'
import { COMPANY } from '../config/company'
import { SERVICE_DETAILS } from '../data/siteCatalog'
import './Services.css'
import './ServiceDetailPage.css'

export default function ServiceDetailPage({ serviceSlug = 'web-development', onNavigate }) {
  const service = SERVICE_DETAILS[serviceSlug]
  if (!service) {
    return <NotFoundPage onNavigate={onNavigate} />
  }

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        name: service.h1,
        description: service.whatWeProvide,
        serviceType: service.title,
        provider: {
          '@type': 'Organization',
          '@id': 'https://www.srivoratech.in/#organization',
          name: COMPANY.name,
          url: COMPANY.website
        },
        areaServed: COMPANY.serviceAreas,
        url: `${COMPANY.website}/services/${service.slug}`
      },
      {
        '@type': 'FAQPage',
        mainEntity: service.faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a
          }
        }))
      }
    ]
  }

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Services', url: '/services' },
    { name: service.h1, url: `/services/${service.slug}` }
  ]

  const go = (e, path) => {
    if (e) e.preventDefault()
    if (onNavigate) onNavigate(path)
    else window.location.href = path
  }

  return (
    <div className="service-detail-page">
      <SEO
        pathname={`/services/${service.slug}`}
        title={`${service.title} | SriVoraTech`}
        description={service.subtitle}
        ogType="article"
        breadcrumbs={breadcrumbs}
        schema={serviceSchema}
      />

      <section className="service-hero-section">
        <div className="container">
          <div className="service-hero-badge">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>Hyderabad Engineering Team · 100% IP Ownership</span>
          </div>
          <h1>{service.h1}</h1>
          <p className="service-hero-sub">{service.subtitle}</p>

          {/* Direct AEO Answer Summary directly below H1 */}
          <div
            style={{
              maxWidth: '880px',
              margin: '28px auto',
              textAlign: 'left',
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '18px',
              padding: '24px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '18px',
              boxShadow: '0 8px 24px -10px rgba(15, 23, 42, 0.08)'
            }}
          >
            <div>
              <h2 style={{ fontSize: '13px', fontWeight: 800, color: '#0051c3', textTransform: 'uppercase', marginBottom: '6px' }}>
                What SriVoraTech Provides
              </h2>
              <p style={{ fontSize: '14px', lineHeight: 1.55, color: '#1e293b' }}>{service.whatWeProvide}</p>
            </div>
            <div>
              <h2 style={{ fontSize: '13px', fontWeight: 800, color: '#0051c3', textTransform: 'uppercase', marginBottom: '6px' }}>
                Who This Service Is For
              </h2>
              <p style={{ fontSize: '14px', lineHeight: 1.55, color: '#1e293b' }}>{service.whoItIsFor}</p>
            </div>
            <div>
              <h2 style={{ fontSize: '13px', fontWeight: 800, color: '#0051c3', textTransform: 'uppercase', marginBottom: '6px' }}>
                Typical Timeline
              </h2>
              <p style={{ fontSize: '14px', lineHeight: 1.55, color: '#1e293b' }}>{service.typicalTimeline}</p>
            </div>
            <div>
              <h2 style={{ fontSize: '13px', fontWeight: 800, color: '#0051c3', textTransform: 'uppercase', marginBottom: '6px' }}>
                Engagement &amp; Pricing Model
              </h2>
              <p style={{ fontSize: '14px', lineHeight: 1.55, color: '#1e293b' }}>{service.engagementPricingModel}</p>
            </div>
          </div>

          <div className="service-cta-row">
            <a href="/contact" className="btn-primary" onClick={(e) => go(e, '/contact')}>
              <span>Request a Discovery Call</span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a href="/pricing" className="btn-secondary" onClick={(e) => go(e, '/pricing')}>
              Open Budget Estimator
            </a>
          </div>
          <p className="service-cta-note">
            Submit your project goals and our engineering team will contact you within 24 hours to arrange a discovery call time.
          </p>
        </div>
      </section>

      <section className="service-features-section">
        <div className="container">
          <h2>What Is Delivered</h2>
          <div className="features-grid">
            {service.deliverables.map((feat) => (
              <div key={feat} className="feature-card">
                <CheckCircle2 size={20} className="check-icon" aria-hidden="true" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="service-tech-section">
        <div className="container">
          <h2>Technologies Used</h2>
          <div className="tech-tags">
            {service.technologiesUsed.map((tech) => (
              <span key={tech} className="tech-pill">{tech}</span>
            ))}
          </div>
          <div className="deliverable-box">
            <strong>Related Proof &amp; Case Study:</strong>{' '}
            <a
              href={service.relatedProof.href}
              onClick={(e) => go(e, service.relatedProof.href)}
              style={{ color: '#0051c3', fontWeight: 700, textDecoration: 'underline' }}
            >
              {service.relatedProof.title} <ExternalLink size={13} style={{ display: 'inline' }} aria-hidden="true" />
            </a>{' '}
            — {service.relatedProof.note}
          </div>
        </div>
      </section>

      <section className="service-faq-section">
        <div className="container">
          <h2>Service-Specific Questions &amp; Answers</h2>
          <div className="service-faq-grid">
            {service.faqs.map((item) => (
              <article key={item.q} className="service-faq-card">
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
