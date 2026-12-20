import { useState, useEffect } from 'react'
import { ArrowRight, Rocket, ShieldCheck, MapPin, Star } from 'lucide-react'
import { subscribeToRatings } from '../services/ratingsService'
import { jumpToSection } from '../utils/scrollToAnchor'
import { PRICING_POLICY } from '../data/siteCatalog'
import HeroCanvas from './HeroCanvas'
import './Hero.css'

export default function Hero({ onNavigate }) {
  const [ratingStats, setRatingStats] = useState({ averageRating: null, totalCount: 0 })

  useEffect(() => {
    const unsubscribe = subscribeToRatings((metrics) => {
      if (metrics) {
        setRatingStats({
          averageRating: metrics.totalCount > 0 ? metrics.averageRating : null,
          totalCount: metrics.totalCount || 0
        })
      }
    })
    return () => unsubscribe()
  }, [])

  const handleRequestDiscoveryCall = (e) => {
    e.preventDefault()
    jumpToSection('contact')
  }

  return (
    <section id="home" className="hero-section" aria-labelledby="hero-heading">
      <HeroCanvas />
      <div className="hero-ambient-glow" aria-hidden="true" />

      <div className="hero-centered-container container">
        <div className="hero-status-pill">
          <span className="hero-status-dot" aria-hidden="true" />
          <span className="hero-status-text">Hyderabad Engineering Studio · Accepting New Sprints</span>
        </div>

        <div className="hero-eyebrow-label">
          SOFTWARE DEVELOPMENT • APPLIED AI • CLOUD DEVOPS
        </div>

        <div className="hero-title-container">
          <h1 id="hero-heading" className="hero-main-title">
            Custom <span className="hero-highlight">software, AI &amp; cloud</span> engineered to scale.
          </h1>
        </div>

        <p className="hero-description">
          SriVoraTech is a Hyderabad-based software engineering studio building production web applications, applied AI automation, and resilient cloud systems for startups and growing businesses.
        </p>

        <div className="hero-actions-row">
          <a
            href="#contact"
            className="btn-primary hero-btn-filled"
            onClick={handleRequestDiscoveryCall}
          >
            <span>Request a Discovery Call</span>
            <span className="btn-icon" aria-hidden="true">
              <ArrowRight size={16} />
            </span>
          </a>

          <a
            href="#work"
            className="hero-btn-outlined"
            onClick={(e) => {
              e.preventDefault()
              jumpToSection('work')
            }}
          >
            See Our Work
          </a>
        </div>

        <p className="hero-cta-note">
          {PRICING_POLICY.summaryShort} — submit an enquiry below and our team will contact you within 24 hours to arrange a call.{' '}
          {onNavigate && (
            <a
              href="/pricing"
              onClick={(e) => {
                e.preventDefault()
                onNavigate('/pricing')
              }}
              style={{ color: '#0051c3', fontWeight: 700, textDecoration: 'underline' }}
            >
              Open Budget Estimator
            </a>
          )}
        </p>

        <div className="hero-proof-row">
          <div className="hero-trust-pills-row">
            <div className="trust-item">
              <Rocket size={15} className="trust-icon" aria-hidden="true" />
              <span>2–4 Week MVP Sprints</span>
            </div>
            <span className="trust-dot" aria-hidden="true">•</span>
            <div className="trust-item">
              <ShieldCheck size={15} className="trust-icon" aria-hidden="true" />
              <span>100% IP &amp; Source Ownership</span>
            </div>
            <span className="trust-dot" aria-hidden="true">•</span>
            <div className="trust-item">
              <MapPin size={15} className="trust-icon" aria-hidden="true" />
              <span>Hyderabad · Remote Global</span>
            </div>
          </div>

          {ratingStats.totalCount > 0 && ratingStats.averageRating !== null && (
            <a
              href="/reviews"
              className="hero-rating-link"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  onNavigate('/reviews')
                }
              }}
            >
              <div className="hero-stars-row" aria-hidden="true">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />
                ))}
              </div>
              <span className="hero-proof-text">
                Rated {Number(ratingStats.averageRating).toFixed(1)}/5 ({ratingStats.totalCount} Verified Reviews)
              </span>
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
