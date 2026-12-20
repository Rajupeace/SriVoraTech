import React from 'react'
import { ShieldCheck, ArrowLeft } from 'lucide-react'
import SEO from './SEO'
import Leadership from './Leadership'
import WhyChoose from './WhyChoose'
import Achievements from './Achievements'
import { COMPANY_CONFIG } from '../config/company'

export default function AboutPage({ onBack, onNavigate }) {
  const aboutSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': 'https://www.srivoratech.in/about#aboutpage',
        name: 'About SriVoraTech | Software Engineering & Applied AI Company',
        url: 'https://www.srivoratech.in/about',
        description:
          'Founded in 2024 in Hyderabad by CEO Badisa Srikanth, SriVoraTech engineers custom software, applied AI workflows, and cloud platforms.',
        mainEntity: { '@id': 'https://www.srivoratech.in/#organization' }
      },
      {
        '@type': 'Organization',
        '@id': 'https://www.srivoratech.in/#organization',
        name: COMPANY_CONFIG.name,
        legalName: COMPANY_CONFIG.legalName,
        url: 'https://www.srivoratech.in/',
        foundingDate: String(COMPANY_CONFIG.yearEstablished),
        founder: { '@id': 'https://www.srivoratech.in/#badisa-srikanth' },
        employee: COMPANY_CONFIG.leadership.map((leader) => ({
          '@id': `https://www.srivoratech.in/#${leader.id}`
        }))
      },
      ...COMPANY_CONFIG.leadership.map((leader) => ({
        '@type': 'Person',
        '@id': `https://www.srivoratech.in/#${leader.id}`,
        name: leader.name,
        jobTitle: leader.title,
        email: leader.email,
        sameAs: [leader.linkedin],
        worksFor: { '@id': 'https://www.srivoratech.in/#organization' }
      }))
    ]
  }

  return (
    <div className="about-page-container" style={{ padding: '110px 24px 100px', maxWidth: '1200px', margin: '0 auto', color: 'var(--color-text-primary, #1e293b)' }}>
      <SEO pathname="/about" breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'About Us', url: '/about' }]} schema={aboutSchema} />

      <button
        type="button"
        onClick={onBack || (() => onNavigate?.('/'))}
        style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px', padding: '0 16px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', color: '#0f172a', cursor: 'pointer', fontSize: '14px', fontWeight: '700', marginBottom: '24px' }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to Home</span>
      </button>

      <div style={{ textAlign: 'center', marginBottom: '60px' }}>
        <div className="seo-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', color: '#065f46', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '700', marginBottom: '14px' }}>
          <ShieldCheck size={14} aria-hidden="true" /> Founder &amp; CEO Badisa Srikanth
        </div>
        <h1 style={{ fontSize: '3rem', fontWeight: '800', margin: '8px 0 18px', color: 'var(--color-text-heading, #0f172a)', letterSpacing: '-0.02em' }}>
          About SriVoraTech
        </h1>
        <p style={{ color: 'var(--color-text-secondary, #475569)', fontSize: '1.15rem', maxWidth: '800px', margin: '0 auto', lineHeight: '1.7' }}>
          SriVoraTech (www.srivoratech.in) was founded in 2024 in Hyderabad, India by CEO <strong>Badisa Srikanth (Srikanth Badisa)</strong>. We engineer custom software applications, applied AI workflows, and resilient cloud systems for organizations across India and globally.
        </p>
      </div>

      <Leadership />

      <div style={{ marginTop: '60px' }}>
        <WhyChoose />
      </div>

      <div style={{ marginTop: '60px' }}>
        <Achievements />
      </div>

      <section
        aria-labelledby="about-careers-heading"
        style={{
          marginTop: '64px',
          background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)',
          border: '1px solid #bfdbfe',
          borderRadius: '20px',
          padding: '36px 28px',
          textAlign: 'center'
        }}
      >
        <h2
          id="about-careers-heading"
          style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a', margin: '0 0 10px' }}
        >
          Join the Engineering Team
        </h2>
        <p style={{ color: '#334155', fontSize: '1rem', maxWidth: '640px', margin: '0 auto 22px', lineHeight: '1.65' }}>
          Explore open positions in Full-Stack Engineering, Applied AI, and Cloud &amp; DevOps, or apply as a fresher or experienced engineer in Hyderabad.
        </p>
        <a
          href="/careers"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault()
              onNavigate('/careers')
            }
          }}
          className="btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '46px', padding: '0 22px', textDecoration: 'none' }}
        >
          <span>View Open Careers</span>
        </a>
      </section>
    </div>
  )
}
