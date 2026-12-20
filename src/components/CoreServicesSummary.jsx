import { Code2, Cpu, Cloud, ArrowRight, CheckCircle2 } from 'lucide-react'
import { CORE_HOME_SERVICES } from '../data/siteCatalog'
import './CoreServicesSummary.css'

const ICON_MAP = {
  'software-development': Code2,
  'ai-automation': Cpu,
  'cloud-devops': Cloud
}

export default function CoreServicesSummary({ onNavigate }) {
  return (
    <section className="core-services-section" id="services" aria-labelledby="core-services-heading">
      <div className="container">
        <div className="core-services-header">
          <span className="section-eyebrow">Core Engineering Services</span>
          <h2 id="core-services-heading" className="section-title">
            What SriVoraTech <span className="gradient-text">Builds &amp; Operates</span>
          </h2>
          <p className="section-subtitle">
            Three focused engineering practices backed by transparent fixed-price milestones and full source-code IP ownership.
          </p>
        </div>

        <div className="core-services-grid">
          {CORE_HOME_SERVICES.map((svc) => {
            const Icon = ICON_MAP[svc.id] || Code2
            const href = `/services/${svc.slug}`
            return (
              <article key={svc.id} className="core-service-card">
                <div className="core-service-top">
                  <div className="core-service-icon" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <span className="core-service-price">{svc.startingAt}</span>
                </div>

                <h3 className="core-service-title">{svc.title}</h3>
                <p className="core-service-summary">{svc.summary}</p>
                <div className="core-service-timeline">Typical delivery: {svc.timeline}</div>

                <ul className="core-service-list">
                  {svc.highlights.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} className="core-check" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="core-service-footer">
                  <a
                    href={href}
                    className="core-service-link"
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault()
                        onNavigate(href)
                      }
                    }}
                  >
                    <span>Explore {svc.title}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </article>
            )
          })}
        </div>

        <div className="core-services-cta-wrap">
          <a
            href="/services"
            className="core-services-all-btn"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault()
                onNavigate('/services')
              }
            }}
          >
            <span>Explore All 7 Engineering Services</span>
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
