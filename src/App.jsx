import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import CoreServicesSummary from './components/CoreServicesSummary'
import QuoteBlock from './components/QuoteBlock'
import Challenges from './components/Challenges'
import WhyChoose from './components/WhyChoose'
import Leadership from './components/Leadership'
import OnboardingSteps from './components/OnboardingSteps'
import Services from './components/Services'
import TechStack from './components/TechStack'
import TrustTicker from './components/TrustTicker'
import Achievements from './components/Achievements'
import FAQ from './components/FAQ'
import Contact from './components/Contact'
import PreFooterCTA from './components/PreFooterCTA'
import Footer from './components/Footer'
import FloatingActions from './components/FloatingActions'
import WelcomeSplash from './components/WelcomeSplash'
import SEO from './components/SEO'
import Analytics from './components/Analytics'
import { jumpToSection } from './utils/scrollToAnchor'

// Lazy-loaded below-the-fold widgets & sections for faster initial FCP/LCP
const WorkShowcase = lazy(() => import('./components/WorkShowcase'))
const ProjectCards = lazy(() => import('./components/ProjectCards'))
const ProjectEstimator = lazy(() => import('./components/ProjectEstimator'))
const WebsiteRating = lazy(() => import('./components/WebsiteRating'))
const AIChatWidget = lazy(() => import('./components/AIChatWidget'))

// Lazy-loaded routes for code-splitting and performance
const CareersPage = lazy(() => import('./components/CareersPage'))
const SEODashboard = lazy(() => import('./components/SEODashboard'))
const AboutPage = lazy(() => import('./components/AboutPage'))
const ServiceDetailPage = lazy(() => import('./components/ServiceDetailPage'))
const BlogHub = lazy(() => import('./components/BlogHub'))
const BlogPost = lazy(() => import('./components/BlogPost'))
const CaseStudiesPage = lazy(() => import('./components/CaseStudiesPage'))
const PricingPage = lazy(() => import('./components/PricingPage'))
const HTMLSitemap = lazy(() => import('./components/HTMLSitemap'))
const FounderPage = lazy(() => import('./components/FounderPage'))
const PrivacyPolicyPage = lazy(() => import('./components/PrivacyPolicyPage'))
const TermsPage = lazy(() => import('./components/TermsPage'))
const DataDeletionPage = lazy(() => import('./components/DataDeletionPage'))
const ClientPortalPage = lazy(() => import('./components/ClientPortalPage'))
const NotFoundPage = lazy(() => import('./components/NotFoundPage'))

