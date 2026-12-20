import { ArrowLeft } from 'lucide-react'
import SEO from './SEO'
import WorkShowcase, { works } from './WorkShowcase'
import ProjectCards from './ProjectCards'

export default function WorkPage({ onBack, onNavigate }) {
  const workSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Portfolio & Engineering Case Studies | SriVoraTech',
        url: 'https://www.srivoratech.in/work',
        description:
          'Explore software platforms, architectural case studies, and interactive technical demos built by SriVoraTech.'
      },
      {
        '@type': 'ItemList',
        name: 'SriVoraTech Selected Work & Demos',
        itemListElement: works.slice(0, 7).map((w, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: `${w.title} (${w.statusTag})`,
          url: `https://www.srivoratech.in/work#${w.id}`
        }))
      }
    ]
  }

  return (
    <div style={{ paddingTop: '96px', paddingBottom: '80px', background: '#ffffff' }}>
      <SEO
        pathname="/work"
        title="Work, Portfolio & Interactive Demos | SriVoraTech"
        description="Explore SriVoraTech engineering case studies, enterprise architectures, and interactive web and AI product demos."
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Work', url: '/work' }
        ]}
        schema={workSchema}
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

        <header style={{ textAlign: 'center', maxWidth: '760px', margin: '0 auto 24px' }}>
          <span className="section-eyebrow">Engineering Portfolio</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.9rem)', fontWeight: 900, color: '#0f172a', marginBottom: '12px' }}>
            Selected Work, Architectures &amp; Interactive Demos
          </h1>
          <p style={{ fontSize: '16px', lineHeight: 1.65, color: '#475569' }}>
            Every project card clearly distinguishes live production architectures, case studies, and interactive software demos.
          </p>
        </header>
      </div>

      <WorkShowcase />
      <ProjectCards onNavigate={onNavigate} />
    </div>
  )
}
