import { useState, useEffect } from 'react'
import { ArrowRight, Zap, Rocket, ShieldCheck, Star } from 'lucide-react'
import { subscribeToRatings } from '../services/ratingsService'
import { jumpToSection } from '../utils/scrollToAnchor'
import HeroCanvas from './HeroCanvas'
import './Hero.css'

export default function Hero() {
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
    <section id="home" className="hero-section">
      {/* Subtle, faint background canvas */}
      <HeroCanvas />

      {/* Subtle background glow */}
      <div className="hero-ambient-glow" />

      <div className="hero-centered-container container">
        {/* Availability Pill & Eyebrow (immediately visible above the fold) */}
        <div className="hero-status-pill">
          <span className="hero-status-dot" />
          <span className="hero-status-text">Available for New Project Engagements</span>
        </div>

        <div className="hero-eyebrow-label">
          NEXT-GEN SOFTWARE ENGINEERING &amp; APPLIED AI
        </div>

        {/* Hero Title: Sentence Case with Clean Blue Accent */}
        <div className="hero-title-container">
          <h1 className="hero-main-title">
            Architecting <span className="hero-highlight">intelligent systems</span> that scale globally.
          </h1>
        </div>

        {/* Clean subtitle */}
        <p className="hero-description">
          SriVoraTech empowers startups and business leaders with custom software engineering, scalable cloud architecture, intelligent AI automation, and mobile platforms built with clean code and high performance.
        </p>

        {/* CTA Buttons: Matching Heights, Primary Filled & Secondary Outlined */}
        <div className="hero-actions-row">
          <a
            href="#contact"
            className="btn-primary hero-btn-filled"
            onClick={handleRequestDiscoveryCall}
          >
            Request a Discovery Call
            <span className="btn-icon">
              <ArrowRight size={17} style={{ transform: 'rotate(-45deg)' }} />
            </span>
          </a>

          <a href="#our-works" className="hero-btn-outlined">
            Explore Signature Products
          </a>
        </div>

        <p className="hero-cta-note">
          Submit a quick enquiry and our engineering team will contact you to arrange a discovery call time.
        </p>

        {/* Static Proof Row (always preserved) */}
        <div className="hero-proof-row">
          <div className="hero-trust-pills-row">
            <div className="trust-item">
              <Rocket size={15} className="trust-icon" />
              <span>Iterative Agile Sprints</span>
            </div>
            <span className="trust-dot" aria-hidden="true">•</span>
            <div className="trust-item">
              <ShieldCheck size={15} className="trust-icon" />
              <span>100% IP &amp; Source Ownership</span>
            </div>
            <span className="trust-dot" aria-hidden="true">•</span>
            <div className="trust-item">
              <Zap size={15} className="trust-icon" />
              <span>High-Availability Cloud</span>
            </div>
          </div>

          {ratingStats.totalCount > 0 && ratingStats.averageRating !== null && (
            <a href="#website-rating" className="hero-rating-link" title="View Verified Client Ratings">
              <div className="hero-stars-row">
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
