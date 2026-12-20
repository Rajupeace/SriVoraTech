import { ArrowRight, Shield, Rocket, CheckCircle2 } from 'lucide-react'
import { jumpToSection } from '../utils/scrollToAnchor'
import { PRICING_POLICY } from '../data/siteCatalog'
import './PreFooterCTA.css'

export default function PreFooterCTA({ onNavigate }) {
  return (
    <section className="pre-footer-cta" id="cta-section" aria-labelledby="prefooter-heading">
      <div className="container">
        <div className="pre-footer-card">
          <div className="cta-orb orb-cta-1" aria-hidden="true" />
          <div className="cta-orb orb-cta-2" aria-hidden="true" />

          <div className="cta-content-inner">
            <div className="cta-status-pill">
              <span className="cta-status-dot" aria-hidden="true" />
              <span>Accepting New Project Enquiries</span>
            </div>

            <h2 id="prefooter-heading" className="pre-footer-title">
              Ready to Build Your <span className="gradient-text">Next Software Product?</span>
            </h2>

            <p className="pre-footer-subtitle">
              {PRICING_POLICY.summaryShort}. Submit the discovery form below and our architects will respond within 24 hours.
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
                <span>Request a Discovery Call</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>

              <a
                href="/pricing"
                className="btn-secondary-dark"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault()
                    onNavigate('/pricing')
                  }
                }}
              >
                Estimate Budget (INR)
              </a>
            </div>

            <div className="cta-trust-list">
              <span><Rocket size={14} aria-hidden="true" /> 2–4 Week MVP Sprints</span>
              <span><Shield size={14} aria-hidden="true" /> 100% IP Ownership</span>
              <span><CheckCircle2 size={14} aria-hidden="true" /> Fixed Milestones</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