export default function App() {
  const glowRef = useRef(null)
  const dockRef = useRef(null)
  const [currentPath, setCurrentPath] = useState(window.location.pathname)
  const [currentHash, setCurrentHash] = useState(window.location.hash)
  // Homepage must be visible immediately on first visit; intro modal is strictly opt-in
  const [showSplash, setShowSplash] = useState(false)
  const [selectedPostSlug, setSelectedPostSlug] = useState(null)
  // Coordinate floating panels so Ask SriVoraAI and Quick Quote never overlap each other
  const [activeFloatingPanel, setActiveFloatingPanel] = useState(null) // null | 'ai' | 'quick'
  const [isDockYielded, setIsDockYielded] = useState(() => (typeof window !== 'undefined' ? window.scrollY <= 300 : true))

  const navigate = (path) => {
    if (path.startsWith('/#') || (path.startsWith('#') && currentPath !== '/')) {
      const hash = path.replace('/', '')
      const targetId = hash.replace('#', '')
      window.history.pushState({}, '', `/${hash}`)
      setCurrentPath('/')
      setCurrentHash(hash)
      setSelectedPostSlug(null)
      requestAnimationFrame(() => {
        jumpToSection(targetId, { updateHash: false })
      })
      setTimeout(() => {
        jumpToSection(targetId, { updateHash: false })
      }, 60)
      return
    }

    if (path.startsWith('#')) {
      const targetId = path.replace('#', '')
      jumpToSection(targetId)
      return
    }

    const target = path.startsWith('/') ? path : `/${path}`
    window.history.pushState({}, '', target)
    setCurrentPath(target)
    setCurrentHash('')
    setSelectedPostSlug(null)
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname)
      setCurrentHash(window.location.hash)
    }

    window.addEventListener('popstate', handlePopState)
    window.addEventListener('hashchange', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      window.removeEventListener('hashchange', handlePopState)
    }
  }, [])

  // Direct links to section routes (/services, /contact) or hash anchors (/#contact, /#services)
  useEffect(() => {
    if (currentPath === '/services') {
      requestAnimationFrame(() => jumpToSection('services', { updateHash: false, focusHeading: false }))
    } else if (currentPath === '/contact') {
      requestAnimationFrame(() => jumpToSection('contact', { updateHash: false, focusHeading: false }))
    } else if ((currentPath === '/' || currentPath === '') && currentHash && currentHash !== '#careers') {
      const targetId = currentHash.replace('#', '')
      requestAnimationFrame(() => jumpToSection(targetId, { updateHash: false, focusHeading: false }))
      const timer = setTimeout(() => {
        jumpToSection(targetId, { updateHash: false, focusHeading: false })
      }, 60)
      return () => clearTimeout(timer)
    }
  }, [currentPath, currentHash])

  useEffect(() => {
    const glow = glowRef.current
    let animFrame

    const handleMouseMove = (e) => {
      if (glow) {
        if (animFrame) cancelAnimationFrame(animFrame)
        animFrame = requestAnimationFrame(() => {
          glow.style.left = e.clientX + 'px'
          glow.style.top = e.clientY + 'px'
          glow.classList.add('active')
        })
      }

      const card = e.target.closest(
        '.challenge-card, .service-card, .why-card, .leader-card, .team-discipline-card, .work-card, .achievement-card, .onboarding-step, .faq-item, .project-card, .spotlight-card, .estimator-card, .rating-card'
      )
      if (card) {
        const rect = card.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        const centerX = rect.width / 2
        const centerY = rect.height / 2
        const tiltX = ((y - centerY) / centerY) * -4
        const tiltY = ((x - centerX) / centerX) * 4

        card.style.setProperty('--mouse-x', `${x}px`)
        card.style.setProperty('--mouse-y', `${y}px`)
        card.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`)
        card.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`)
      }
    }

    const handleMouseOut = (e) => {
      const card = e.target.closest(
        '.challenge-card, .service-card, .why-card, .leader-card, .team-discipline-card, .work-card, .achievement-card, .onboarding-step, .faq-item, .project-card, .spotlight-card, .estimator-card, .rating-card'
      )
      if (card && !card.contains(e.relatedTarget)) {
        card.style.setProperty('--tilt-x', '0deg')
        card.style.setProperty('--tilt-y', '0deg')
      }
    }

    const handleMouseLeave = () => {
      if (glow) glow.classList.remove('active')
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseout', handleMouseOut)
    document.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseout', handleMouseOut)
      document.removeEventListener('mouseleave', handleMouseLeave)
      if (animFrame) cancelAnimationFrame(animFrame)
    }
  }, [])

  // Keep focused controls and active form/CTA buttons clear of the floating dock
  useEffect(() => {
    if (activeFloatingPanel) {
      setIsDockYielded(false)
      return
    }

    const rectsOverlap = (a, b, pad = 6) =>
      a.left < b.right + pad &&
      a.right > b.left - pad &&
      a.top < b.bottom + pad &&
      a.bottom > b.top - pad

    const checkClearance = () => {
      // Delay showing floating dock until user scrolls past the hero fold
      if (window.scrollY <= 300) {
        setIsDockYielded(true)
        return
      }

      const dock = dockRef.current
      if (!dock) return
      const dockRect = dock.getBoundingClientRect()

      // 1. Check focused control outside dock
      const active = document.activeElement
      if (active && active !== document.body && !dock.contains(active)) {
        const activeRect = active.getBoundingClientRect()
        if ((activeRect.width > 0 || activeRect.height > 0) && rectsOverlap(activeRect, dockRect, 8)) {
          const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
          active.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
          requestAnimationFrame(() => {
            const updatedActive = active.getBoundingClientRect()
            const updatedDock = dock.getBoundingClientRect()
            setIsDockYielded(rectsOverlap(updatedActive, updatedDock, 6))
          })
          return
        }
      }

      // Keep floating dock consistently visible during general page scroll;
      // yield only if keyboard focus is inside a covered control.
      setIsDockYielded(false)
    }

    checkClearance()
    document.addEventListener('focusin', checkClearance)
    window.addEventListener('scroll', checkClearance, { passive: true })
    window.addEventListener('resize', checkClearance)
    return () => {
      document.removeEventListener('focusin', checkClearance)
      window.removeEventListener('scroll', checkClearance)
      window.removeEventListener('resize', checkClearance)
    }
  }, [activeFloatingPanel])

  // Render Sub-pages cleanly with explicit 404 fallback
  const renderContent = () => {
    if (currentPath === '/careers' || currentHash === '#careers') {
      return <CareersPage onBack={() => navigate('/')} />
    }

    if (currentPath === '/privacy') {
      return <PrivacyPolicyPage onBack={() => navigate('/')} onNavigate={navigate} />
    }

    if (currentPath === '/terms') {
      return <TermsPage onBack={() => navigate('/')} onNavigate={navigate} />
    }

    if (currentPath === '/data-deletion') {
      return <DataDeletionPage onBack={() => navigate('/')} onNavigate={navigate} />
    }

    if (currentPath === '/client-portal' || currentPath === '/tracker') {
      return <ClientPortalPage onBack={() => navigate('/')} onNavigate={navigate} />
    }

    if (currentPath === '/seo-dashboard') {
      return <SEODashboard onNavigate={navigate} />
    }

    if (currentPath === '/about') {
      return <AboutPage onBack={() => navigate('/')} onNavigate={navigate} />
    }

    if (currentPath === '/founder') {
      return <FounderPage onNavigate={navigate} />
    }

    if (currentPath === '/pricing') {
      return <PricingPage onBack={() => navigate('/')} onNavigate={navigate} />
    }

    if (currentPath === '/case-studies') {
      return <CaseStudiesPage onBack={() => navigate('/')} onNavigate={navigate} />
    }

    if (currentPath === '/sitemap') {
      return <HTMLSitemap onNavigate={navigate} />
    }

    if (currentPath.startsWith('/services/')) {
      const slug = currentPath.replace('/services/', '')
      return <ServiceDetailPage serviceSlug={slug} onNavigate={navigate} />
    }

    if (currentPath === '/blog' || currentPath.startsWith('/blog/')) {
      if (selectedPostSlug || currentPath.length > 6) {
        const slug = selectedPostSlug || currentPath.replace('/blog/', '')
        return <BlogPost postSlug={slug} onBack={() => navigate('/blog')} onNavigate={navigate} />
      }
      return <BlogHub onSelectPost={(slug) => navigate(`/blog/${slug}`)} onNavigate={navigate} />
    }

    // Homepage view (also targets /services and /contact section scrolls)
    if (currentPath === '/' || currentPath === '' || currentPath === '/services' || currentPath === '/contact') {
      return (
        <>
          <SEO pathname={currentPath} />
          <main>
            <Hero />
            <CoreServicesSummary onNavigate={navigate} />
            <Suspense fallback={<div style={{ minHeight: '280px' }} aria-hidden="true" />}>
              <WorkShowcase />
              <ProjectCards />
            </Suspense>
            <TrustTicker />
            <Services onNavigate={navigate} />
            <WhyChoose />
            <TechStack />
            <OnboardingSteps />
            <Suspense fallback={<div style={{ minHeight: '240px' }} aria-hidden="true" />}>
              <ProjectEstimator onNavigate={navigate} />
            </Suspense>
            <Challenges />
            <QuoteBlock />
            <Leadership />
            <Achievements />
            <Suspense fallback={<div style={{ minHeight: '200px' }} aria-hidden="true" />}>
              <WebsiteRating />
            </Suspense>
            <FAQ />
            <PreFooterCTA />
            <Contact />
          </main>
        </>
      )
    }

    // Explicit 404 Fallback for unknown routes
    return <NotFoundPage onNavigate={navigate} />
  }

  return (
    <div className="app">
      <Analytics pathname={currentPath} />

      {/* Mouse tracker ambient light */}
      <div ref={glowRef} className="cursor-glow" />

      {/* Optional Platform Introduction */}
      {showSplash && <WelcomeSplash onComplete={() => setShowSplash(false)} />}

      <Navbar
        onNavigate={navigate}
        activePath={currentPath}
        onOpenIntro={() => setShowSplash(true)}
      />

      <Suspense fallback={<div className="page-loading-skeleton" />}>
        {renderContent()}
      </Suspense>

      <Footer onNavigate={navigate} onOpenIntro={() => setShowSplash(true)} />

      {currentPath !== '/careers' && (
        <div ref={dockRef} className={`floating-dock-wrapper ${isDockYielded && !activeFloatingPanel ? 'is-yielded' : ''}`}>
          <Suspense fallback={null}>
            <AIChatWidget
              isOpen={activeFloatingPanel === 'ai'}
              onToggle={(next) => setActiveFloatingPanel(next ? 'ai' : null)}
              onNavigate={navigate}
            />
          </Suspense>
          <FloatingActions
            isOpen={activeFloatingPanel === 'quick'}
            onToggle={(next) => setActiveFloatingPanel(next ? 'quick' : null)}
            onNavigate={navigate}
          />
        </div>
      )}
    </div>
  )
}
