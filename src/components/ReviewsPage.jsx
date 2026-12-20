import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Star, Send, CheckCircle2, AlertCircle, ThumbsUp, X } from 'lucide-react'
import SEO from './SEO'
import { subscribeToRatings, submitRating, markReviewHelpful } from '../services/ratingsService'
import { useDialogA11y } from '../hooks/useDialogA11y'
import './WebsiteRating.css'

export default function ReviewsPage({ onBack, onNavigate }) {
  const [reviewsList, setReviewsList] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [averageRating, setAverageRating] = useState(null)
  const [loading, setLoading] = useState(true)
  const [votedHelpful, setVotedHelpful] = useState({})

  const [showModal, setShowModal] = useState(false)
  const [star, setStar] = useState(5)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [comment, setComment] = useState('')
  const [touched, setTouched] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' })

  const nameInputRef = useRef(null)
  const { dialogRef } = useDialogA11y({
    isOpen: showModal,
    onClose: () => setShowModal(false),
    initialFocusRef: nameInputRef,
    lockScroll: true
  })

  useEffect(() => {
    const unsubscribe = subscribeToRatings((metrics) => {
      if (metrics) {
        setReviewsList(Array.isArray(metrics.reviews) ? metrics.reviews : [])
        setTotalCount(metrics.totalCount || 0)
        setAverageRating(metrics.totalCount > 0 ? metrics.averageRating : null)
      }
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  const nameErr = touched.name && name.trim().length < 2 ? 'Name must be at least 2 characters.' : ''
  const emailErr =
    touched.email && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())
      ? 'Enter a valid email address.'
      : ''
  const commentErr =
    touched.comment && comment.trim().length < 15 ? 'Review comment must be at least 15 characters.' : ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    setTouched({ name: true, email: true, comment: true })
    if (name.trim().length < 2 || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim()) || comment.trim().length < 15) {
      return
    }

    setSubmitting(true)
    setStatusMsg({ type: '', text: '' })
    try {
      const res = await submitRating({ name, email, company, star, comment })
      setStatusMsg({ type: 'success', text: res.message || 'Thank you! Your review is pending moderation.' })
      setName('')
      setEmail('')
      setCompany('')
      setComment('')
      setStar(5)
      setTouched({})
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to submit review.' })
    } finally {
      setSubmitting(false)
    }
  }

  const reviewsSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Verified Client Reviews & Sprint Feedback | SriVoraTech',
    url: 'https://www.srivoratech.in/reviews',
    description: 'Read verified client reviews and submit authentic project feedback for SriVoraTech.'
  }

  return (
    <div style={{ paddingTop: '96px', paddingBottom: '88px', background: '#ffffff', minHeight: '75vh' }}>
      <SEO
        pathname="/reviews"
        title="Verified Client Reviews & Feedback | SriVoraTech"
        description="Read verified client reviews and submit authentic project feedback for SriVoraTech."
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Client Reviews', url: '/reviews' }
        ]}
        schema={reviewsSchema}
      />

      <div className="container">
        <button
          type="button"
          onClick={onBack || (() => onNavigate?.('/'))}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            minHeight: '44px',
            padding: '0 16px',
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            color: '#0f172a',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 700,
            marginBottom: '20px'
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <header style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 36px' }}>
          <span className="section-eyebrow">Verified Client Feedback</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 900, color: '#0f172a', marginBottom: '12px' }}>
            Client Reviews &amp; Sprint Feedback
          </h1>
          <p style={{ fontSize: '16px', lineHeight: 1.6, color: '#475569', marginBottom: '20px' }}>
            Every published review goes through manual verification before appearing publicly.
          </p>
          <button
            type="button"
            className="btn-primary"
            style={{ minHeight: '46px', padding: '0 22px' }}
            onClick={() => {
              setStatusMsg({ type: '', text: '' })
              setShowModal(true)
            }}
          >
            Submit Verified Review
          </button>
        </header>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 20px', color: '#475569' }} aria-live="polite">
            Loading verified reviews...
          </div>
        ) : totalCount === 0 ? (
          <div
            style={{
              maxWidth: '640px',
              margin: '0 auto',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '18px',
              padding: '32px 24px',
              textAlign: 'center'
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>
              No Published Reviews Yet
            </h2>
            <p style={{ fontSize: '14.5px', color: '#475569', lineHeight: 1.6, marginBottom: '18px' }}>
              SriVoraTech publishes only verified client submissions without fabricated star averages or sample placeholders. Have you worked with our team?
            </p>
            <button
              type="button"
              className="btn-primary"
              style={{ minHeight: '44px' }}
              onClick={() => setShowModal(true)}
            >
              Write the First Review
            </button>
          </div>
        ) : (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 16px',
                  borderRadius: '9999px',
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  color: '#92400e',
                  fontWeight: 700,
                  fontSize: '14px'
                }}
              >
                <Star size={16} fill="#f59e0b" color="#f59e0b" aria-hidden="true" />
                <span>
                  {Number(averageRating).toFixed(1)}/5 average across {totalCount} verified review{totalCount === 1 ? '' : 's'}
                </span>
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              {reviewsList.map((rev) => (
                <article
                  key={rev.id}
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '16px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <strong style={{ color: '#0f172a', fontSize: '15px' }}>{rev.name}</strong>
                    <span aria-label={`${rev.star} out of 5 stars`} style={{ color: '#d97706', fontWeight: 700, fontSize: '13px' }}>
                      {'★'.repeat(Math.max(1, Math.min(5, Number(rev.star) || 5)))}
                    </span>
                  </div>
                  {rev.company && <div style={{ fontSize: '12.5px', color: '#64748b' }}>{rev.company}</div>}
                  <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#334155', flex: 1 }}>&ldquo;{rev.comment}&rdquo;</p>
                  <div>
                    <button
                      type="button"
                      disabled={Boolean(votedHelpful[rev.id])}
                      onClick={async () => {
                        setVotedHelpful((prev) => ({ ...prev, [rev.id]: true }))
                        await markReviewHelpful(rev.id)
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        minHeight: '38px',
                        padding: '0 12px',
                        borderRadius: '9999px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#334155',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: votedHelpful[rev.id] ? 'default' : 'pointer'
                      }}
                    >
                      <ThumbsUp size={13} aria-hidden="true" />
                      <span>Helpful ({(rev.helpfulCount || 0) + (votedHelpful[rev.id] ? 1 : 0)})</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(9, 13, 22, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 1200
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-modal-title"
            style={{
              width: 'min(540px, 100%)',
              maxHeight: 'calc(100dvh - 32px)',
              overflowY: 'auto',
              background: '#ffffff',
              borderRadius: '20px',
              padding: '24px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.3)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h2 id="review-modal-title" style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>
                Share Your Project Experience
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close review modal"
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  color: '#0f172a',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div aria-live="polite">
              {statusMsg.text && (
                <div
                  role={statusMsg.type === 'error' ? 'alert' : 'status'}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '10px',
                    marginBottom: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '13.5px',
                    background: statusMsg.type === 'success' ? '#ecfdf5' : '#fef2f2',
                    border: `1px solid ${statusMsg.type === 'success' ? '#6ee7b7' : '#fecaca'}`,
                    color: statusMsg.type === 'success' ? '#065f46' : '#b91c1c'
                  }}
                >
                  {statusMsg.type === 'success' ? <CheckCircle2 size={16} aria-hidden="true" /> : <AlertCircle size={16} aria-hidden="true" />}
                  <span>{statusMsg.text}</span>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <fieldset style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 14px' }}>
                <legend style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a', padding: '0 6px' }}>
                  Rating (1–5 Stars)
                </legend>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStar(s)}
                      aria-pressed={star === s}
                      style={{
                        minWidth: '44px',
                        minHeight: '44px',
                        padding: '0 10px',
                        borderRadius: '8px',
                        border: `1px solid ${star === s ? '#0067f4' : '#cbd5e1'}`,
                        background: star === s ? '#eff6ff' : '#ffffff',
                        color: star === s ? '#0051c3' : '#334155',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {s} ★
                    </button>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor="rev-name" style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
                  Full Name *
                </label>
                <input
                  id="rev-name"
                  ref={nameInputRef}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, name: true }))}
                  aria-invalid={Boolean(nameErr)}
                  aria-describedby={nameErr ? 'rev-name-error' : undefined}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '16px' }}
                  required
                />
                {nameErr && <span id="rev-name-error" role="alert" style={{ fontSize: '12px', color: '#b91c1c' }}>{nameErr}</span>}
              </div>

              <div>
                <label htmlFor="rev-email" style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
                  Work Email *
                </label>
                <input
                  id="rev-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                  aria-invalid={Boolean(emailErr)}
                  aria-describedby={emailErr ? 'rev-email-error' : undefined}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '16px' }}
                  required
                />
                {emailErr && <span id="rev-email-error" role="alert" style={{ fontSize: '12px', color: '#b91c1c' }}>{emailErr}</span>}
              </div>

              <div>
                <label htmlFor="rev-company" style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
                  Company / Organization (Optional)
                </label>
                <input
                  id="rev-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '16px' }}
                />
              </div>

              <div>
                <label htmlFor="rev-comment" style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>
                  Review Feedback *
                </label>
                <textarea
                  id="rev-comment"
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, comment: true }))}
                  aria-invalid={Boolean(commentErr)}
                  aria-describedby={commentErr ? 'rev-comment-error' : undefined}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '16px' }}
                  required
                />
                {commentErr && <span id="rev-comment-error" role="alert" style={{ fontSize: '12px', color: '#b91c1c' }}>{commentErr}</span>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary"
                style={{ width: '100%', minHeight: '46px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Send size={15} aria-hidden="true" />
                <span>{submitting ? 'Submitting...' : 'Submit Review for Verification'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
