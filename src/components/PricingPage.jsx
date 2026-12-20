import React from 'react'
import SEO from './SEO'
import ProjectEstimator from './ProjectEstimator'
import FAQ from './FAQ'
import { CheckCircle2, Zap, ShieldCheck, ArrowLeft } from 'lucide-react'

export default function PricingPage({ onBack, onNavigate }) {
  const pricingSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Transparent Pricing & Project Cost Estimator | SriVoraTech',
    url: 'https://www.srivoratech.in/pricing',
    description: 'Estimate software, AI, web, mobile, and cloud project budgets with SriVoraTech.',
    mainEntity: {
      '@type': 'OfferCatalog',
      name: 'SriVoraTech Software & AI Engagement Models',
      itemListElement: [
        {
          '@type': 'Offer',
          name: 'MVP Discovery & Fixed-Price Sprint (2–4 Weeks)',
          description: 'End-to-end scope validation, UI/UX design, production codebase, and 100% IP transfer.'
        },
        {
          '@type': 'Offer',
          name: 'Enterprise Platform Build (6–10 Weeks)',
          description: 'Multi-tenant SaaS, ERP/CRM, guardrailed AI RAG workflows, and automated CI/CD cloud setup.'
        }
      ]
    }
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '110px 24px 100px', color: 'var(--color-text-primary, #1e293b)' }}>
      <SEO pathname="/pricing" breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Pricing', url: '/pricing' }]} schema={pricingSchema} />

      <button
        onClick={onBack || (() => window.history.back())}
        style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#ffffff', border: '1px solid var(--color-gray-200, #e2e8f0)', borderRadius: '8px', color: 'var(--color-text-primary, #1e293b)', cursor: 'pointer', fontSize: '13.5px', fontWeight: '600', marginBottom: '24px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}
      >
        <ArrowLeft size={16} /> Back to Home
      </button>

      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <span style={{ color: '#0067f4', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '0.05em' }}>Cost Estimator</span>
        <h1 style={{ fontSize: '2.8rem', fontWeight: '800', margin: '12px 0 16px', color: 'var(--color-text-heading, #0f172a)', letterSpacing: '-0.02em' }}>
          Transparent Pricing &amp; Project Cost Estimator
        </h1>
        <p style={{ color: 'var(--color-text-secondary, #475569)', fontSize: '1.1rem', maxWidth: '700px', margin: '0 auto' }}>
          Calculate your exact project scope and budget with zero hidden fees. Fixed-price sprints delivered in 2–4 weeks.
        </p>
      </div>

      <ProjectEstimator onNavigate={onNavigate} />

      <div style={{ marginTop: '80px' }}>
        <FAQ includeSchema={true} />
      </div>
    </div>
  )
}
