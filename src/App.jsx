import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import SelectedWork from './components/SelectedWork'
import CoreServicesSummary from './components/CoreServicesSummary'
import DeliveryProcess from './components/DeliveryProcess'
import TrustSection from './components/TrustSection'
import FAQ from './components/FAQ'
import PreFooterCTA from './components/PreFooterCTA'
import Contact from './components/Contact'
import Footer from './components/Footer'
import WelcomeSplash from './components/WelcomeSplash'
import SEO from './components/SEO'
import Analytics from './components/Analytics'
import { jumpToSection } from './utils/scrollToAnchor'

// Lazy-loaded assistant & secondary routes for small initial JS bundle & 0 CLS on Home
const AIChatWidget = lazy(() => import('./components/AIChatWidget'))
const ServicesPage = lazy(() => import('./components/ServicesPage'))
const ServiceDetailPage = lazy(() => import('./components/ServiceDetailPage'))
const WorkPage = lazy(() => import('./components/WorkPage'))
const CaseStudiesPage = lazy(() => import('./components/CaseStudiesPage'))
const PricingPage = lazy(() => import('./components/PricingPage'))
const ContactPage = lazy(() => import('./components/ContactPage'))
const ReviewsPage = lazy(() => import('./components/ReviewsPage'))
const AdminReviewsPage = lazy(() => import('./components/AdminReviewsPage'))
const ClientPortalPage = lazy(() => import('./components/ClientPortalPage'))
const CareersPage = lazy(() => import('./components/CareersPage'))
const JobDetailPage = lazy(() => import('./components/JobDetailPage'))
const BlogHub = lazy(() => import('./components/BlogHub'))
const BlogPost = lazy(() => import('./components/BlogPost'))
const AboutPage = lazy(() => import('./components/AboutPage'))
const FounderPage = lazy(() => import('./components/FounderPage'))
const LocationHyderabadPage = lazy(() => import('./components/LocationHyderabadPage'))
const PrivacyPolicyPage = lazy(() => import('./components/PrivacyPolicyPage'))
const TermsPage = lazy(() => import('./components/TermsPage'))
const DataDeletionPage = lazy(() => import('./components/DataDeletionPage'))
const HTMLSitemap = lazy(() => import('./components/HTMLSitemap'))
const SEODashboard = lazy(() => import('./components/SEODashboard'))
const NotFoundPage = lazy(() => import('./components/NotFoundPage'))

