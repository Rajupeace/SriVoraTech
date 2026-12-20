import { useState, useRef, useEffect } from 'react'
import { Bot, X, Send } from 'lucide-react'
import './AIChatWidget.css'

const initialMessages = [
  {
    sender: 'ai',
    text: "Hi there! I'm the SriVoraAI FAQ Assistant. Select a quick topic or ask a common question about delivery sprints, tech stack, pricing, or IP ownership!",
  },
]

const quickPrompts = [
  '⚡ What is your turnaround time?',
  '💰 How much does a project cost?',
  '🛡️ Who owns the code & IP?',
  '🚀 How do we get started?',
]

const aiAnswers = {
  '⚡ What is your turnaround time?':
    'We build production-grade MVPs in 2–4 weeks! Full web applications take 6–8 weeks, with live staging previews every week.',
  '💰 How much does a project cost?':
    'Projects range from ₹50k for specialized MVPs up to ₹5L–10L+ for enterprise ERPs & platforms. Try our 60s Project Estimator tool on this page for a custom estimate!',
  '🛡️ Who owns the code & IP?':
    'You retain 100% full copyright ownership of all source code, Figma design systems, credentials, and IP rights upon completion.',
  '🚀 How do we get started?':
    'Click "Request a Discovery Call" to submit your project details in the enquiry form—our team will contact you within 24 hours to arrange a convenient time!',
}

export default function AIChatWidget({ isOpen: controlledIsOpen, onToggle }) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = typeof controlledIsOpen === 'boolean'
  const isOpen = isControlled ? controlledIsOpen : internalOpen

  const setOpen = (next) => {
    if (onToggle) onToggle(next)
    if (!isControlled) setInternalOpen(next)
  }

  const [messages, setMessages] = useState(initialMessages)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const chatEndRef = useRef(null)
  const triggerRef = useRef(null)
  const inputRef = useRef(null)
  const wasOpenRef = useRef(false)

  const scrollToBottom = () => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    chatEndRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    if (isOpen) {
      scrollToBottom()
      requestAnimationFrame(() => inputRef.current?.focus())
    } else if (wasOpenRef.current) {
      triggerRef.current?.focus()
    }
    wasOpenRef.current = isOpen
  }, [isOpen])

  useEffect(() => {
    if (isOpen) scrollToBottom()
  }, [messages, isTyping, isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const handleSend = (textToSend) => {
    const text = textToSend || input
    if (!text.trim()) return

    const userMsg = { sender: 'user', text }
    setMessages((prev) => [...prev, userMsg])
    if (!textToSend) setInput('')

    setIsTyping(true)

    setTimeout(() => {
      const aiText = aiAnswers[text] ||
        'Thanks for your question! We specialize in React, Next.js, Python AI, and mobile app engineering. Click "Request a Discovery Call" to send your enquiry and our team will contact you to arrange a time.'

      setMessages((prev) => [...prev, { sender: 'ai', text: aiText }])
      setIsTyping(false)
    }, 150)
  }

  return (
    <div className="ai-chat-container">
      {isOpen && (
        <div
          className="ai-chat-window panel-pop-up"
          role="dialog"
          aria-label="SriVoraAI FAQ Assistant"
        >
          <div className="ai-chat-header">
            <div className="ai-header-left">
              <div className="ai-avatar-badge">
                <Bot size={18} />
              </div>
              <div className="ai-header-text">
                <strong>SriVoraAI FAQ Assistant</strong>
                <span className="online-status">● Curated Instant Answers</span>
              </div>
            </div>
            <button
              type="button"
              className="ai-close-btn"
              onClick={() => setOpen(false)}
              aria-label="Close SriVoraAI FAQ Assistant"
            >
              <X size={16} />
            </button>
          </div>

          <div className="ai-chat-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`chat-row ${m.sender === 'user' ? 'row-user' : 'row-ai'}`}>
                <div className={`chat-bubble-ai ${m.sender === 'user' ? 'bubble-user' : 'bubble-ai'}`}>
                  {m.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="chat-row row-ai">
                <div className="chat-bubble-ai bubble-ai typing-bubble">
                  <span className="dot-typing" />
                  <span className="dot-typing" />
                  <span className="dot-typing" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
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

          <form
            className="ai-chat-input-row"
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
          >
            <input
              ref={inputRef}
              type="text"
              placeholder="Ask SriVoraAI a question..."
              aria-label="Ask SriVoraAI a question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="ai-send-btn" disabled={!input.trim()} aria-label="Send message">
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        className={`ai-chat-trigger-btn ${isOpen ? 'active' : ''}`}
        onClick={() => setOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close SriVoraAI FAQ Assistant' : 'Open SriVoraAI FAQ Assistant'}
        title="SriVoraAI FAQ Assistant"
      >
        {isOpen ? <X size={17} /> : <Bot size={17} />}
        <span className="trigger-text-full">Ask FAQ AI</span>
        <span className="trigger-text-compact">FAQ</span>
      </button>
    </div>
  )
}
