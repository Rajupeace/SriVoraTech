import React from 'react'
import { ArrowLeft, ArrowRight, MapPin, Clock, Briefcase, CheckCircle2 } from 'lucide-react'
import SEO from './SEO'
import NotFoundPage from './NotFoundPage'
import { JOBS_CATALOG } from '../data/siteCatalog'
import { COMPANY_CONFIG } from '../config/company'

export default function JobDetailPage({ jobSlug = '', onNavigate }) {
  const job = JOBS_CATALOG.find((j) => j.slug === jobSlug)
  if (!job) {
    return <NotFoundPage onNavigate={onNavigate} />
  }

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
      sameAs: COMPANY_CONFIG.canonicalUrl,
      logo: `${COMPANY_CONFIG.canonicalUrl}/favicon.svg`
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

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Careers', url: '/careers' },
    { name: job.title, url: `/careers/${job.slug}` }
  ]

  return (
    <div style={{ paddingTop: '96px', paddingBottom: '88px', background: '#ffffff' }}>
      <SEO
        pathname={`/careers/${job.slug}`}
        title={`${job.title} | Careers at SriVoraTech`}
        description={`${job.title} (${job.experience}, ${job.workMode}) at SriVoraTech in Hyderabad. ${job.summary}`}
        ogType="article"
        breadcrumbs={breadcrumbs}
        schema={jobSchema}
      />

      <div className="container" style={{ maxWidth: '840px' }}>
        <a
          href="/careers"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault()
              onNavigate('/careers')
            }
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            minHeight: '44px',
            padding: '0 16px',
            borderRadius: '10px',
            border: '1px solid #cbd5e1',
            color: '#0f172a',
            fontSize: '14px',
            fontWeight: 700,
            textDecoration: 'none',
            marginBottom: '24px'
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>All Open Positions</span>
        </a>

        <article
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '20px',
            padding: '32px',
            boxShadow: '0 10px 30px -12px rgba(15, 23, 42, 0.08)'
          }}
        >
          <span className="section-eyebrow">{job.department}</span>
          <h1 style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.5rem)', fontWeight: 900, color: '#0f172a', marginBottom: '12px' }}>
            {job.title}
          </h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '14px', color: '#475569', marginBottom: '20px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Briefcase size={15} color="#0067f4" aria-hidden="true" /> {job.experience}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={15} color="#0067f4" aria-hidden="true" /> {job.locationLabel}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={15} color="#0067f4" aria-hidden="true" /> Posted: {job.datePosted}
            </span>
          </div>

          <p style={{ fontSize: '16px', lineHeight: 1.65, color: '#334155', marginBottom: '24px' }}>{job.summary}</p>

          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', marginBottom: '10px' }}>Key Responsibilities</h2>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px', listStyle: 'none' }}>
            {job.responsibilities.map((item) => (
              <li key={item} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '14.5px', color: '#334155' }}>
                <CheckCircle2 size={16} color="#059669" style={{ flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', marginBottom: '10px' }}>Qualifications &amp; Skills</h2>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px', listStyle: 'none' }}>
            {job.requirements.map((item) => (
              <li key={item} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '14.5px', color: '#334155' }}>
                <CheckCircle2 size={16} color="#0067f4" style={{ flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '28px' }}>
            {job.skills.map((skill) => (
              <span key={skill} style={{ background: '#f1f5f9', color: '#0f172a', padding: '5px 12px', borderRadius: '9999px', fontSize: '12.5px', fontWeight: 700 }}>
                {skill}
              </span>
            ))}
          </div>

          <a
            href={`/careers?role=${encodeURIComponent(job.slug)}#careers-application-form`}
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault()
                onNavigate(`/careers?role=${encodeURIComponent(job.slug)}`)
              }
            }}
            className="btn-primary"
            style={{ minHeight: '48px', padding: '0 24px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <span>Apply for {job.title}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </article>
      </div>
    </div>
  )
}
