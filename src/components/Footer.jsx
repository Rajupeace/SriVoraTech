import { useState, useEffect } from 'react'
import { useScrollAnimation } from '../hooks/useScrollAnimation'
import { Mail, Phone, MapPin, Shield, FileText, Linkedin, CheckCircle2, AlertCircle, Send } from 'lucide-react'
import { COMPANY_CONFIG } from '../config/company'
import { jumpToSection } from '../utils/scrollToAnchor'
import './Footer.css'

const footerLinks = [
  { name: 'Services', href: '/services', isRoute: true },
  { name: 'Work & Case Studies', href: '/work', isRoute: true },
  { name: 'Pricing & Estimator', href: '/pricing', isRoute: true },
  { name: 'Delivery Process', href: '/#process', isRoute: false },
  { name: 'About SriVoraTech', href: '/about', isRoute: true },
  { name: 'Founder Profile', href: '/founder', isRoute: true },
  { name: 'Client Reviews', href: '/reviews', isRoute: true },
  { name: 'Client Portal', href: '/client-portal', isRoute: true },
  { name: 'Technical Blog', href: '/blog', isRoute: true },
  { name: 'Careers', href: '/careers', isRoute: true },
  { name: 'Cloud & DevOps', href: '/services/cloud-services', isRoute: true },
  { name: 'Contact Us', href: '/contact', isRoute: true },
]

