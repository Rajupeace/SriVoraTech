import { useState, useEffect, useCallback } from 'react'
import SEO from './SEO'
import {
  Layers, CheckCircle2, Clock, FileText, ArrowLeft, ShieldCheck,
  MessageSquare, Info, Lock, Palette, FileCode, Globe, Database, Code2, LogOut, Send, KeyRound, Eye, EyeOff
} from 'lucide-react'
import { getCsrfToken } from '../services/ratingsService'

const sampleMilestones = [
  {
    id: 1,
    title: 'Phase 1: Architecture Blueprint & UI/UX Design System',
    status: 'Completed',
    date: 'Sprint Week 1',
    progress: 100,
    details: 'Figma interactive component library, database schema ER diagram, and system design specifications finalized and approved.',
    deliverables: ['System Architecture Blueprint', 'Figma Interactive Prototype', 'DB Schema Model']
  },
  {
    id: 2,
    title: 'Phase 2: Core Microservices & Database Engineering',
    status: 'Completed',
    date: 'Sprint Week 2',
    progress: 100,
    details: 'PostgreSQL database initialized, Prisma ORM migrations executed, and server-side authentication with role-based permissions.',
    deliverables: ['Swagger API Documentation', 'Dockerized Dev Environment', 'Database Migration Scripts']
  },
  {
    id: 3,
    title: 'Phase 3: Frontend Integration & State Synchronization',
    status: 'In Progress',
    date: 'Sprint Week 3 (Sample Active Sprint)',
    progress: 85,
    details: 'React frontend integrated with REST APIs, real-time status updates, and responsive mobile layout optimizations.',
    deliverables: ['Staging Preview URL', 'Telemetry Verification Tests', 'Payment Webhook Handlers']
  },
  {
    id: 4,
    title: 'Phase 4: Security Hardening, QA & Performance Testing',
    status: 'Upcoming',
    date: 'Sprint Week 4',
    progress: 0,
    details: 'OWASP vulnerability checks, Content Security Policy validation, cross-browser compatibility checks, and load testing.',
    deliverables: ['QA Test Execution Report', 'Security Audit Checklist', 'Core Web Vitals Report']
  },
  {
    id: 5,
    title: 'Phase 5: Production Deployment & 100% IP Transfer',
    status: 'Upcoming',
    date: 'Final Handover',
    progress: 0,
    details: 'Zero-downtime deployment to cloud production, DNS/HTTPS setup, and handover of Git repositories and runbooks.',
    deliverables: ['Full Source Code Repo Access', 'Cloud Account Transfer', '30-Day Post-Launch Warranty']
  }
]

const sampleDocuments = [
  { name: 'Statement of Work (SOW) & Milestone Schedule.pdf', size: '1.2 MB', type: 'Contract' },
  { name: 'System Architecture & Data Flow Diagram.pdf', size: '2.8 MB', type: 'Architecture' },
  { name: 'Interactive Figma Component Tokens.fig', size: '14.5 MB', type: 'Design' },
  { name: 'API Endpoints Specification (OpenAPI).json', size: '420 KB', type: 'API Specs' },
  { name: 'Security Audit & OWASP Top 10 Checklist.pdf', size: '1.8 MB', type: 'Security' },
  { name: 'PostgreSQL Relational Schema & ER Model.sql', size: '850 KB', type: 'Database' }
]

