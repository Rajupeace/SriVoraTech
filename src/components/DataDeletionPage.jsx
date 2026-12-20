import React from 'react'
import SEO from './SEO'
import { ArrowLeft, Mail, Trash2, ShieldCheck, CheckCircle2, AlertTriangle, FileText, Lock, Clock } from 'lucide-react'
import { COMPANY_CONFIG } from '../config/company'

export default function DataDeletionPage({ onBack, onNavigate }) {
  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '110px 24px 100px', color: 'var(--color-text-primary, #1e293b)' }}>
      <SEO
        pathname="/data-deletion"
        title="User Data Deletion Instructions | SriVoraTech"
        description="Official instructions on requesting deletion of personal information, WhatsApp conversation data, and customer records from SriVoraTech systems."
        breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Data Deletion', url: '/data-deletion' }]}
      />

      <div style={{ marginBottom: '32px' }}>
        <button
          onClick={onBack || (() => window.history.back())}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#ffffff', border: '1px solid var(--color-gray-200, #e2e8f0)', borderRadius: '8px', color: 'var(--color-text-primary, #1e293b)', cursor: 'pointer', fontSize: '13.5px', fontWeight: '600', marginBottom: '24px', boxShadow: '0 2px 6px rgba(0,0,0,0.04)' }}
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '999px', color: '#dc2626', fontSize: '12px', fontWeight: '700', marginBottom: '14px' }}>
          <Trash2 size={14} /> Data Protection &amp; Deletion Policy • Updated: December 2026
        </div>

        <h1 style={{ fontSize: '2.8rem', fontWeight: '800', margin: '8px 0 16px', color: 'var(--color-text-heading, #0f172a)', letterSpacing: '-0.02em' }}>
          User Data Deletion Instructions
        </h1>
        <p style={{ color: 'var(--color-text-secondary, #475569)', fontSize: '1.1rem', lineHeight: '1.7' }}>
          In accordance with global data protection principles and Meta WhatsApp Cloud API developer policies, <strong>{COMPANY_CONFIG.legalName}</strong> provides a direct, transparent mechanism for users to request the permanent deletion of their personal information and WhatsApp conversation records.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', background: '#ffffff', border: '1px solid var(--color-gray-200, #e2e8f0)', borderRadius: '16px', padding: '36px', boxShadow: '0 4px 24px rgba(15, 23, 42, 0.05)' }}>
        
        {/* Section 1: Types of Data Subject to Deletion */}
        <section>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--color-text-heading, #0f172a)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={20} color="#0067f4" /> 1. Data Subject to Deletion
          </h2>
          <p style={{ color: 'var(--color-text-primary, #334155)', lineHeight: '1.7', fontSize: '14.5px' }}>
            You may request complete erasure of any data collected during your website interactions or conversations with our SriVoraTech WhatsApp AI Assistant, including:
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary, #475569)', fontSize: '14px' }}>
              <CheckCircle2 size={16} color="#10b981" /> WhatsApp phone number and profile identifiers
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary, #475569)', fontSize: '14px' }}>
              <CheckCircle2 size={16} color="#10b981" /> Lead records, business names, project requirements, and estimated budgets
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary, #475569)', fontSize: '14px' }}>
              <CheckCircle2 size={16} color="#10b981" /> Conversation session memory and service selections stored in our application databases
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary, #475569)', fontSize: '14px' }}>
              <CheckCircle2 size={16} color="#10b981" /> Contact form submissions and discovery call requests
            </li>
          </ul>
        </section>

        {/* Section 2: Step-by-Step Deletion Procedure */}
        <section>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--color-text-heading, #0f172a)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Clock size={20} color="#0067f4" /> 2. How to Request Deletion
          </h2>
          <p style={{ color: 'var(--color-text-primary, #334155)', lineHeight: '1.7', fontSize: '14.5px' }}>
            To initiate a data deletion request, please submit an email from your verified address or mention your verified phone number:
          </p>
          <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', margin: '14px 0' }}>
            <p style={{ color: '#0f172a', fontWeight: '600', fontSize: '15px', marginBottom: '8px' }}>
              Send an email to: <a href={`mailto:${COMPANY_CONFIG.email.support}`} style={{ color: '#0067f4' }}>{COMPANY_CONFIG.email.support}</a>
            </p>
            <p style={{ color: '#475569', fontSize: '14px', margin: '0 0 8px 0' }}>
              <strong>Subject:</strong> Data Deletion Request - [Your Phone Number or Name]
            </p>
            <p style={{ color: '#475569', fontSize: '14px', margin: 0 }}>
              <strong>Body:</strong> Please include your full name, the WhatsApp phone number used to message SriVoraTech, and a statement requesting the permanent deletion of your customer information.
            </p>
          </div>
        </section>

        {/* Section 3: Identity Verification & Processing SLA */}
        <section>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--color-text-heading, #0f172a)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={20} color="#0067f4" /> 3. Verification &amp; Processing Procedure
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: '10px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: 'var(--color-text-secondary, #475569)', fontSize: '14px' }}>
              <span style={{ fontWeight: '700', color: '#0067f4' }}>A.</span>
              <span><strong>Identity Verification:</strong> To protect customer privacy against unauthorized impersonation, our team will confirm ownership of the requesting phone number via a short verification message or return email.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: 'var(--color-text-secondary, #475569)', fontSize: '14px' }}>
              <span style={{ fontWeight: '700', color: '#0067f4' }}>B.</span>
              <span><strong>Permanent Purge:</strong> Upon confirmation, all matching lead records, requirements, and conversation states are permanently deleted from our application databases and backend application logs.</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: 'var(--color-text-secondary, #475569)', fontSize: '14px' }}>
              <span style={{ fontWeight: '700', color: '#0067f4' }}>C.</span>
              <span><strong>Confirmation Notice:</strong> An official written confirmation of deletion will be issued to your email within standard administrative turnaround (typically within 48 to 72 business hours).</span>
            </li>
          </ul>
        </section>

        {/* Section 4: Legal Retention Exceptions */}
        <section>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--color-text-heading, #0f172a)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle size={20} color="#f59e0b" /> 4. Applicable Legal Retention Exceptions
          </h2>
          <p style={{ color: 'var(--color-text-primary, #334155)', lineHeight: '1.7', fontSize: '14.5px' }}>
            While conversational records and active marketing leads will be immediately expunged, certain records may be retained strictly where required by applicable statutory laws:
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '10px 0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary, #475569)', fontSize: '14px' }}>
              <CheckCircle2 size={16} color="#64748b" /> Tax, accounting, and commercial financial transaction records required under Indian financial regulations.
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary, #475569)', fontSize: '14px' }}>
              <CheckCircle2 size={16} color="#64748b" /> Mutually executed Master Service Agreements (MSA) or Statements of Work (SOW).
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary, #475569)', fontSize: '14px' }}>
              <CheckCircle2 size={16} color="#64748b" /> Records necessary to demonstrate regulatory compliance or resolve ongoing legal disputes.
            </li>
          </ul>
        </section>

        {/* Section 5: Contact Information */}
        <section style={{ borderTop: '1px solid var(--color-gray-200, #e2e8f0)', paddingTop: '20px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--color-text-heading, #0f172a)', marginBottom: '8px' }}>
            Data Protection Officer &amp; Executive Contact
          </h2>
          <div style={{ background: '#f0f7ff', borderLeft: '4px solid #0067f4', padding: '14px 18px', borderRadius: '4px' }}>
            <p style={{ margin: 0, fontSize: '14px', color: '#1e3a8a' }}>
              <strong>Founder &amp; CEO:</strong> Srikanth Badisa<br />
              <strong>Direct Email:</strong> <a href="mailto:srikanth@srivoratech.in" style={{ color: '#0067f4', fontWeight: '600' }}>srikanth@srivoratech.in</a><br />
              <strong>Company:</strong> SriVoraTech Technologies, Hyderabad, India<br />
              <strong>Website:</strong> <a href="https://www.srivoratech.in/" target="_blank" rel="noreferrer" style={{ color: '#0067f4' }}>https://www.srivoratech.in</a>
            </p>
          </div>
        </section>

      </div>
    </div>
  )
}
