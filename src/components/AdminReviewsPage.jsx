import { useState, useEffect } from 'react'
import { Lock, CheckCircle2, Trash2, XCircle, LogOut, RefreshCw, AlertCircle } from 'lucide-react'
import SEO from './SEO'
import {
  checkAdminSession,
  adminLogin,
  adminLogout,
  adminGetReviews,
  adminApproveReview,
  adminRejectReview,
  adminDeleteReview
} from '../services/ratingsService'

export default function AdminReviewsPage({ onNavigate }) {
  const [checking, setChecking] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [loading, setLoading] = useState(false)
  const [reviews, setReviews] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [feedbackBanner, setFeedbackBanner] = useState('')

  const loadQueue = async (filter = statusFilter) => {
    setLoading(true)
    try {
      const list = await adminGetReviews({ status: filter })
      setReviews(Array.isArray(list) ? list : [])
    } catch (err) {
      setAuthError(err.message || 'Unable to load review queue.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    checkAdminSession().then((res) => {
      if (!active) return
      setAuthenticated(Boolean(res.authenticated))
      setChecking(false)
      if (res.authenticated) loadQueue('')
    })
    return () => { active = false }
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    setAuthError('')
    try {
      await adminLogin(username, password)
      setAuthenticated(true)
      setPassword('')
      await loadQueue(statusFilter)
    } catch (err) {
      setAuthError(err.message || 'Invalid credentials.')
    }
  }

  const handleLogout = async () => {
    await adminLogout()
    setAuthenticated(false)
    setReviews([])
  }

  return (
    <div style={{ paddingTop: '96px', paddingBottom: '88px', background: '#f8fafc', minHeight: '80vh' }}>
      <SEO
        pathname="/admin/reviews"
        title="Admin Review Moderation | SriVoraTech"
        description="Restricted administrative console for review moderation."
        noindex={true}
      />

      <div className="container" style={{ maxWidth: '960px' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#0f172a' }}>Review Moderation Console</h1>
            <p style={{ fontSize: '14px', color: '#475569' }}>Restricted administrative route — indexed exclusion enforced.</p>
          </div>
          {authenticated && (
            <button
              type="button"
              onClick={handleLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                minHeight: '44px',
                padding: '0 16px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#0f172a',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          )}
        </header>

        {checking ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#475569' }}>Verifying session...</div>
        ) : !authenticated ? (
          <div style={{ maxWidth: '420px', margin: '0 auto', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', color: '#0f172a', fontWeight: 800 }}>
              <Lock size={18} aria-hidden="true" />
              <span>Administrator Sign In</span>
            </div>

            <div aria-live="polite">
              {authError && (
                <div role="alert" style={{ padding: '10px 12px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', fontSize: '13px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertCircle size={15} aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}
            </div>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label htmlFor="admin-rev-user" style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
                  Admin Username *
                </label>
                <input
                  id="admin-rev-user"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '16px' }}
                />
              </div>
              <div>
                <label htmlFor="admin-rev-pass" style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
                  Admin Password *
                </label>
                <input
                  id="admin-rev-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '16px' }}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ minHeight: '46px' }}>
                Authenticate
              </button>
              <button
                type="button"
                onClick={() => onNavigate?.('/reviews')}
                style={{ background: 'transparent', border: 'none', color: '#0051c3', fontWeight: 700, minHeight: '40px', cursor: 'pointer' }}
              >
                Return to Public Reviews
              </button>
            </form>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
              <label htmlFor="admin-status-filter" style={{ fontSize: '13px', fontWeight: 700 }}>
                Status Filter:
              </label>
              <select
                id="admin-status-filter"
                value={statusFilter}
                onChange={(e) => {
                  const val = e.target.value
                  setStatusFilter(val)
                  loadQueue(val)
                }}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', minHeight: '44px' }}
              >
                <option value="">All Submissions</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
              <button
                type="button"
                onClick={() => loadQueue(statusFilter)}
                style={{ minHeight: '44px', padding: '0 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}
              >
                <RefreshCw size={14} aria-hidden="true" /> Refresh
              </button>
            </div>

            <div aria-live="polite" style={{ marginBottom: '12px', fontSize: '13.5px', color: '#065f46', fontWeight: 700 }}>
              {feedbackBanner}
            </div>

            {loading ? (
              <p>Loading moderation queue...</p>
            ) : reviews.length === 0 ? (
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '24px' }}>
                No review records match the current filter.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {reviews.map((r) => (
                  <article key={r.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                      <div>
                        <strong>{r.name}</strong> ({r.email}) — {r.star}★
                      </div>
                      <span style={{ fontWeight: 800, fontSize: '12px', color: r.status === 'Approved' ? '#047857' : '#b45309' }}>
                        {r.status}
                      </span>
                    </div>
                    <p style={{ fontSize: '14px', color: '#334155', marginBottom: '12px' }}>{r.comment}</p>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminApproveReview(r.id)
                          setFeedbackBanner(`Approved review from ${r.name}.`)
                          await loadQueue(statusFilter)
                        }}
                        style={{ minHeight: '40px', padding: '0 12px', borderRadius: '8px', border: '1px solid #6ee7b7', background: '#ecfdf5', color: '#065f46', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                      >
                        <CheckCircle2 size={14} aria-hidden="true" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminRejectReview(r.id)
                          setFeedbackBanner(`Rejected review from ${r.name}.`)
                          await loadQueue(statusFilter)
                        }}
                        style={{ minHeight: '40px', padding: '0 12px', borderRadius: '8px', border: '1px solid #fde68a', background: '#fffbeb', color: '#92400e', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                      >
                        <XCircle size={14} aria-hidden="true" /> Reject
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminDeleteReview(r.id)
                          setFeedbackBanner(`Deleted review from ${r.name}.`)
                          await loadQueue(statusFilter)
                        }}
                        style={{ minHeight: '40px', padding: '0 12px', borderRadius: '8px', border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                      >
                        <Trash2 size={14} aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