export default function ClientPortalPage({ onBack }) {
  const [activeTab, setActiveTab] = useState('milestones')
  const [selectedDocInfo, setSelectedDocInfo] = useState(null)

  // Authenticated workspace state (server-enforced HttpOnly session + per-client isolation)
  const [portalUser, setPortalUser] = useState(null)
  const [portalProjects, setPortalProjects] = useState([])
  const [csrfToken, setCsrfToken] = useState('')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [noteInput, setNoteInput] = useState('')
  const [noteStatus, setNoteStatus] = useState('')
  const [noteSubmitting, setNoteSubmitting] = useState(false)

  const loadAuthorizedProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/portal?action=projects', {
        credentials: 'include',
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      })
      if (res.ok) {
        const data = await res.json()
        setPortalProjects(Array.isArray(data.projects) ? data.projects : [])
      } else {
        setPortalProjects([])
      }
    } catch {
      setPortalProjects([])
    }
  }, [])

  useEffect(() => {
    fetch('/api/portal?action=session', {
      credentials: 'include',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (data?.authenticated && data?.user) {
          setPortalUser(data.user)
          setCsrfToken(data.csrfToken || getCsrfToken())
          loadAuthorizedProjects()
        }
      })
      .catch(() => {})
  }, [loadAuthorizedProjects])

  const handlePortalLogin = async (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthLoading(true)
    try {
      const res = await fetch('/api/portal?action=login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword
        })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.success) {
        setAuthError(data?.message || 'Unable to sign in. Please verify your client credentials.')
      } else {
        setPortalUser(data.user)
        setCsrfToken(data.csrfToken || getCsrfToken())
        setLoginPassword('')
        await loadAuthorizedProjects()
      }
    } catch {
      setAuthError('Network error while signing in. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handlePortalLogout = async () => {
    try {
      await fetch('/api/portal?action=logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRF-Token': csrfToken || getCsrfToken() }
      })
    } catch {}
    setPortalUser(null)
    setPortalProjects([])
    setCsrfToken('')
    setNoteStatus('')
  }

  const handleNoteSubmit = async (e, projectId) => {
    e.preventDefault()
    const clean = noteInput.trim()
    if (clean.length < 3) {
      setNoteStatus('Please enter at least 3 characters.')
      return
    }
    setNoteSubmitting(true)
    setNoteStatus('')
    try {
      const res = await fetch('/api/portal?action=feedback', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken || getCsrfToken()
        },
        body: JSON.stringify({ projectId, note: clean })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.success) {
        setNoteStatus(data?.message || data?.error || 'Could not save feedback note.')
      } else {
        setNoteInput('')
        setNoteStatus('Milestone feedback saved.')
        await loadAuthorizedProjects()
      }
    } catch {
      setNoteStatus('Network error while saving milestone note.')
    } finally {
      setNoteSubmitting(false)
    }
  }

  const activeProject = portalProjects[0] || null
  const milestonesToShow = activeProject ? activeProject.milestones : sampleMilestones
  const docsToShow = activeProject ? activeProject.documents : sampleDocuments
  const headerTitle = activeProject ? activeProject.name : 'Project: Custom Enterprise Platform MVP (Sample)'
  const headerSub = activeProject ? `Authorized Client Workspace • ${activeProject.clientName}` : 'Sample Active Sprint Demonstration'
  const headerProgress = activeProject ? activeProject.overallProgress : 77

  const getDeliverableIcon = (name) => {
    const lower = name.toLowerCase()
    if (lower.includes('figma') || lower.includes('prototype') || lower.includes('design') || lower.includes('blueprint')) {
      return <Palette size={13} style={{ color: '#6d28d9' }} />
    }
    if (lower.includes('api') || lower.includes('swagger') || lower.includes('spec') || lower.includes('webhook')) {
      return <FileCode size={13} style={{ color: '#0369a1' }} />
    }
    if (lower.includes('staging') || lower.includes('url') || lower.includes('preview') || lower.includes('telemetry')) {
      return <Globe size={13} style={{ color: '#0067f4' }} />
    }
    if (lower.includes('db') || lower.includes('database') || lower.includes('schema') || lower.includes('migration')) {
      return <Database size={13} style={{ color: '#059669' }} />
    }
    if (lower.includes('security') || lower.includes('qa') || lower.includes('audit') || lower.includes('warranty') || lower.includes('repo')) {
      return <ShieldCheck size={13} style={{ color: '#b45309' }} />
    }
    return <Code2 size={13} style={{ color: '#0067f4' }} />
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '110px 24px 140px', color: 'var(--color-text-primary, #1e293b)' }}>
      <SEO
        pathname="/client-portal"
        title="Client Portal & Milestone Tracker | SriVoraTech"
        description="Client sprint tracking portal and interactive preview of SriVoraTech milestone visibility and deliverable handover."
        breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Client Portal', url: '/client-portal' }]}
      />

      <div style={{ marginBottom: '28px' }}>
        <button
          type="button"
          onClick={onBack || (() => window.history.back())}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', color: '#0f172a', cursor: 'pointer', fontSize: '13.5px', fontWeight: '600', marginBottom: '24px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}
        >
          <ArrowLeft size={16} /> Back to Home
        </button>

        {!portalUser ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '20px', marginBottom: '28px' }}>
            <div style={{ background: 'rgba(0, 103, 244, 0.06)', border: '1px solid rgba(0, 103, 244, 0.22)', borderRadius: '14px', padding: '18px 20px', display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              <Info size={20} style={{ color: '#0052cc', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ color: '#0052cc', fontSize: '14px', display: 'block', marginBottom: '4px' }}>
                  Interactive Client Portal Preview (Sample Project Data)
                </strong>
                <p style={{ margin: 0, color: '#334155', fontSize: '13.5px', lineHeight: '1.6' }}>
                  Explore our sample sprint workflow below, or sign in on the right with provisioned client credentials to view only your isolated project records.
                </p>
              </div>
            </div>

            <form
              onSubmit={handlePortalLogin}
              style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '14px', padding: '18px 20px', boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#0f172a', fontWeight: '700', fontSize: '14px' }}>
                <KeyRound size={16} style={{ color: '#0067f4' }} /> Client Workspace Sign In
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <label htmlFor="portal-login-email" className="sr-only">Client Email</label>
                <input
                  id="portal-login-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  placeholder="Client email"
                  aria-invalid={Boolean(authError)}
                  aria-describedby={authError ? 'portal-auth-error' : undefined}
                  style={{ flex: '1 1 140px', padding: '10px 12px', minHeight: '44px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', minWidth: 0 }}
                />
                <div style={{ position: 'relative', flex: '1 1 150px', minWidth: 0, display: 'flex', alignItems: 'center' }}>
                  <label htmlFor="portal-login-password" className="sr-only">Client Access Password</label>
                  <input
                    id="portal-login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    placeholder="Access password"
                    aria-invalid={Boolean(authError)}
                    aria-describedby={authError ? 'portal-auth-error' : undefined}
                    style={{ width: '100%', padding: '10px 42px 10px 12px', minHeight: '44px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px', minWidth: 0 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{ position: 'absolute', right: '4px', width: '36px', height: '36px', background: 'transparent', border: 'none', color: '#475569', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: '4px' }}
                  >
                    {showPassword ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  style={{ minHeight: '44px', padding: '0 18px', background: '#0067f4', color: '#ffffff', borderRadius: '8px', fontSize: '13.5px', fontWeight: '700', whiteSpace: 'nowrap', cursor: 'pointer' }}
                >
                  {authLoading ? 'Signing in...' : 'Sign In'}
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginTop: '10px', fontSize: '12px' }}>
                <a
                  href="mailto:contact@srivoratech.in?subject=Client%20Portal%20Password%20Reset"
                  style={{ color: '#0052cc', fontWeight: '600', textDecoration: 'underline' }}
                >
                  Forgot password?
                </a>
                <span style={{ color: '#475569' }}>
                  Need credentials?{' '}
                  <a
                    href="/#contact"
                    onClick={(e) => {
                      e.preventDefault()
                      if (onNavigate) onNavigate('/#contact')
                    }}
                    style={{ color: '#0052cc', fontWeight: '700' }}
                  >
                    Contact us
                  </a>
                </span>
              </div>
              <div aria-live="polite">
                {authError && (
                  <p id="portal-auth-error" role="alert" style={{ margin: '8px 0 0', fontSize: '12.5px', color: '#b91c1c', fontWeight: '600' }}>
                    {authError}
                  </p>
                )}
              </div>
            </form>
          </div>
        ) : (
          <div style={{ background: '#ecfdf5', border: '1px solid #6ee7b7', borderRadius: '14px', padding: '16px 20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#065f46', fontSize: '14px', fontWeight: '600' }}>
              <ShieldCheck size={18} />
              <span>Signed in as <strong>{portalUser.name}</strong> ({portalUser.company || portalUser.clientId}) • Private Session Active</span>
            </div>
            <button
              type="button"
              onClick={handlePortalLogout}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 14px', background: '#ffffff', border: '1px solid #059669', borderRadius: '8px', color: '#065f46', fontSize: '13px', fontWeight: '700' }}
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        )}

        <h1 style={{ fontSize: 'clamp(1.9rem, 3.8vw, 2.7rem)', fontWeight: '800', margin: '8px 0 14px', color: '#0f172a', letterSpacing: '-0.02em' }}>
          {portalUser ? 'Client Milestone Workspace' : 'Client Milestone Tracker (Preview)'}
        </h1>
        <p style={{ color: '#475569', fontSize: '1.05rem', lineHeight: '1.7', maxWidth: '750px' }}>
          Transparent tracking across SriVoraTech engineering sprints. Review milestone progress, deliverables, and direct engineering support.
        </p>
      </div>

      {/* Project Header Bar */}
      <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', border: '1px solid #334155', borderRadius: '16px', padding: '24px 28px', marginBottom: '32px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '20px', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)' }}>
        <div>
          <span style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {headerSub}
          </span>
          <h2 style={{ fontSize: '20px', fontWeight: '700', margin: '4px 0 0', color: '#ffffff' }}>
            {headerTitle}
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '11.5px', color: '#cbd5e1' }}>Overall Milestone Progress</span>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#34d399' }}>
              {headerProgress}%{portalUser ? '' : ' (Sample)'}
            </div>
          </div>
          <div style={{ width: '90px', height: '6px', background: '#334155', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ width: `${headerProgress}%`, height: '100%', background: '#34d399', borderRadius: '999px' }} />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setActiveTab('milestones')}
          style={{ padding: '9px 20px', borderRadius: '10px', background: activeTab === 'milestones' ? '#0067f4' : '#ffffff', color: activeTab === 'milestones' ? '#ffffff' : '#334155', border: `1.5px solid ${activeTab === 'milestones' ? '#0067f4' : '#cbd5e1'}`, cursor: 'pointer', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Layers size={16} /> Sprint Milestones
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          style={{ padding: '9px 20px', borderRadius: '10px', background: activeTab === 'documents' ? '#0067f4' : '#ffffff', color: activeTab === 'documents' ? '#ffffff' : '#334155', border: `1.5px solid ${activeTab === 'documents' ? '#0067f4' : '#cbd5e1'}`, cursor: 'pointer', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <FileText size={16} /> Deliverables &amp; Artifacts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('support')}
          style={{ padding: '9px 20px', borderRadius: '10px', background: activeTab === 'support' ? '#0067f4' : '#ffffff', color: activeTab === 'support' ? '#ffffff' : '#334155', border: `1.5px solid ${activeTab === 'support' ? '#0067f4' : '#cbd5e1'}`, cursor: 'pointer', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <MessageSquare size={16} /> Engineering Support
        </button>
      </div>

      {/* TAB 1: Milestones */}
      {activeTab === 'milestones' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {milestonesToShow.map((m) => (
            <div key={m.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {m.status === 'Completed' && <CheckCircle2 size={18} style={{ color: '#059669' }} />}
                  {m.status === 'In Progress' && <Clock size={18} style={{ color: '#0067f4' }} />}
                  {m.status === 'Upcoming' && <Clock size={18} style={{ color: '#475569' }} />}
                  <h3 style={{ fontSize: '16.5px', fontWeight: '700', color: '#0f172a', margin: 0 }}>{m.title}</h3>
                </div>
                <span style={{ fontSize: '12px', padding: '4px 12px', borderRadius: '999px', background: m.status === 'Completed' ? 'rgba(5, 150, 105, 0.1)' : m.status === 'In Progress' ? 'rgba(0, 103, 244, 0.1)' : '#f1f5f9', color: m.status === 'Completed' ? '#065f46' : m.status === 'In Progress' ? '#0052cc' : '#334155', border: '1px solid currentColor', fontWeight: '700' }}>
                  {m.status} • {m.date}
                </span>
              </div>
              <p style={{ color: '#334155', fontSize: '14px', lineHeight: '1.6', margin: '0 0 16px' }}>{m.details}</p>
              <div>
                <span style={{ fontSize: '12px', fontWeight: '700', color: '#334155', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '8px' }}>
                  {portalUser ? 'Milestone Deliverables:' : 'Sample Deliverables:'}
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {m.deliverables.map((d, i) => (
                    <span key={i} style={{ fontSize: '12.5px', padding: '5px 12px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', color: '#1e293b', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: '500' }}>
                      {getDeliverableIcon(d)} {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {activeProject && (
            <form
              onSubmit={(e) => handleNoteSubmit(e, activeProject.projectId)}
              style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '16px', padding: '20px' }}
            >
              <label htmlFor="portal-feedback-note" style={{ display: 'block', fontSize: '15px', fontWeight: '700', color: '#0f172a', margin: '0 0 10px' }}>
                Add Sprint Sign-off / Feedback Note
              </label>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input
                  id="portal-feedback-note"
                  type="text"
                  value={noteInput}
                  onChange={e => setNoteInput(e.target.value)}
                  placeholder="Share approval or review note for your active milestone..."
                  style={{ flex: '1 1 260px', minHeight: '44px', padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', background: '#ffffff', fontSize: '14px' }}
                />
                <button
                  type="submit"
                  disabled={noteSubmitting}
                  style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0 18px', borderRadius: '8px', background: '#0067f4', color: '#ffffff', fontWeight: '700', fontSize: '13.5px', cursor: 'pointer' }}
                >
                  <Send size={14} aria-hidden="true" /> {noteSubmitting ? 'Saving...' : 'Submit Note'}
                </button>
              </div>
              <div aria-live="polite">
                {noteStatus && <p role="status" style={{ margin: '8px 0 0', fontSize: '13px', color: '#065f46', fontWeight: '600' }}>{noteStatus}</p>}
              </div>
              {Array.isArray(activeProject.notes) && activeProject.notes.length > 0 && (
                <ul style={{ margin: '14px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {activeProject.notes.map(n => (
                    <li key={n.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 12px', fontSize: '13px', color: '#1e293b' }}>
                      <strong>{n.author}:</strong> {n.text}
                    </li>
                  ))}
                </ul>
              )}
            </form>
          )}
        </div>
      )}

      {/* TAB 2: Documents & Deliverables */}
      {activeTab === 'documents' && (
        <div>
          {selectedDocInfo && (
            <div style={{ background: '#f8fafc', border: '1.5px solid #0067f4', borderRadius: '12px', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Lock size={18} style={{ color: '#0067f4', flexShrink: 0 }} />
                <span style={{ fontSize: '13.5px', color: '#1e293b' }}>
                  Authorized client deliverables like <strong>{selectedDocInfo}</strong> are served only after session authorization via signed time-limited URLs.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDocInfo(null)}
                style={{ background: '#ffffff', border: '1px solid #cbd5e1', color: '#334155', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
              >
                Close
              </button>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {docsToShow.map((doc, idx) => (
              <div key={idx} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '20px', boxShadow: '0 4px 14px rgba(15, 23, 42, 0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(0, 103, 244, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0067f4', flexShrink: 0 }}>
                    <FileText size={20} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', margin: 0, wordBreak: 'break-word' }}>{doc.name}</h4>
                    <span style={{ fontSize: '11.5px', color: '#475569' }}>{doc.size} • {doc.type}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDocInfo(doc.name)}
                  style={{ width: '100%', padding: '9px 12px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', color: '#0052cc', cursor: 'pointer', fontSize: '12.5px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <Lock size={13} /> View Delivery Protocol
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Support */}
      {activeTab === 'support' && (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '32px', boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' }}>
            Dedicated Engineering Support Desk
          </h3>
          <p style={{ color: '#334155', fontSize: '14px', lineHeight: '1.6', marginBottom: '24px' }}>
            During active sprints, clients have direct access to lead software architects and the executive delivery team.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
              <span style={{ fontSize: '12px', color: '#475569', fontWeight: '700', textTransform: 'uppercase' }}>Direct Support Email</span>
              <div style={{ fontSize: '15px', fontWeight: '700', color: '#0052cc', marginTop: '6px' }}>contact@srivoratech.in</div>
            </div>
            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
              <span style={{ fontSize: '12px', color: '#475569', fontWeight: '700', textTransform: 'uppercase' }}>Engineering Channel</span>
              <div style={{ fontSize: '15px', fontWeight: '700', color: '#047857', marginTop: '6px' }}>+91 91820 30946</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
