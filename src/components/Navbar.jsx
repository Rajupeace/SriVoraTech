import { useState, useEffect, useRef } from 'react'
import { Menu, X, ArrowRight, Zap } from 'lucide-react'
import { jumpToSection } from '../utils/scrollToAnchor'
import { useDialogA11y } from '../hooks/useDialogA11y'
import './Navbar.css'

const PRIMARY_NAV_ITEMS = [
  { label: 'Services', href: '/services', isRoute: true, matchPrefixes: ['/services'] },
  { label: 'Work', href: '/work', isRoute: true, matchPrefixes: ['/work', '/case-studies'] },
  { label: 'Process', href: '/#process', isRoute: false, sectionId: 'process' },
  { label: 'About', href: '/about', isRoute: true, matchPrefixes: ['/about', '/founder'] },
  { label: 'Blog', href: '/blog', isRoute: true, matchPrefixes: ['/blog'] },
  { label: 'Careers', href: '/careers', isRoute: true, matchPrefixes: ['/careers'] }
]

const SECONDARY_MOBILE_ITEMS = [
  { label: 'Pricing & Estimator', href: '/pricing', isRoute: true },
  { label: 'Client Reviews', href: '/reviews', isRoute: true },
  { label: 'Client Portal', href: '/client-portal', isRoute: true }
]

export default function Navbar({ onNavigate, activePath = '/' }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const closeDrawerRef = useRef(null)

  const currentPath = typeof window !== 'undefined' ? (activePath || window.location.pathname) : '/'
  const isHome = currentPath === '/' || currentPath === ''

  const { dialogRef: drawerRef } = useDialogA11y({
    isOpen: mobileOpen,
    onClose: () => setMobileOpen(false),
    initialFocusRef: closeDrawerRef,
    lockScroll: true
  })

  const isNavItemActive = (item) => {
    if (!item.isRoute) {
      return isHome && activeSection === item.sectionId
    }
    if (item.matchPrefixes) {
      return item.matchPrefixes.some((p) => currentPath === p || currentPath.startsWith(`${p}/`))
    }
    return currentPath === item.href
  }

  const handleLinkClick = (e, item) => {
    if (e) e.preventDefault()
    setMobileOpen(false)
    if (item.isRoute) {
      onNavigate?.(item.href)
      return
    }
    if (!isHome) {
      onNavigate?.(item.href)
      return
    }
    const targetId = item.href.replace(/^\/?#/, '')
    jumpToSection(targetId)
    setActiveSection(targetId)
  }

  const handleDiscoveryCall = (e) => {
    if (e) e.preventDefault()
    setMobileOpen(false)
    if (isHome) {
      jumpToSection('contact')
      setActiveSection('contact')
    } else {
      onNavigate?.('/contact')
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16)
      if (!isHome) {
        setActiveSection('')
        return
      }
      const processEl = document.getElementById('process')
      const contactEl = document.getElementById('contact')
      const scrollPos = window.scrollY + 140
      if (contactEl && scrollPos >= contactEl.offsetTop) {
        setActiveSection('contact')
      } else if (processEl && scrollPos >= processEl.offsetTop && scrollPos < processEl.offsetTop + processEl.offsetHeight) {
        setActiveSection('process')
      } else {
        setActiveSection('')
      }
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isHome])

  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="header-container">
        <a
          className="header-logo"
          href="/"
          onClick={(e) => {
            e.preventDefault()
            setMobileOpen(false)
            onNavigate?.('/')
          }}
          aria-label="SriVoraTech Home"
        >
          <span className="logo-badge" aria-hidden="true">
            <Zap size={16} className="logo-icon" />
          </span>
          <span className="logo-text">
            SriVora<span className="logo-accent">Tech</span>
          </span>
        </a>

        <nav className="header-nav" aria-label="Main Navigation">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item)
            return (
              <a
                key={item.label}
                className={`header-nav-link ${active ? 'active' : ''}`}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, item)}
              >
                <span>{item.label}</span>
                {active && <span className="nav-active-dot" aria-hidden="true" />}
              </a>
            )
          })}
        </nav>

        <div className="header-actions">
          <a
            href={isHome ? '#contact' : '/contact'}
            className="btn-primary header-cta-btn"
            onClick={handleDiscoveryCall}
          >
            <span>Request a Discovery Call</span>
            <span className="btn-icon" aria-hidden="true">
              <ArrowRight size={16} />
            </span>
          </a>

          <button
            type="button"
            className="header-hamburger"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-dialog"
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="false"
        >
          <div
            ref={drawerRef}
            id="mobile-nav-dialog"
            className="header-mobile-drawer animate-pop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-nav-heading"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-drawer-top">
              <span id="mobile-nav-heading" className="mobile-drawer-title">
                Navigation
              </span>
              <button
                ref={closeDrawerRef}
                type="button"
                className="mobile-drawer-close"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile Navigation" className="mobile-drawer-list">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const active = isNavItemActive(item)
                return (
                  <a
                    key={item.label}
                    className={`mobile-drawer-link ${active ? 'active' : ''}`}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={(e) => handleLinkClick(e, item)}
                  >
                    {item.label}
                  </a>
                )
              })}

              <div className="mobile-section-heading">Explore More</div>

              {SECONDARY_MOBILE_ITEMS.map((item) => {
                const active = currentPath === item.href
                return (
                  <a
                    key={item.href}
                    className={`mobile-drawer-link mobile-sub-link ${active ? 'active' : ''}`}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={(e) => handleLinkClick(e, item)}
                  >
                    {item.label}
                  </a>
                )
              })}
            </nav>

            <a
              href={isHome ? '#contact' : '/contact'}
              className="btn-primary mobile-cta-btn"
              onClick={handleDiscoveryCall}
            >
              <span>Request a Discovery Call</span>
              <span className="btn-icon" aria-hidden="true">
                <ArrowRight size={16} />
              </span>
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
