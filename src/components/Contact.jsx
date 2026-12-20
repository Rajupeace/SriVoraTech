import { useState, useEffect, useMemo } from 'react'
import { ArrowRight, Sparkles, CheckCircle2, AlertCircle, Mail, User, Building2, Phone as PhoneIcon, MessageSquareText, Wallet, Calendar } from 'lucide-react'
import { submitToSheet } from '../utils/submitToSheet'
import { COMPANY } from '../config/company'
import { PRICING_POLICY } from '../data/siteCatalog'
import './Contact.css'

export default function Contact() {
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submittedEnquiryId, setSubmittedEnquiryId] = useState('')
  const [serverError, setServerError] = useState('')
  const [touched, setTouched] = useState({})

  const bookingUrlRaw = (import.meta.env.VITE_CAL_BOOKING_URL || '').trim()
  const calBookingUrl = /^https?:\/\//i.test(bookingUrlRaw) ? bookingUrlRaw : ''

  const [clientForm, setClientForm] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    budget: '',
    message: '',
    _gotcha: '',
  })

  useEffect(() => {
    const handlePopulate = (e) => {
      const { message, budget } = e.detail || {}
      setClientForm((prev) => ({
        ...prev,
        message: message || prev.message,
        budget: budget || prev.budget
      }))
    }

    window.addEventListener('svt_populate_estimate', handlePopulate)
    return () => window.removeEventListener('svt_populate_estimate', handlePopulate)
  }, [])

  const validations = useMemo(() => ({
    name: {
      valid: clientForm.name.trim().length >= 2,
      message: 'Name must be at least 2 characters.',
    },
    email: {
      valid: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(clientForm.email.trim()),
      message: 'Enter a valid email address.',
    },
    company: {
      valid: clientForm.company.trim().length >= 1,
      message: 'Company or startup name is required.',
    },
    phone: {
      valid: clientForm.phone.trim().length === 0 || /^[+\d\s()-]{7,20}$/.test(clientForm.phone.trim()),
      message: 'Enter a valid phone number or leave blank.',
    },
    budget: {
      valid: clientForm.budget.length > 0,
      message: 'Please select an estimated INR budget range.',
    },
    message: {
      valid: clientForm.message.trim().length >= 10,
      message: 'Please describe your requirements (at least 10 characters).',
    },
  }), [clientForm])

  const allValid = Object.values(validations).every((v) => v.valid)

  const handleClientChange = (e) => {
    const { name, value } = e.target
    setClientForm((prev) => ({ ...prev, [name]: value }))
    if (serverError) setServerError('')
  }

  const handleBlur = (fieldName) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }))
  }

  const handleClientSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const allTouched = {}
    Object.keys(validations).forEach((k) => { allTouched[k] = true })
    setTouched(allTouched)

    if (!allValid) return

    setSubmitting(true)

    try {
      const payload = {
        name: clientForm.name.trim(),
        fullName: clientForm.name.trim(),
        email: clientForm.email.trim(),
        company: clientForm.company.trim(),
        phone: clientForm.phone.trim(),
        budget: clientForm.budget,
        message: clientForm.message.trim(),
        _gotcha: clientForm._gotcha || undefined,
      }

      const res = await submitToSheet('contact', payload)

      if (res.success) {
        setSubmitted(true)
        setSubmittedEnquiryId(res.enquiryId || '')
        setClientForm({
          name: '',
          email: '',
          company: '',
          phone: '',
          budget: '',
          message: '',
          _gotcha: '',
        })
        setTouched({})
      } else {
        setServerError(res.error || `Unable to submit enquiry. Please try again or email ${COMPANY.contactEmail} directly.`)
      }
    } catch {
      setServerError(`An unexpected error occurred. Please try again or email ${COMPANY.contactEmail}.`)
    } finally {
      setSubmitting(false)
    }
  }

  const renderFieldStatus = (fieldName) => {
    if (!touched[fieldName]) return null
    const v = validations[fieldName]
    if (v.valid) {
      return (
        <span className="field-valid-group" aria-label="Valid input">
          <CheckCircle2 size={14} className="field-valid-icon" aria-hidden="true" />
        </span>
      )
    }
    return (
      <span id={`contact-${fieldName}-error`} className="field-error-group" role="alert">
        <AlertCircle size={13} className="field-error-icon" aria-hidden="true" />
        <span className="field-error-msg">{v.message}</span>
      </span>
    )
  }

  const invalidProps = (fieldName) => {
    const isBad = Boolean(touched[fieldName] && !validations[fieldName].valid)
    return {
      'aria-invalid': isBad,
      'aria-describedby': isBad ? `contact-${fieldName}-error` : undefined
    }
  }

  return (
    <section className="contact section" id="contact" aria-labelledby="contact-heading">
      <div className="container">
        <div className="contact-header">
          <div className="contact-badge">
            <Sparkles size={14} aria-hidden="true" />
            <span>Discovery Call Request</span>
          </div>
          <h2 id="contact-heading" tabIndex={-1} className="section-title">
            Start Your Project With <span className="gradient-text">SriVoraTech</span>
          </h2>
          <p className="section-subtitle">
            {PRICING_POLICY.summaryShort}. Submit your goals below and our team will contact you within 24 hours to arrange a discovery call.
          </p>
        </div>

        <div className="contact-wrapper">
          <div className="form-container">
            {submitted ? (
              <div
                className="success-message animate-pop"
                role="status"
                aria-live="polite"
                style={{ padding: '36px 24px', textAlign: 'center' }}
              >
                <CheckCircle2 size={40} style={{ color: '#10b981', margin: '0 auto 16px' }} aria-hidden="true" />
                <h3 style={{ fontSize: '22px', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                  Discovery Call Request Received
                </h3>
                <p style={{ color: '#475569', fontSize: '15px', lineHeight: 1.6, maxWidth: '480px', margin: '0 auto 16px' }}>
                  Our engineering team will review your requirements and contact you within 24 hours to arrange a discovery call time.
                </p>
                {submittedEnquiryId && (
                  <p style={{ marginBottom: '16px' }}>
                    <span style={{ display: 'inline-block', padding: '6px 14px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '12.5px', fontFamily: 'monospace', color: '#334155' }}>
                      Reference: {submittedEnquiryId}
                    </span>
                  </p>
                )}
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setSubmitted(false)}
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleClientSubmit} className="application-form" noValidate>
                <input
                  type="text"
                  name="_gotcha"
                  value={clientForm._gotcha || ''}
                  onChange={handleClientChange}
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <div aria-live="polite">
                  {serverError && (
                    <div
                      role="alert"
                      style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px 16px', color: '#b91c1c', fontSize: '13.5px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <AlertCircle size={16} style={{ flexShrink: 0 }} aria-hidden="true" />
                      <span>{serverError}</span>
                    </div>
                  )}
                </div>

                <div className="form-row">
                  <div className={`form-group ${touched.name ? (validations.name.valid ? 'valid' : 'invalid') : ''}`}>
                    <label htmlFor="contact-name"><User size={13} aria-hidden="true" /> Full Name *</label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      value={clientForm.name}
                      onChange={handleClientChange}
                      onBlur={() => handleBlur('name')}
                      placeholder="e.g. Alex Morgan"
                      required
                      {...invalidProps('name')}
                    />
                    {renderFieldStatus('name')}
                  </div>

                  <div className={`form-group ${touched.email ? (validations.email.valid ? 'valid' : 'invalid') : ''}`}>
                    <label htmlFor="contact-email"><Mail size={13} aria-hidden="true" /> Official Email *</label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      value={clientForm.email}
                      onChange={handleClientChange}
                      onBlur={() => handleBlur('email')}
                      placeholder="alex@company.com"
                      required
                      {...invalidProps('email')}
                    />
                    {renderFieldStatus('email')}
                  </div>
                </div>

                <div className="form-row">
                  <div className={`form-group ${touched.company ? (validations.company.valid ? 'valid' : 'invalid') : ''}`}>
                    <label htmlFor="contact-company"><Building2 size={13} aria-hidden="true" /> Company / Startup *</label>
                    <input
                      id="contact-company"
                      type="text"
                      name="company"
                      value={clientForm.company}
                      onChange={handleClientChange}
                      onBlur={() => handleBlur('company')}
                      placeholder="e.g. Acme Corp or Seed Startup"
                      required
                      {...invalidProps('company')}
                    />
                    {renderFieldStatus('company')}
                  </div>

                  <div className={`form-group ${touched.phone ? (validations.phone.valid ? 'valid' : 'invalid') : ''}`}>
                    <label htmlFor="contact-phone"><PhoneIcon size={13} aria-hidden="true" /> Phone / WhatsApp (Optional)</label>
                    <input
                      id="contact-phone"
                      type="tel"
                      name="phone"
                      value={clientForm.phone}
                      onChange={handleClientChange}
                      onBlur={() => handleBlur('phone')}
                      placeholder="+91 90000 00000"
                      {...invalidProps('phone')}
                    />
                    {renderFieldStatus('phone')}
                  </div>
                </div>

                <div className={`form-group ${touched.budget ? (validations.budget.valid ? 'valid' : 'invalid') : ''}`}>
                  <label htmlFor="contact-budget"><Wallet size={13} aria-hidden="true" /> Estimated Project Scope / Budget (INR) *</label>
                  <select
                    id="contact-budget"
                    name="budget"
                    value={clientForm.budget}
                    onChange={handleClientChange}
                    onBlur={() => handleBlur('budget')}
                    required
                    {...invalidProps('budget')}
                  >
                    <option value="">Select scope or INR budget range...</option>
                    {PRICING_POLICY.budgetTiers.map((tier) => (
                      <option key={tier.value} value={tier.value}>
                        {tier.label}
                      </option>
                    ))}
                  </select>
                  {renderFieldStatus('budget')}
                </div>

                <div className={`form-group ${touched.message ? (validations.message.valid ? 'valid' : 'invalid') : ''}`}>
                  <label htmlFor="contact-message"><MessageSquareText size={13} aria-hidden="true" /> Project Requirements &amp; Goals *</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={clientForm.message}
                    onChange={handleClientChange}
                    onBlur={() => handleBlur('message')}
                    placeholder="Tell us about the product you want to build, target launch timeline, and key integrations..."
                    required
                    {...invalidProps('message')}
                  />
                  {renderFieldStatus('message')}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary submit-btn"
                  style={{ width: '100%', minHeight: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <span>{submitting ? 'Submitting Request...' : 'Request a Discovery Call'}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                {calBookingUrl && (
                  <a
                    href={calBookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary-light"
                    style={{ width: '100%', marginTop: '10px', minHeight: '46px' }}
                  >
                    <Calendar size={16} aria-hidden="true" /> Book a 15-Min Slot
                  </a>
                )}
                <p className="contact-form-note">
                  {PRICING_POLICY.summaryFull}
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
