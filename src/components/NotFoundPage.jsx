import SEO from './SEO'
import { Home, Layers, Mail } from 'lucide-react'

export default function NotFoundPage({ onNavigate }) {
  const handleLink = (e, path) => {
    e.preventDefault()
    if (onNavigate) onNavigate(path)
    else window.location.href = path
  }

  return (
    <div style={{ minHeight: '72vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '120px 24px 100px', color: 'var(--color-text-primary, #1e293b)', textAlign: 'center' }}>
      <SEO
        pathname="/404"
        title="404 - Page Not Found | SriVoraTech"
        description="The page you are looking for does not exist or has been moved."
        noindex={true}
      />

      <div style={{ maxWidth: '580px', margin: '0 auto', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '24px', padding: '44px 28px', boxShadow: '0 12px 32px rgba(15, 23, 42, 0.06)' }}>
        <div style={{ fontSize: '4.5rem', fontWeight: '900', letterSpacing: '-0.04em', background: 'linear-gradient(135deg, #0067f4, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1 }}>
          404
        </div>

        <h1 style={{ fontFamily: 'var(--font-heading, sans-serif)', fontSize: '26px', fontWeight: '800', margin: '16px 0 12px', color: '#0f172a' }}>
          Page Not Found
        </h1>

        <p style={{ color: '#475569', fontSize: '15px', lineHeight: 1.65, marginBottom: '28px' }}>
          The requested URL does not match an active page on SriVoraTech. Return to our homepage or explore our services below.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="btn-primary"
            style={{ padding: '12px 22px', fontSize: '14px', minHeight: '46px' }}
          >
            <Home size={16} aria-hidden="true" /> Return to Homepage
          </a>
          <a
            href="/services"
            onClick={(e) => handleLink(e, '/services')}
            className="btn-secondary-light"
            style={{ padding: '12px 20px', fontSize: '14px', minHeight: '46px' }}
          >
            <Layers size={16} aria-hidden="true" /> Explore Services
          </a>
          <a
            href="/#contact"
            onClick={(e) => handleLink(e, '/#contact')}
            className="btn-secondary-light"
            style={{ padding: '12px 20px', fontSize: '14px', minHeight: '46px' }}
          >
            <Mail size={16} aria-hidden="true" /> Request a Discovery Call
          </a>
        </div>
      </div>
    </div>
  )
}
