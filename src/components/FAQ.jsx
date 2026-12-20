import { useState } from 'react'
import StructuredData from './StructuredData'
import { generateFAQSchema } from '../lib/seo'
import { HOMEPAGE_FAQS } from '../data/siteCatalog'
import { ChevronDown } from 'lucide-react'
import './FAQ.css'

export default function FAQ({ includeSchema = false }) {
  const [openIndex, setOpenIndex] = useState(0)

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? null : idx))
  }

  return (
    <section className="faq section" id="faq" aria-labelledby="faq-heading">
      {includeSchema && (
        <StructuredData
          data={generateFAQSchema(HOMEPAGE_FAQS.map((f) => ({ q: f.question, a: f.answer })))}
        />
      )}
      <div className="container">
        <div className="faq-header-center">
          <span className="section-eyebrow">Quick Answers</span>
          <h2 id="faq-heading" className="section-title">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
          <p className="section-subtitle">
            Clear answers on INR sprint pricing, timelines, intellectual property, and Hyderabad/remote collaboration.
          </p>
        </div>

        <div className="faq-list">
          {HOMEPAGE_FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx
            const btnId = `faq-btn-${faq.id}`
            const panelId = `faq-panel-${faq.id}`

            return (
              <div key={faq.id} className={`faq-item glass-card ${isOpen ? 'open' : ''}`}>
                <button
                  id={btnId}
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(idx)}
                >
                  <span className="faq-question">{faq.question}</span>
                  <span className={`faq-chevron ${isOpen ? 'rotated' : ''}`} aria-hidden="true">
                    <ChevronDown size={20} />
                  </span>
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  hidden={!isOpen}
                  className="faq-answer"
                >
                  <p>{faq.answer}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