export default function Footer({ onNavigate, onOpenIntro }) {
  const [ref, isVisible] = useScrollAnimation()
  const [activeLegal, setActiveLegal] = useState(null)

  // Live API Health Status Pill
  const [systemStatus, setSystemStatus] = useState('checking') // 'checking' | 'operational' | 'degraded'
  const statusPageUrl = (import.meta.env.VITE_STATUS_PAGE_URL || '').trim()

  // Newsletter subscription state
  const [digestEmail, setDigestEmail] = useState('')
  const [digestSubmitting, setDigestSubmitting] = useState(false)
  const [digestMessage, setDigestMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    let active = true
    const checkHealth = async () => {
      try {
        const res = await fetch('/api/health', { cache: 'no-store' })
        const data = await res.json().catch(() => null)
        if (!active) return
        if (res.ok && data?.status === 'ok') {
          setSystemStatus('operational')
        } else {
          setSystemStatus('degraded')
        }
      } catch {
        if (active) setSystemStatus('degraded')
      }
    }

    checkHealth()
    const timer = setInterval(checkHealth, 60000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  const handleLinkClick = (e, link) => {
    if (link.isRoute) {
      e.preventDefault()
      if (onNavigate) {
        onNavigate(link.href)
      } else {
        window.location.href = link.href
      }
    } else if (window.location.pathname !== '/' && window.location.pathname !== '') {
      e.preventDefault()
      const targetUrl = link.href.startsWith('/#') ? link.href : `/${link.href.replace(/^\/?/, '')}`
      if (onNavigate) {
        onNavigate(targetUrl)
      } else {
        window.location.href = targetUrl
      }
    } else {
      e.preventDefault()
      jumpToSection(link.href.replace(/^\/?#/, ''))
    }
  }

  const toggleLegal = (section) => {
    setActiveLegal(activeLegal === section ? null : section)
  }

  const handleDigestSubmit = async (e) => {
    e.preventDefault()
    const clean = digestEmail.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
      setDigestMessage({ type: 'error', text: 'Please enter a valid email address.' })
      return
    }
    setDigestSubmitting(true)
    setDigestMessage({ type: '', text: '' })
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.success) {
        setDigestMessage({ type: 'error', text: data?.message || 'Unable to subscribe right now.' })
      } else {
        setDigestEmail('')
        setDigestMessage({ type: 'success', text: data.message || 'Subscribed to engineering updates.' })
      }
    } catch {
      setDigestMessage({ type: 'error', text: 'Network error. Please try again later.' })
    } finally {
      setDigestSubmitting(false)
    }
  }

  const isDegraded = systemStatus === 'degraded'
  const statusLabel = isDegraded ? 'Degraded Performance' : 'All Systems Operational'

  return (
    <footer ref={ref} className={`footer animate-on-scroll ${isVisible ? 'visible' : ''}`}>
      <div className="footer-bg-logo">
        <span className="footer-bg-text">SriVoraTech</span>
      </div>

      <div className="footer-top container">
        {/* Column 1: Brand & Contact */}
        <div className="footer-col footer-brand">
          <div className="footer-logo">
            <span className="logo-text">Sri<span className="gradient-text">Vora</span>Tech</span>
          </div>
          <p className="footer-tagline">
            Next-Gen Software Engineering, Applied AI &amp; Cloud Platform Solutions.
          </p>

          <div className="footer-contact-info">
            <a href={`mailto:${COMPANY_CONFIG.email.support}`} className="footer-contact-link">
              <Mail size={15} />
              <span>{COMPANY_CONFIG.email.support}</span>
            </a>
            <a href={`tel:${COMPANY_CONFIG.phone.international}`} className="footer-contact-link">
              <Phone size={15} />
              <span>{COMPANY_CONFIG.phone.display}</span>
            </a>
            <div className="footer-contact-item">
              <MapPin size={15} aria-hidden="true" />
              <span>{COMPANY_CONFIG.location.addressDisplay}</span>
            </div>
            <div className="footer-contact-item" style={{ fontSize: '12.5px', color: '#94a3b8' }}>
              <span>Hours: {COMPANY_CONFIG.location.openingHoursDisplay}</span>
            </div>
          </div>
        </div>

        {/* Column 2: Navigation Links */}
        <div className="footer-col footer-links-col">
          <h4 className="footer-heading">Quick Navigation</h4>
          <div className="footer-nav-grid">
            <div className="footer-nav-col">
              {footerLinks.slice(0, 6).map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link)}
                  className="footer-nav-link"
                >
                  {link.name}
                </a>
              ))}
            </div>
            <div className="footer-nav-col">
              {footerLinks.slice(6).map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link)}
                  className="footer-nav-link"
                >
                  {link.name}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Column 3: Engineering Digest Newsletter */}
        <div className="footer-col footer-newsletter">
          <h4 className="footer-heading">Engineering Digest</h4>
          <p className="footer-newsletter-desc">
            Subscribe for quarterly architecture notes on distributed systems, Cloud &amp; DevOps, and applied AI workflows.
          </p>

          <form onSubmit={handleDigestSubmit} className="footer-digest-form" noValidate>
            <label htmlFor="footer-digest-email" className="sr-only">
              Email address for Engineering Digest
            </label>
            <input
              id="footer-digest-email"
              type="email"
              required
              value={digestEmail}
              onChange={(e) => setDigestEmail(e.target.value)}
              placeholder="you@company.com"
              className="footer-digest-input"
            />
            <button
              type="submit"
              disabled={digestSubmitting}
              className="footer-digest-btn"
              aria-label="Subscribe to Engineering Digest"
            >
              <Send size={14} aria-hidden="true" />
              <span>{digestSubmitting ? 'Saving...' : 'Subscribe'}</span>
            </button>
          </form>

          <div aria-live="polite">
            {digestMessage.text && (
              <div className={`footer-digest-status ${digestMessage.type}`} role="status">
                {digestMessage.type === 'success' ? <CheckCircle2 size={14} aria-hidden="true" /> : <AlertCircle size={14} aria-hidden="true" />}
                <span>{digestMessage.text}</span>
              </div>
            )}
          </div>

          <div style={{ marginTop: '14px' }}>
            <a
              href={COMPANY_CONFIG.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary-light"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '13px', minHeight: '38px' }}
            >
              <Linkedin size={15} /> Follow Us on LinkedIn
            </a>
          </div>
        </div>
      </div>

      {/* ── Legal Sections ── */}
      <div className="footer-legal-sections container">
        <div className={`legal-accordion ${activeLegal === 'security' ? 'open' : ''}`}>
          <button
            id="footer-security-btn"
            type="button"
            className="legal-accordion-btn"
            aria-expanded={activeLegal === 'security'}
            aria-controls="footer-security-panel"
            onClick={() => toggleLegal('security')}
          >
            <span className="legal-icon-label">
              <Shield size={16} aria-hidden="true" /> Engineering Security Standards
            </span>
            <span className="legal-toggle" aria-hidden="true">{activeLegal === 'security' ? '−' : '+'}</span>
          </button>
          <div
            id="footer-security-panel"
            role="region"
            aria-labelledby="footer-security-btn"
            hidden={activeLegal !== 'security'}
            className="legal-content"
          >
            <p>At SriVoraTech, security is integrated into every stage of our software development lifecycle.</p>
            <ul className="legal-list">
              <li>OWASP Security Guidelines &amp; Strict Schema Validation</li>
              <li>Role-Based Access Control (RBAC) with HttpOnly Session Cookies &amp; CSRF Protection</li>
              <li>Data Protection in Transit via TLS / HTTPS &amp; HSTS Preload</li>
              <li>Isolated Secrets Management &amp; Server-Side S3/R2 Resume Storage</li>
            </ul>
          </div>
        </div>

        <div className={`legal-accordion ${activeLegal === 'ip' ? 'open' : ''}`}>
          <button
            id="footer-ip-btn"
            type="button"
            className="legal-accordion-btn"
            aria-expanded={activeLegal === 'ip'}
            aria-controls="footer-ip-panel"
            onClick={() => toggleLegal('ip')}
          >
            <span className="legal-icon-label">
              <FileText size={16} aria-hidden="true" /> Intellectual Property &amp; Code Ownership
            </span>
            <span className="legal-toggle" aria-hidden="true">{activeLegal === 'ip' ? '−' : '+'}</span>
          </button>
          <div
            id="footer-ip-panel"
            role="region"
            aria-labelledby="footer-ip-btn"
            hidden={activeLegal !== 'ip'}
            className="legal-content"
          >
            <p>Upon final sprint completion and invoice settlement, 100% of all custom source code, documentation, schemas, and cloud deployment credentials are unconditionally transferred to your organization.</p>
          </div>
        </div>
      </div>

      {/* ── Footer Bottom Row ── */}
      <div className="footer-bottom container">
        <div className="footer-copyright-wrap">
          <div className="footer-copyright">
            © {COMPANY_CONFIG.copyrightYear} {COMPANY_CONFIG.legalName}. All rights reserved.
          </div>

          {statusPageUrl ? (
            <a
              href={statusPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`footer-status-pill ${isDegraded ? 'degraded' : 'operational'}`}
              aria-label={`System status: ${statusLabel}`}
            >
              <span className="status-pill-dot" aria-hidden="true" />
              <span>{statusLabel}</span>
            </a>
          ) : (
            <span
              className={`footer-status-pill ${isDegraded ? 'degraded' : 'operational'}`}
              aria-label={`System status: ${statusLabel}`}
            >
              <span className="status-pill-dot" aria-hidden="true" />
              <span>{statusLabel}</span>
            </span>
          )}
        </div>

        <div className="footer-bottom-links">
          {onOpenIntro && (
            <>
              <button type="button" className="footer-legal-link" onClick={onOpenIntro}>
                Platform Intro
              </button>
              <span className="footer-dot">•</span>
            </>
          )}
          <a href="/privacy" onClick={(e) => handleLinkClick(e, { href: '/privacy', isRoute: true })}>Privacy Policy</a>
          <span className="footer-dot">•</span>
          <a href="/terms" onClick={(e) => handleLinkClick(e, { href: '/terms', isRoute: true })}>Terms of Service</a>
          <span className="footer-dot">•</span>
          <a href="/data-deletion" onClick={(e) => handleLinkClick(e, { href: '/data-deletion', isRoute: true })}>Data Deletion</a>
          <span className="footer-dot">•</span>
          <a href="/sitemap" onClick={(e) => handleLinkClick(e, { href: '/sitemap', isRoute: true })}>Sitemap</a>
        </div>
      </div>
    </footer>
  )
}
