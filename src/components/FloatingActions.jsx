import { useState, useEffect, useRef } from 'react'
import { ArrowUp, Calculator, MessageSquare, Mail, PhoneCall, X, Sparkles } from 'lucide-react'
import { COMPANY } from '../config/company'
import { jumpToSection } from '../utils/scrollToAnchor'
import './FloatingActions.css'

export default function FloatingActions({ isOpen: controlledIsOpen, onToggle, onNavigate }) {
  const [showTopBtn, setShowTopBtn] = useState(false)
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = typeof controlledIsOpen === 'boolean'
  const isOpen = isControlled ? controlledIsOpen : internalOpen

  const triggerRef = useRef(null)
  const closeBtnRef = useRef(null)
  const wasOpenRef = useRef(false)

  const setOpen = (next) => {
    if (onToggle) onToggle(next)
    if (!isControlled) setInternalOpen(next)
  }

  useEffect(() => {
    const handleScroll = () => {
      setShowTopBtn(window.scrollY > 300)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => closeBtnRef.current?.focus())
    } else if (wasOpenRef.current) {
      triggerRef.current?.focus()
    }
    wasOpenRef.current = isOpen
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const scrollToTop = () => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  const goToSection = (id) => {
    setOpen(false)
    if (window.location.pathname !== '/' && window.location.pathname !== '') {
      if (onNavigate) onNavigate(`/#${id}`)
      return
    }
    jumpToSection(id)
  }

  return (
    <div className="floating-actions-container">
      {/* Expanded Quick Drawer */}
      {isOpen && (
        <div
          className="floating-drawer panel-pop-up"
          role="dialog"
          aria-label="Quick Quote and Connect"
        >
          <div className="drawer-header">
            <span>Quick Connect</span>
            <button
              ref={closeBtnRef}
              type="button"
              className="drawer-close"
              onClick={() => setOpen(false)}
              aria-label="Close Quick Quote panel"
            >
              <X size={16} />
            </button>
          </div>

          <div className="drawer-actions">
            <button type="button" className="drawer-btn" onClick={() => goToSection('estimator')}>
              <div className="drawer-icon-box bg-blue">
                <Calculator size={18} />
              </div>
              <div className="drawer-btn-text">
                <strong>Project Estimator</strong>
                <span>Calculate budget &amp; scope in 60s</span>
              </div>
            </button>

            <button type="button" className="drawer-btn" onClick={() => goToSection('contact')}>
              <div className="drawer-icon-box bg-purple">
                <PhoneCall size={18} />
              </div>
              <div className="drawer-btn-text">
                <strong>Request a Discovery Call</strong>
                <span>Submit enquiry; we’ll contact you to arrange a time</span>
              </div>
            </button>

            <a
              href={`https://wa.me/${COMPANY.phoneRaw}?text=Hi%20SriVoraTech,%20I'd%20like%20to%20discuss%20a%20project!`}
              className="drawer-btn"
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="drawer-icon-box bg-emerald">
                <MessageSquare size={18} />
              </div>
              <div className="drawer-btn-text">
                <strong>WhatsApp Us</strong>
                <span>{COMPANY.phone}</span>
              </div>
            </a>

            <a
              href={`mailto:${COMPANY.contactEmail}?subject=Project%20Inquiry%20from%20Website`}
              className="drawer-btn"
            >
              <div className="drawer-icon-box bg-purple">
                <Mail size={18} />
              </div>
              <div className="drawer-btn-text">
                <strong>Email Us Directly</strong>
                <span>{COMPANY.contactEmail}</span>
              </div>
            </a>

            <div className="drawer-social-bar">
              <span>Follow Us:</span>
              <a href={COMPANY.socials.facebook} target="_blank" rel="noopener noreferrer" title="Facebook">FB</a>
              <a href={COMPANY.socials.twitter} target="_blank" rel="noopener noreferrer" title="X (Twitter)">X</a>
              <a href={COMPANY.socials.instagram} target="_blank" rel="noopener noreferrer" title="Instagram">IG</a>
              <a href={`https://wa.me/${COMPANY.phoneRaw}`} target="_blank" rel="noopener noreferrer" title="WhatsApp">WA</a>
            </div>
          </div>
        </div>
      )}

      {/* Main Action Trigger Pill */}
      <div className="floating-trigger-group">
        {showTopBtn && (
          <button
            type="button"
            className="fab-btn top-btn"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            title="Back to Top"
          >
            <ArrowUp size={16} />
          </button>
        )}

        <button
          ref={triggerRef}
          type="button"
          className={`fab-btn main-trigger ${isOpen ? 'active' : ''}`}
          onClick={() => setOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close Quick Quote panel' : 'Open Quick Quote panel'}
          title="Quick Quote & Actions"
        >
          {isOpen ? <X size={17} /> : <Sparkles size={17} />}
          <span className="fab-label-full">Quick Quote</span>
          <span className="fab-label-compact">Quote</span>
        </button>
      </div>
    </div>
  )
}
