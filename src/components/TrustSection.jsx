import { useState, useEffect } from 'react'
import { ShieldCheck, Lock, FileCode2, Star, ArrowRight, Users } from 'lucide-react'
import { subscribeToRatings } from '../services/ratingsService'
import './TrustSection.css'

const VERIFIED_PILLARS = [
  {
    icon: Lock,
    title: 'Security-First Architecture',
    detail: 'Schema-validated APIs, salted scrypt authentication, CSRF/CORS isolation, and strict CSP & TLS headers.'
  },
  {
    icon: FileCode2,
    title: '100% IP & Source Ownership',
    detail: 'Every repository, cloud infrastructure template, and Figma file transfers directly to your organization.'
  },
  {
    icon: ShieldCheck,
    title: 'Predictable Milestones',
    detail: 'Weekly staging previews, documented delivery scopes, and zero surprise scope creep or inflated metrics.'
  }
]

export default function TrustSection({ onNavigate }) {
  const [reviews, setReviews] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [averageRating, setAverageRating] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = subscribeToRatings((metrics) => {
      if (metrics) {
        setReviews(Array.isArray(metrics.reviews) ? metrics.reviews.slice(0, 3) : [])
        setTotalCount(metrics.totalCount || 0)
        setAverageRating(metrics.totalCount > 0 ? metrics.averageRating : null)
      }
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  return (
    <section className="trust-section" id="trust" aria-labelledby="trust-section-heading">
      <div className="container">
        <div className="trust-header">
          <span className="section-eyebrow">Engineering Trust &amp; Proof</span>
          <h2 id="trust-section-heading" className="section-title">
            Security, Ownership &amp; <span className="gradient-text">Verified Delivery</span>
          </h2>
          <p className="section-subtitle">
            Built cleanly from HITEC City, Hyderabad with strict engineering standards and transparent client accountability.
          </p>
        </div>

        <div className="trust-pillars-grid">
          {VERIFIED_PILLARS.map((pillar) => {
            const Icon = pillar.icon
            return (
              <div key={pillar.title} className="trust-pillar-card">
                <div className="trust-pillar-icon" aria-hidden="true">
                  <Icon size={20} />
                </div>
                <h3 className="trust-pillar-title">{pillar.title}</h3>
                <p className="trust-pillar-desc">{pillar.detail}</p>
              </div>
            )
          })}
        </div>

        {/* Real Verified Reviews Only (No large empty placeholder when totalCount === 0) */}
        <div className="trust-reviews-bar">
          {loading ? (
            <p className="trust-reviews-loading" aria-live="polite">
              Checking verified client feedback...
            </p>
          ) : totalCount > 0 && reviews.length > 0 ? (
            <div className="trust-verified-block">
              <div className="trust-verified-summary">
                <span className="trust-rating-pill">
                  <Star size={14} fill="#f59e0b" color="#f59e0b" aria-hidden="true" />
                  <span>
                    {Number(averageRating).toFixed(1)}/5 from {totalCount} verified review{totalCount === 1 ? '' : 's'}
                  </span>
                </span>
                <a
                  href="/reviews"
                  className="trust-reviews-link"
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault()
                      onNavigate('/reviews')
                    }
                  }}
                >
                  View All Reviews <ArrowRight size={14} aria-hidden="true" />
                </a>
              </div>
              <div className="trust-testimonials-grid">
                {reviews.map((rev) => (
                  <blockquote key={rev.id} className="trust-quote-card">
                    <p className="trust-quote-text">&ldquo;{rev.comment}&rdquo;</p>
                    <footer className="trust-quote-author">
                      <strong>{rev.name}</strong>
                      {rev.company ? ` · ${rev.company}` : ''}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          ) : (
            <div className="trust-compact-cta">
              <div className="trust-compact-copy">
                <strong>Verified Client Feedback &amp; Leadership Transparency</strong>
                <span>
                  Meet our Hyderabad engineering founders or read and submit verified project reviews.
                </span>
              </div>
              <div className="trust-compact-actions">
                <a
                  href="/about"
                  className="trust-secondary-btn"
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault()
                      onNavigate('/about')
                    }
                  }}
                >
                  <Users size={15} aria-hidden="true" /> Meet Leadership
                </a>
                <a
                  href="/reviews"
                  className="trust-primary-btn"
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault()
                      onNavigate('/reviews')
                    }
                  }}
                >
                  <span>Client Reviews</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
