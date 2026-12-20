import React from 'react'
import { ArrowLeft, Mail, Phone, MapPin, Clock } from 'lucide-react'
import SEO from './SEO'
import Contact from './Contact'
import { COMPANY_CONFIG } from '../config/company'

export default function ContactPage({ onBack, onNavigate }) {
  const contactSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ContactPage',
        name: 'Contact SriVoraTech | Request a Discovery Call',
        url: 'https://www.srivoratech.in/contact',
        description:
          'Submit your project requirements to request a discovery call with SriVoraTech in HITEC City, Hyderabad.'
      },
      {
        '@type': 'Organization',
        '@id': 'https://www.srivoratech.in/#organization',
        name: COMPANY_CONFIG.name,
        legalName: COMPANY_CONFIG.legalName,
        url: 'https://www.srivoratech.in/',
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

  return (
    <div style={{ paddingTop: '96px', paddingBottom: '64px', background: '#ffffff' }}>
      <SEO
        pathname="/contact"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Contact', url: '/contact' }
        ]}
        schema={contactSchema}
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
            marginBottom: '20px'
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <div style={{ maxWidth: '880px', margin: '0 auto 28px', textAlign: 'center' }}>
          <span className="section-eyebrow">Hyderabad Engineering Studio</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 900, color: '#0f172a', marginBottom: '12px' }}>
            Contact SriVoraTech &amp; Request a Discovery Call
          </h1>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '16px',
              marginTop: '14px',
              fontSize: '14px',
              color: '#334155'
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={15} color="#0067f4" aria-hidden="true" />
              {COMPANY_CONFIG.location.addressDisplay}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={15} color="#0067f4" aria-hidden="true" />
              {COMPANY_CONFIG.location.openingHoursDisplay}
            </span>
            <a href={`mailto:${COMPANY_CONFIG.email.support}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#0051c3', fontWeight: 700 }}>
              <Mail size={15} aria-hidden="true" />
              {COMPANY_CONFIG.email.support}
            </a>
            <a href={`tel:${COMPANY_CONFIG.phone.international}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#0051c3', fontWeight: 700 }}>
              <Phone size={15} aria-hidden="true" />
              {COMPANY_CONFIG.phone.display}
            </a>
          </div>
        </div>
      </div>

      <Contact />
    </div>
  )
}
