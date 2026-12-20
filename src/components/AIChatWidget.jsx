import { useState, useRef, useEffect } from 'react'
import { MessageSquare, X, Send, ArrowRight } from 'lucide-react'
import { PRICING_POLICY } from '../data/siteCatalog'
import { useDialogA11y } from '../hooks/useDialogA11y'
import './AIChatWidget.css'

const initialMessages = [
  {
    sender: 'ai',
    text: "Welcome! I'm the SriVoraAI FAQ Assistant (scripted instant answers). Pick a topic or ask about sprints, INR pricing, tech stack, or discovery calls."
  }
]

const quickPrompts = [
  'What is your turnaround time?',
  'How much does a project cost?',
  'Who owns the code and IP?',
  'How do we start a discovery call?'
]

const faqResponses = {
  'What is your turnaround time?':
    'Focused MVP sprints ship in 2–4 weeks. Full web and mobile applications take 6–8 weeks with weekly staging demos.',
  'How much does a project cost?': PRICING_POLICY.summaryFull,
  'Who owns the code and IP?':
    'You retain 100% ownership of all source code, Git repositories, Figma designs, and IP rights upon milestone completion.',
  'How do we start a discovery call?':
    'Open the Contact form via "Request a Discovery Call" and our engineering team will contact you within 24 hours to arrange a call time.'
}

export default function AIChatWidget({ onNavigate }) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState(initialMessages)
  const [input, setInput] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const chatEndRef = useRef(null)
  const inputRef = useRef(null)
  const triggerRef = useRef(null)

  const { dialogRef } = useDialogA11y({
    isOpen,
    onClose: () => setIsOpen(false),
    initialFocusRef: inputRef,
    returnFocusRef: triggerRef,
    lockScroll: typeof window !== 'undefined' && window.innerWidth <= 768
  })

  useEffect(() => {
    if (!isOpen) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    chatEndRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  }, [messages, isOpen])

  const matchAnswer = (raw) => {
    if (faqResponses[raw]) return faqResponses[raw]
    const lower = raw.toLowerCase()
    if (/price|cost|budget|inr|rupee|quote/.test(lower)) return faqResponses['How much does a project cost?']
    if (/time|week|fast|sprint|turnaround/.test(lower)) return faqResponses['What is your turnaround time?']
    if (/ip|code|owner|copyright/.test(lower)) return faqResponses['Who owns the code and IP?']
    if (/call|contact|book|start|hire/.test(lower)) return faqResponses['How do we start a discovery call?']
    return `Here is our quick summary: ${PRICING_POLICY.summaryShort}. For tailored architecture guidance, click "Request a Discovery Call" below.`
  }

  const handleSend = (textToSend) => {
    const text = (textToSend || input).trim()
    if (!text) return
    const answer = matchAnswer(text)
    setMessages((prev) => [...prev, { sender: 'user', text }, { sender: 'ai', text: answer }])
    setStatusMessage(`FAQ reply: ${answer}`)
    if (!textToSend) setInput('')
  }

  const handleGoTo = (path) => {
    setIsOpen(false)
    onNavigate?.(path)
  }

  return (
    <div className="ai-chat-floating-root">
      {isOpen && (
        <div
          ref={dialogRef}
          className="ai-chat-window panel-pop-up"
          role="dialog"
          aria-modal="true"
          aria-labelledby="faq-assistant-title"
        >
          <div className="ai-chat-header">
            <div className="ai-header-text">
              <strong id="faq-assistant-title">SriVoraAI FAQ Assistant</strong>
              <span className="online-status">Scripted Instant FAQ · Not Live LLM</span>
            </div>
            <button
              type="button"
              className="ai-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close FAQ Assistant"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="ai-chat-messages" aria-live="polite">
            {messages.map((m, idx) => (
              <div key={idx} className={`chat-row ${m.sender === 'user' ? 'row-user' : 'row-ai'}`}>
                <div className={`chat-bubble-ai ${m.sender === 'user' ? 'bubble-user' : 'bubble-ai'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="sr-only" aria-live="polite">
            {statusMessage}
          </div>

          <div className="ai-quick-prompts">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="prompt-chip"
                onClick={() => handleSend(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="ai-dialog-actions">
            <button
              type="button"
              className="ai-action-link"
              onClick={() => handleGoTo('/pricing')}
            >
              Cost Estimator
            </button>
            <button
              type="button"
              className="ai-action-cta"
              onClick={() => handleGoTo('/#contact')}
            >
              Request a Discovery Call <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

          <form
            className="ai-chat-input-row"
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
          >
            <label htmlFor="faq-assistant-input" className="sr-only">
              Ask a scripted FAQ question
            </label>
            <input
              id="faq-assistant-input"
              ref={inputRef}
              type="text"
              placeholder="Ask about cost, timelines, or IP..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="ai-send-btn" disabled={!input.trim()} aria-label="Send question">
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        className={`ai-chat-trigger-btn ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close SriVoraAI FAQ Assistant' : 'Open SriVoraAI FAQ Assistant'}
      >
        {isOpen ? <X size={18} aria-hidden="true" /> : <MessageSquare size={18} aria-hidden="true" />}
        <span>{isOpen ? 'Close FAQ' : 'FAQ Assistant'}</span>
      </button>
    </div>
  )
}