export default function App() {
  const glowRef = useRef(null)
  const [currentPath, setCurrentPath] = useState(window.location.pathname)
  const [currentHash, setCurrentHash] = useState(window.location.hash)
  const [showSplash, setShowSplash] = useState(false)
  const [selectedPostSlug, setSelectedPostSlug] = useState(null)
  const [widgetReady, setWidgetReady] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    let idleId = null
    let timerId = null
    const activate = () => setWidgetReady(true)
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(activate, { timeout: 750 })
    } else {
      timerId = setTimeout(activate, 500)
    }
    return () => {
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId)
      }
      if (timerId !== null) clearTimeout(timerId)
    }
  }, [])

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

    const rawTarget = path.startsWith('/') ? path : `/${path}`
    const [targetPathname] = rawTarget.split('?')
    window.history.pushState({}, '', rawTarget)
    setCurrentPath(targetPathname)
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

  useEffect(() => {
    if ((currentPath === '/' || currentPath === '') && currentHash && currentHash !== '#careers') {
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
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia?.('(pointer: fine)').matches
    if (!glow || reduced || !finePointer) return

    let animFrame
    const handleMouseMove = (e) => {
      if (animFrame) cancelAnimationFrame(animFrame)
      animFrame = requestAnimationFrame(() => {
        glow.style.left = `${e.clientX}px`
        glow.style.top = `${e.clientY}px`
        glow.classList.add('active')
      })
    }
    const handleMouseLeave = () => glow.classList.remove('active')

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseleave', handleMouseLeave)
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
      if (animFrame) cancelAnimationFrame(animFrame)
    }
  }, [])

  const renderContent = () => {
    if (currentPath === '/services') {
      return <ServicesPage onBack={() => navigate('/')} onNavigate={navigate} />
    }
    if (currentPath.startsWith('/services/')) {
      const slug = currentPath.replace('/services/', '').replace(/\/+$/, '')
      return <ServiceDetailPage serviceSlug={slug} onNavigate={navigate} />
    }
    if (currentPath === '/work') {
      return <WorkPage onBack={() => navigate('/')} onNavigate={navigate} />
    }
    if (currentPath === '/case-studies') {
      return <CaseStudiesPage onBack={() => navigate('/')} onNavigate={navigate} />
    }
    if (currentPath === '/pricing') {
      return <PricingPage onBack={() => navigate('/')} onNavigate={navigate} />
    }
    if (currentPath === '/contact') {
      return <ContactPage onBack={() => navigate('/')} onNavigate={navigate} />
    }
    if (currentPath === '/reviews') {
      return <ReviewsPage onBack={() => navigate('/')} onNavigate={navigate} />
    }
    if (currentPath === '/admin/reviews') {
      return <AdminReviewsPage onNavigate={navigate} />
    }
    if (currentPath === '/client-portal' || currentPath === '/tracker') {
      return <ClientPortalPage onBack={() => navigate('/')} onNavigate={navigate} />
    }
    if (currentPath === '/careers' || currentHash === '#careers') {
      return <CareersPage onBack={() => navigate('/')} onNavigate={navigate} />
    }
    if (currentPath.startsWith('/careers/')) {
      const jobSlug = currentPath.replace('/careers/', '').replace(/\/+$/, '')
      return <JobDetailPage jobSlug={jobSlug} onNavigate={navigate} />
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
    if (currentPath === '/locations/hyderabad') {
      return <LocationHyderabadPage onBack={() => navigate('/')} onNavigate={navigate} />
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
    if (currentPath === '/sitemap') {
      return <HTMLSitemap onNavigate={navigate} />
    }
    if (currentPath === '/blog' || currentPath.startsWith('/blog/')) {
      if (selectedPostSlug || currentPath.length > 6) {
        const slug = selectedPostSlug || currentPath.replace('/blog/', '').replace(/\/+$/, '')
        return <BlogPost postSlug={slug} onBack={() => navigate('/blog')} onNavigate={navigate} />
      }
      return <BlogHub onSelectPost={(slug) => navigate(`/blog/${slug}`)} onNavigate={navigate} />
    }

    // Conversion-focused Homepage (strictly 8 major sections inside <main>)
    if (currentPath === '/' || currentPath === '') {
      return (
        <>
          <SEO pathname="/" />
          <main id="main-content">
            <Hero onNavigate={navigate} />
            <SelectedWork onNavigate={navigate} />
            <CoreServicesSummary onNavigate={navigate} />
            <DeliveryProcess />
            <TrustSection onNavigate={navigate} />
            <FAQ includeSchema={false} />
            <PreFooterCTA onNavigate={navigate} />
            <Contact />
          </main>
        </>
      )
    }

    return <NotFoundPage onNavigate={navigate} />
  }

  const hideFloatingWidget =
    currentPath.startsWith('/careers') ||
    currentPath === '/reviews' ||
    currentPath.startsWith('/admin') ||
    currentPath === '/client-portal' ||
    currentPath === '/seo-dashboard'

  return (
    <div className="app">
      <Analytics pathname={currentPath} />

      <div ref={glowRef} className="cursor-glow" aria-hidden="true" />

      {showSplash && <WelcomeSplash onComplete={() => setShowSplash(false)} />}

      <Navbar onNavigate={navigate} activePath={currentPath} />

      <Suspense fallback={<div className="page-loading-skeleton" aria-busy="true" />}>
        {renderContent()}
      </Suspense>

      <Footer onNavigate={navigate} onOpenIntro={() => setShowSplash(true)} />

      {widgetReady && !hideFloatingWidget && (
        <Suspense fallback={null}>
          <AIChatWidget onNavigate={navigate} />
        </Suspense>
      )}
    </div>
  )
}
