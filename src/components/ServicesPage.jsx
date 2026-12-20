import React from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'
import SEO from './SEO'
import Services from './Services'
import TechStack from './TechStack'
import { SERVICE_DETAILS } from '../data/siteCatalog'

export default function ServicesPage({ onBack, onNavigate }) {
  const serviceList = Object.values(SERVICE_DETAILS)

  const servicesListSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Software Engineering, AI & Cloud Services | SriVoraTech',
        url: 'https://www.srivoratech.in/services',
        description:
          'Explore SriVoraTech services: custom software, AI workflow automation, React/Next.js web apps, mobile apps, cloud DevOps, UI/UX design, and technical SEO.'
      },
      {
        '@type': 'ItemList',
        name: 'SriVoraTech Engineering Services',
        itemListElement: serviceList.map((svc, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: svc.h1,
          url: `https://www.srivoratech.in/services/${svc.slug}`
        }))
      }
    ]
  }

  return (
    <div style={{ paddingTop: '96px', paddingBottom: '80px', background: '#ffffff' }}>
      <SEO
        pathname="/services"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Services', url: '/services' }
        ]}
        schema={servicesListSchema}
      />

      <div className="container">
        <button
          type="button"
          onClick={onBack || (() => onNavigate?.('/'))}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            minHeight: '44px',
            padding: '0 16px',
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            color: '#0f172a',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 700,
            marginBottom: '24px'
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <header style={{ maxWidth: '780px', marginBottom: '40px' }}>
          <span className="section-eyebrow">Service Catalog</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.9rem)', fontWeight: 900, color: '#0f172a', marginBottom: '14px', lineHeight: 1.15 }}>
            Custom Software, Applied AI &amp; Cloud Services
          </h1>
          <p style={{ fontSize: '16.5px', lineHeight: 1.65, color: '#475569' }}>
            Every engagement is built from Hyderabad with weekly staging previews, fixed milestone pricing in INR, and 100% source code IP ownership. Select any discipline below for complete scope, stack, timeline, and deliverables.
          </p>
        </header>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '20px',
            marginBottom: '56px'
          }}
        >
          {serviceList.map((svc) => (
            <article
              key={svc.slug}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '18px',
                padding: '22px',
                background: '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>{svc.h1}</h2>
              <p style={{ fontSize: '14px', lineHeight: 1.55, color: '#475569', flex: 1 }}>{svc.subtitle}</p>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#0051c3' }}>
                <CheckCircle2 size={14} style={{ verticalAlign: 'text-bottom', marginRight: '6px' }} aria-hidden="true" />
                {svc.typicalTimeline}
              </div>
              <a
                href={`/services/${svc.slug}`}
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault()
                    onNavigate(`/services/${svc.slug}`)
                  }
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  minHeight: '44px',
                  padding: '0 14px',
                  borderRadius: '10px',
                  background: '#0f172a',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  textDecoration: 'none',
                  marginTop: '6px'
                }}
              >
                <span>View Service Scope</span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </div>

      <Services onNavigate={onNavigate} />
      <TechStack />
    </div>
  )
}
