import { useEffect, useState } from 'react'

const CONSENT_STORAGE_KEY = 'svt_analytics_consent'

const DEFAULT_CLARITY_ID = (
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_CLARITY_PROJECT_ID) ||
  ''
).trim()

/**
 * Consent-gated, deferred GA4 & optional Microsoft Clarity analytics (no duplicate GTM load).
 * Tracks SPA route transitions cleanly once consent is granted.
 */
export default function Analytics({
  pathname = '/',
  gaId = 'G-HH0PJXC25F',
  clarityId = DEFAULT_CLARITY_ID
}) {
  const [consent, setConsent] = useState(() => {
    if (typeof window === 'undefined') return 'pending'
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY)
      return saved === 'granted' || saved === 'denied' ? saved : 'pending'
    } catch {
      return 'pending'
    }
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !gaId || gaId === 'G-MEASUREMENT_ID') return

    window.dataLayer = window.dataLayer || []
    window.gtag = window.gtag || function gtag() {
      window.dataLayer.push(arguments)
    }

    // Default Google Consent Mode v2 to denied prior to explicit opt-in
    window.gtag('consent', 'default', {
      analytics_storage: consent === 'granted' ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    })

    if (consent !== 'granted') return

    const loadScript = () => {
      if (document.getElementById('svt-ga4-script')) return
      const script = document.createElement('script')
      script.id = 'svt-ga4-script'
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`
      document.head.appendChild(script)

      window.gtag('js', new Date())
      window.gtag('config', gaId, {
        send_page_view: false,
        anonymize_ip: true
      })
      window.gtag('event', 'page_view', {
        page_path: window.location.pathname + window.location.search,
        page_title: document.title,
        page_location: window.location.href
      })

      if (clarityId && /^[a-z0-9]{6,24}$/i.test(clarityId) && !document.getElementById('svt-clarity-script')) {
        window.clarity =
          window.clarity ||
          function clarityQueue() {
            ;(window.clarity.q = window.clarity.q || []).push(arguments)
          }
        const clarityScript = document.createElement('script')
        clarityScript.id = 'svt-clarity-script'
        clarityScript.async = true
        clarityScript.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`
        document.head.appendChild(clarityScript)
        window.clarity('consent')
      }
    }

    let idleHandle = null
    let timer = null
    if (typeof window.requestIdleCallback === 'function') {
      idleHandle = window.requestIdleCallback(loadScript, { timeout: 2000 })
    } else {
      timer = setTimeout(loadScript, 1200)
    }

    return () => {
      if (idleHandle !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle)
      }
      if (timer !== null) clearTimeout(timer)
    }
  }, [consent, gaId, clarityId])

  // Track SPA route transitions cleanly when consent is granted
  useEffect(() => {
    if (consent !== 'granted' || typeof window === 'undefined' || typeof window.gtag !== 'function') return
    const timer = setTimeout(() => {
      window.gtag('event', 'page_view', {
        page_path: pathname || window.location.pathname,
        page_title: document.title,
        page_location: window.location.href
      })
    }, 60)
    return () => clearTimeout(timer)
  }, [pathname, consent])

  const handleDecision = (nextConsent) => {
    setConsent(nextConsent)
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, nextConsent)
    } catch {}
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: nextConsent === 'granted' ? 'granted' : 'denied'
      })
    }
  }

  if (consent !== 'pending') return null

  return (
    <aside
      role="region"
      aria-label="Analytics Cookie Consent"
      style={{
        position: 'fixed',
        bottom: '14px',
        left: '14px',
        zIndex: 998,
        maxWidth: '340px',
        background: '#ffffff',
        border: '1px solid #cbd5e1',
        borderRadius: '14px',
        padding: '12px 14px',
        boxShadow: '0 10px 28px rgba(15, 23, 42, 0.14)',
        fontSize: '12.5px',
        lineHeight: '1.45',
        color: '#334155'
      }}
    >
      <p style={{ margin: '0 0 10px', fontWeight: '500' }}>
        We use privacy-respecting analytics (GA4) only if you opt in. No personal form data is shared with ad networks.
      </p>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => handleDecision('granted')}
          style={{
            padding: '7px 14px',
            borderRadius: '9999px',
            background: '#0f172a',
            color: '#ffffff',
            border: 'none',
            fontSize: '12px',
            fontWeight: '700',
            cursor: 'pointer'
          }}
        >
          Allow Analytics
        </button>
        <button
          type="button"
          onClick={() => handleDecision('denied')}
          style={{
            padding: '7px 12px',
            borderRadius: '9999px',
            background: '#f1f5f9',
            color: '#0f172a',
            border: '1px solid #cbd5e1',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          Decline
        </button>
      </div>
    </aside>
  )
}
