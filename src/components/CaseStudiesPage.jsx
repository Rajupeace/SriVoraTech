import React from 'react'
import SEO from './SEO'
import WorkShowcase from './WorkShowcase'
import { ArrowLeft } from 'lucide-react'

export default function CaseStudiesPage({ onBack, onNavigate }) {
  const caseStudyItems = [
    { position: 1, name: 'SriERP Pro — Enterprise Academic & Operations ERP (Live Platform)', url: 'https://www.srivoratech.in/work#srierp' },
    { position: 2, name: 'SmartAI Assistant — Workflow & RAG Studio (Interactive Demo)', url: 'https://www.srivoratech.in/work#smartai' },
    { position: 3, name: 'ShopSphere Commerce — Storefront & Checkout (Interactive Demo)', url: 'https://www.srivoratech.in/work#shopsphere' },
    { position: 4, name: 'HealthConnect — Clinical EMR & Teleconsultation (Prototype)', url: 'https://www.srivoratech.in/work#healthconnect' },
    { position: 5, name: 'CloudOps — Multi-Region AWS & Kubernetes Architecture', url: 'https://www.srivoratech.in/work#cloudops-eks' }
  ]

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'SriVoraTech Case Studies & Success Stories',
        url: 'https://www.srivoratech.in/case-studies',
        description: 'Featured software platforms, architectural case studies, and interactive AI demos engineered by SriVoraTech.'
      },
      {
        '@type': 'ItemList',
        name: 'SriVoraTech Engineering Case Studies',
        itemListElement: caseStudyItems.map((item) => ({
          '@type': 'ListItem',
          position: item.position,
          name: item.name,
          url: item.url
        }))
      }
    ]
  }

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '110px 24px 100px', color: 'var(--color-text-primary, #1e293b)' }}>
      <SEO pathname="/case-studies" breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Case Studies', url: '/case-studies' }]} schema={collectionSchema} />

      <button
        type="button"
        onClick={onBack || (() => onNavigate?.('/'))}
        style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px', padding: '0 16px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', color: '#0f172a', cursor: 'pointer', fontSize: '14px', fontWeight: '700', marginBottom: '24px' }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to Home</span>
      </button>

      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <span style={{ color: '#0067f4', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '0.05em' }}>Enterprise Portfolio</span>
        <h1 style={{ fontSize: '2.8rem', fontWeight: '800', margin: '12px 0 16px', color: 'var(--color-text-heading, #0f172a)', letterSpacing: '-0.02em' }}>
          SriVoraTech Case Studies &amp; Success Stories
        </h1>
        <p style={{ color: 'var(--color-text-secondary, #475569)', fontSize: '1.1rem', maxWidth: '750px', margin: '0 auto' }}>
          Explore live enterprise builds, architectural blueprints, and interactive demos engineered by SriVoraTech including SriERP Pro, SmartAI Assistant, ShopSphere Commerce, HealthConnect EMR, and CloudOps Kubernetes.
        </p>
      </div>

      <WorkShowcase />
    </div>
  )
}
