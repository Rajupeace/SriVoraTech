import { useScrollAnimation } from '../hooks/useScrollAnimation'
import { ArrowRight, Shield, Rocket, CheckCircle2 } from 'lucide-react'
import { jumpToSection } from '../utils/scrollToAnchor'
import './PreFooterCTA.css'

const marqueeItems = [
  'React 19',
  'Next.js 15',
  'TypeScript',
  'Tailwind CSS',
  'Node.js',
  'FastAPI',
  'Python AI',
  'PostgreSQL',
  'Redis Cache',
  'AWS Cloud',
  'Docker CI/CD',
  'GraphQL',
]

export default function PreFooterCTA() {
  const [ref, isVisible] = useScrollAnimation()

  return (
    <section className="pre-footer-cta" id="cta-section">
      <div className="container">
        <div ref={ref} className={`pre-footer-card animate-on-scroll ${isVisible ? 'visible' : ''}`}>
          <div className="cta-orb orb-cta-1" />
          <div className="cta-orb orb-cta-2" />

          <div className="cta-content-inner">
            <div className="cta-status-pill">
              <span className="cta-status-dot" aria-hidden="true" />
              <span>Accepting New Project Enquiries</span>
            </div>

            <h2 className="pre-footer-title">
              Let's Turn Your Vision into a <span className="gradient-text">High-Performance Product</span>
            </h2>

            <p className="pre-footer-subtitle">
              Submit your project requirements via our enquiry form to request a discovery call—our core architects will contact you within 24 hours to arrange a time.
            </p>

            <div className="cta-actions-row">
              <a
                href="#contact"
                className="btn-accent cta-main-btn"
                onClick={(e) => {
                  e.preventDefault()
                  jumpToSection('contact')
                }}
              >
                Request a Discovery Call
                <ArrowRight size={16} aria-hidden="true" />
              </a>

              <a href="#estimator" className="btn-secondary-dark">
                Estimate Project in 60s
              </a>
            </div>

            <div className="cta-trust-list">
              <span><Rocket size={14} /> Iterative Agile Sprints</span>
              <span><Shield size={14} /> 100% IP Code Ownership</span>
              <span><CheckCircle2 size={14} /> Transparent Milestones</span>
            </div>
          </div>
        </div>
      </div>

      {/* Marquee Ticker */}
      <div className="marquee-wrapper">
        <div className="marquee-track">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={idx} className="marquee-item">
              <span className="marquee-dot" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
