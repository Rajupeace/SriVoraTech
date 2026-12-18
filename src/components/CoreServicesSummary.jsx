import { Code2, Bot, CloudCog, ArrowRight } from 'lucide-react'
import { jumpToSection } from '../utils/scrollToAnchor'
import './CoreServicesSummary.css'

const CORE_PILLARS = [
  {
    id: 'software-development',
    slug: '/services/custom-software',
    badge: 'Core Service 01',
    title: 'Software Development',
    summary:
      'Custom web applications, mobile apps, and internal business platforms built with clean TypeScript, React, Next.js, and Node.js.',
    deliverable: 'Full source-code handover & API docs',
    icon: Code2,
    accent: '#0067f4'
  },
  {
    id: 'ai-automation',
    slug: '/services/ai-development',
    badge: 'Core Service 02',
    title: 'AI & Automation',
    summary:
      'Document processing pipelines, RAG knowledge assistants, and CRM workflow automation connected securely to your business tools.',
    deliverable: 'Guardrailed LLM & workflow integration',
    icon: Bot,
    accent: '#6366f1'
  },
  {
    id: 'cloud-devops',
    slug: '/services/cloud-services',
    badge: 'Core Service 03',
    title: 'Cloud & DevOps',
    summary:
      'Resilient AWS, Azure, GCP, and Vercel architectures with CI/CD pipelines, containerized workloads, and security hardening.',
    deliverable: 'Automated CI/CD & HTTPS edge setup',
    icon: CloudCog,
    accent: '#059669'
  }
]

export default function CoreServicesSummary({ onNavigate }) {
  return (
    <section className="core-services-summary" id="core-capabilities" aria-label="Core Services Overview">
      <div className="container">
        <div className="core-services-header">
          <h2 className="core-services-title">What SriVoraTech Builds</h2>
          <p className="core-services-subtitle">
            Three focused engineering practices taking products from architecture to production release.
          </p>
        </div>

        <div className="core-services-grid">
          {CORE_PILLARS.map((pillar) => {
            const Icon = pillar.icon
            return (
              <article
                key={pillar.id}
                className="core-service-card"
                style={{ '--pillar-accent': pillar.accent }}
              >
                <div className="core-service-top">
                  <div className="core-service-icon">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <span className="core-service-badge">{pillar.badge}</span>
                </div>

                <h3 className="core-service-name">{pillar.title}</h3>
                <p className="core-service-desc">{pillar.summary}</p>

                <div className="core-service-footer">
                  <span className="core-service-deliverable">{pillar.deliverable}</span>
                  <div className="core-service-links">
                    <button
                      type="button"
                      className="core-service-cta"
                      onClick={() => onNavigate?.(pillar.slug)}
                    >
                      Explore Scope <ArrowRight size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="core-service-link"
                      onClick={() => jumpToSection('services')}
                    >
                      All Capabilities
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
