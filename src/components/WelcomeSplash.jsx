import { useState, useEffect, useRef } from 'react'
import { Sparkles, ArrowRight, Zap, Shield, ShieldCheck, Star, X } from 'lucide-react'
import { subscribeToRatings } from '../services/ratingsService'
import './WelcomeSplash.css'

export default function WelcomeSplash({ onComplete }) {
  const [isDismissing, setIsDismissing] = useState(false)
  const [ratingStats, setRatingStats] = useState({ averageRating: null, totalCount: 0 })
  const closeBtnRef = useRef(null)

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

  useEffect(() => {
    closeBtnRef.current?.focus()
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') triggerDismiss()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const triggerDismiss = () => {
    if (isDismissing) return
    setIsDismissing(true)
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    setTimeout(() => {
      if (onComplete) onComplete()
    }, reduced ? 0 : 250)
  }

  const hasVerifiedTopRating =
    ratingStats.totalCount > 0 &&
    ratingStats.averageRating !== null &&
    Number(ratingStats.averageRating) >= 4.5

  return (
    <div
      className={`welcome-splash-overlay ${isDismissing ? 'splash-fade-out' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-intro-title"
      onClick={triggerDismiss}
    >
      {/* Soft Light Ambient Glow Orbs */}
      <div className="splash-light-orb light-orb-1" />
      <div className="splash-light-orb light-orb-2" />
      <div className="splash-light-orb light-orb-3" />
      <div className="splash-light-grid" />

      <div className="splash-card-light animate-splash-card" onClick={(e) => e.stopPropagation()}>
        {/* Close Intro Button */}
        <button
          ref={closeBtnRef}
          type="button"
          className="splash-skip-corner-btn"
          onClick={triggerDismiss}
          aria-label="Close platform introduction"
        >
          <span>Close</span>
          <X size={14} />
        </button>

        {/* Top Welcome Badge */}
        <div className="splash-light-badge animate-splash-top">
          <Sparkles size={14} className="sparkle-gold" />
          <span>Platform Introduction &bull; SriVoraTech.in</span>
        </div>

        {/* Crisp Brand Title */}
        <div className="splash-brand-heading animate-splash-title">
          <h2 id="welcome-intro-title" className="brand-title-text">
            SriVora<span className="brand-accent-blue">Tech</span><span className="brand-domain-sub">.in</span>
          </h2>
        </div>

        <p className="splash-light-subheading animate-splash-sub">
          Engineering Enterprise AI Solutions, Scalable Cloud Systems &amp; Digital Innovation
        </p>

        {/* Feature Pills (never claim unverified 5.0 star rating) */}
        <div className="splash-pills-row animate-splash-features">
          <span className="light-feature-pill"><Zap size={13} className="pill-blue-icon" /> High Performance</span>
          <span className="light-feature-pill"><Shield size={13} className="pill-green-icon" /> Enterprise Security</span>
          {hasVerifiedTopRating ? (
            <span className="light-feature-pill">
              <Star size={13} className="pill-gold-icon" fill="#f59e0b" color="#f59e0b" />
              {Number(ratingStats.averageRating).toFixed(1)}/5 ({ratingStats.totalCount} Verified Reviews)
            </span>
          ) : (
            <span className="light-feature-pill"><ShieldCheck size={13} className="pill-blue-icon" /> 100% IP Ownership</span>
          )}
        </div>

        {/* Action Button */}
        <div className="splash-footer-light animate-splash-footer">
          <div className="splash-bottom-bar splash-bottom-bar--centered">
            <button type="button" className="splash-explore-btn-light" onClick={triggerDismiss}>
              Continue to Platform <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
