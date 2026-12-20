import { useState, useEffect, useCallback } from 'react'
import { useScrollAnimation } from '../hooks/useScrollAnimation'
import ResponsiveImage from './ResponsiveImage'
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles, CheckCircle2, ShieldCheck, Layers, Cpu, ShoppingBag, Activity, GraduationCap, Briefcase, ExternalLink, Globe } from 'lucide-react'
import './ProjectCards.css'

const projects = [
  {
    id: 1,
    name: 'SriERP Pro',
    category: 'Enterprise Software (ERP)',
    releaseType: 'Live Product',
    desc: 'A comprehensive Enterprise Resource Planning (ERP) platform managing HR, payroll, inventory, finance, attendance, customer management, and project workflows from one centralized dashboard.',
    techs: ['React.js', 'NestJS', 'PostgreSQL', 'Docker', 'AWS'],
    color: '#0067f4',
    initial: 'E',
    icon: Layers,
    liveUrl: 'https://vu-universe-360.vercel.app/',
    showcaseImg: '/srierp-admin-dashboard.png',
    metrics: ['Automated Payroll & HR', 'Real-Time Inventory', 'Sub-Second Analytics']
  },
  {
    id: 2,
    name: 'SmartAI Assistant',
    category: 'Artificial Intelligence',
    releaseType: 'Interactive Demo',
    desc: 'An AI-powered virtual assistant that answers customer queries, automates business workflows, summarizes documents, and integrates with websites, CRM, and ERP platforms to improve productivity.',
    techs: ['Python', 'FastAPI', 'OpenAI / Gemini', 'LangChain', 'Vector Database'],
    color: '#8b5cf6',
    initial: 'A',
    icon: Cpu,
    liveUrl: 'https://srivoratech-ai-virtual-assistant-workflow-automat.ai.studio/',
    showcaseImg: '/smartai-dashboard-overview.png',
    metrics: ['Context-Aware Semantic Search', 'Automated Workflows', 'Vector Search Engine']
  },
  {
    id: 3,
    name: 'ShopSphere Commerce',
    category: 'E-Commerce Platform',
    releaseType: 'Interactive Demo',
    desc: 'A modern e-commerce platform featuring secure payments, inventory management, order tracking, analytics, customer accounts, discount management, and an intuitive admin dashboard.',
    techs: ['Next.js', 'Node.js', 'MongoDB', 'Stripe / Razorpay', 'Cloudinary'],
    color: '#10b981',
    initial: 'S',
    icon: ShoppingBag,
    liveUrl: 'https://sritheeagle.github.io/e-commerce-/',
    showcaseImg: '/shopsphere-ecommerce-live.png',
    metrics: ['Stripe / Razorpay Sync', 'Bulk Order Tracking', 'Instant Checkout']
  },
  {
    id: 4,
    name: 'HealthConnect Healthcare',
    category: 'Healthcare Platform',
    releaseType: 'Prototype',
    desc: 'A digital healthcare solution enabling online appointment booking, electronic medical records, teleconsultation, prescription management, and patient-doctor communication in a secure environment.',
    techs: ['React.js', 'Node.js', 'MySQL', 'WebRTC', 'Firebase'],
    color: '#ec4899',
    initial: 'H',
    icon: Activity,
    liveUrl: 'https://papafoundation09-commits.github.io/hps/',
    showcaseImg: '/healthconnect-emr-dashboard.png',
    metrics: ['HD Teleconsultation', 'Encrypted E-Records', 'Real-Time Rx Sync']
  },
  {
    id: 5,
    name: 'EduVerse LMS',
    category: 'Education Platform',
    releaseType: 'Interactive Demo',
    desc: 'A cloud-native Learning Management System (LMS) for higher education, featuring structured course hierarchies, automated quiz engines, assignment grading, student progress analytics, and role-based JWT authentication.',
    techs: ['React.js', 'Node.js', 'MySQL', 'AWS S3', 'JWT Auth'],
    color: '#f59e0b',
    initial: 'E',
    icon: GraduationCap,
    liveUrl: 'https://srivoratech-lms-learningmanagement.ai.studio/',
    showcaseImg: '/srivoratech-lms-dashboard.png',
    metrics: ['Live Assessments', 'Progress Analytics', 'Cloud AWS S3 Storage']
  },
  {
    id: 6,
    name: 'ProjectFlow CRM',
    category: 'Business CRM & Project Management',
    releaseType: 'Prototype',
    desc: 'A customer relationship and project management platform with lead tracking, client communication, task assignment, milestone tracking, invoicing, team collaboration, and real-time reporting.',
    techs: ['React.js', 'Node.js', 'MongoDB', 'CSS3', 'REST APIs'],
    color: '#06b6d4',
    initial: 'P',
    icon: Briefcase,
    showcaseImg: '/projectflow-dashboard.png',
    metrics: ['Socket.IO Real-Time Chat', 'Automated Invoicing', 'Lead Pipeline Graph']
  },
  {
    id: 7,
    name: 'SriVora AI Autonomous Agents',
    category: 'Enterprise AI • Autonomous Agents',
    releaseType: 'Prototype Roadmap',
    desc: 'An upcoming autonomous multi-agent platform designed to orchestrate complex enterprise tasks, execute data pipelines, run automated software testing, and manage AI customer interactions.',
    techs: ['Python', 'LangGraph', 'FastAPI', 'DeepSeek-V3', 'Pinecone'],
    color: '#8b5cf6',
    initial: 'A',
    icon: Cpu,
    showcaseImg: '/srivora-agentic-dashboard.png',
    isUpcoming: true,
    statusTag: 'Upcoming Project (Q4 2026)',
    metrics: ['Multi-Agent Graph Orchestrator', 'Dynamic Agent Orchestration', 'Q4 2026 Expected Launch']
  },
  {
    id: 8,
    name: 'OmniChannel ERP Cloud',
    category: 'Enterprise Software • Cloud ERP',
    releaseType: 'Prototype Roadmap',
    desc: 'An upcoming cloud-native ERP platform built specifically for retail chains, franchise networks, and multi-location warehouses to unify point-of-sale (POS), inventory, and automated replenishment.',
    techs: ['Golang', 'React.js', 'Apache Kafka', 'PostgreSQL', 'Kubernetes'],
    color: '#0067f4',
    initial: 'O',
    icon: Layers,
    showcaseImg: '/omnichannel-erp-dashboard.png',
    isUpcoming: true,
    statusTag: 'Upcoming Project (Q4 2026)',
    metrics: ['Low-Latency POS Architecture', 'Kafka Event Streaming', 'Multi-Store Inventory']
  },
  {
    id: 9,
    name: 'FinTech PayShield Gateway v2',
    category: 'Fintech • Payments & Security',
    releaseType: 'Prototype Roadmap',
    desc: 'An upcoming payment gateway and fraud prevention platform with AI transaction risk scoring, multi-currency payouts, instant settlements, and chargeback protection.',
    techs: ['Next.js', 'Node.js', 'ClickHouse', 'Redis', 'Stripe Connect'],
    color: '#10b981',
    initial: 'F',
    icon: ShieldCheck,
    showcaseImg: '/payshield-fraud-dashboard.png',
    isUpcoming: true,
    statusTag: 'Upcoming Project (Q1 2027)',
    metrics: ['AI Fraud Risk Scoring', 'Multi-Currency Settlement', 'Heuristic Risk Analysis']
  }
]

const founderQuote = {
  name: 'Badisa Srikanth',
  role: 'Founder & CEO – SriVoraTech',
  text: '"Building innovative software and AI-powered solutions that empower businesses to grow, automate, and succeed in the digital era."',
  avatar: 'B'
}

function ProjectMockup({ project }) {
  const Icon = project.icon

  return (
    <div className="mockup-frame-box">
      <div className="browser-mock-wrapper">
        <div className="b-header">
          <div className="b-dots"><span /><span /><span /></div>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="b-url b-url--link"
              style={{ color: '#0067f4', fontWeight: 600, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              {project.liveUrl.replace('https://', '')} <ExternalLink size={11} />
            </a>
          ) : (
            <span className="b-url">srivoratech.in/products/{project.name.toLowerCase().replace(/\s+/g, '-')}</span>
          )}
          {project.isUpcoming && (
            <span className="b-upcoming-tag">🚀 Upcoming Project</span>
          )}
        </div>
        <div className="b-body">
          {project.showcaseImg ? (
            <div className="b-showcase-img-box" style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--color-gray-200)', marginBottom: '12px' }}>
              <ResponsiveImage
                src={project.showcaseImg}
                alt={`${project.name} Screenshot`}
                sizes="(max-width: 768px) 100vw, 520px"
                style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }}
              />
            </div>
          ) : (
            <div className="b-score-card" style={{ background: `${project.color}08`, borderColor: `${project.color}30` }}>
              <div className="b-project-icon-box" style={{ background: project.color, color: '#ffffff' }}>
                <Icon size={22} />
              </div>
              <span className="b-score-title" style={{ color: project.color }}>{project.category}</span>
              <strong className="b-score-val" style={{ color: '#0f172a' }}>{project.name}</strong>
            </div>
          )}

          <div className="b-tech-pills">
            {project.techs.map((tech) => (
              <span key={tech} className="b-tech-chip">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ProjectCards() {
  const [ref, isVisible] = useScrollAnimation()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isHovering, setIsHovering] = useState(false)
  const [isAutoPaused, setIsAutoPaused] = useState(false)
  const [touchStartX, setTouchStartX] = useState(null)
  const [touchEndX, setTouchEndX] = useState(null)

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % projects.length)
  }, [])

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + projects.length) % projects.length)
  }, [])

  const handleTouchStart = (e) => {
    setTouchStartX(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e) => {
    setTouchEndX(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return
    const distance = touchStartX - touchEndX
    if (distance > 45) {
      goNext()
    } else if (distance < -45) {
      goPrev()
    }
    setTouchStartX(null)
    setTouchEndX(null)
  }

  useEffect(() => {
    if (isHovering || isAutoPaused) return
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % projects.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [isHovering, isAutoPaused])

  const project = projects[currentIndex]

  return (
    <section ref={ref} className={`project-cards-section section animate-on-scroll ${isVisible ? 'visible' : ''}`} id="our-products">
      <div className="container">
        <div className="project-cards-header compact-spotlight-header">
          <div className="section-badge">
            <Sparkles size={14} />
            Product Spotlight
          </div>
          <h2 className="section-title">
            Interactive <span className="gradient-text">Platform Preview</span>
          </h2>
        </div>

        <div
          className="project-cards-stage-wrap"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="project-card-container glass-card">
            {/* Left Product Display */}
            <div className="project-card-left" style={{ background: `linear-gradient(135deg, ${project.color}10, ${project.color}25)` }}>
              <div className="project-tag-pill" style={{ background: project.color }}>
                {project.releaseType} • {project.category}
              </div>

              <ProjectMockup project={project} />

              <div className="project-metrics-row">
                {project.metrics.map((m) => (
                  <span key={m} className="metric-badge">
                    <CheckCircle2 size={13} style={{ color: project.color }} /> {m}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Product Info & Founder Quote */}
            <div className="project-card-right">
              <div className="chat-thread">
                <div className="chat-bubble chat-client">
                  <h3 className="project-feature-name" style={{ color: project.color }}>{project.name}</h3>
                  <p className="chat-text">{project.desc}</p>
                </div>

                <div className="chat-bubble chat-reply">
                  <p className="chat-text">{founderQuote.text}</p>
                </div>
              </div>

              <div className="person-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="person-avatar" style={{ background: '#0067f4' }}>
                    {founderQuote.avatar}
                  </div>
                  <div className="person-meta">
                    <strong className="person-name">{founderQuote.name}</strong>
                    <span className="person-role">{founderQuote.role}</span>
                  </div>
                </div>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-live-btn"
                  >
                    <Globe size={15} /> {project.releaseType === 'Live Product' ? 'Open Live Product' : project.releaseType === 'Prototype' ? 'Open Prototype' : 'Launch Interactive Demo'} <ExternalLink size={15} />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="project-controls-bar">
            <button type="button" className="nav-arrow-btn" onClick={goPrev} aria-label="Previous product">
              <ChevronLeft size={20} />
            </button>

            <div className="slide-counter">
              <strong>0{currentIndex + 1}</strong> / <span>0{projects.length}</span>
            </div>

            <button
              type="button"
              className="nav-pause-btn"
              onClick={() => setIsAutoPaused((prev) => !prev)}
              aria-pressed={isAutoPaused}
              aria-label={isAutoPaused ? 'Play product spotlight carousel' : 'Pause product spotlight carousel'}
            >
              {isAutoPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
              <span>{isAutoPaused ? 'Play' : 'Pause'}</span>
            </button>

            <button type="button" className="nav-arrow-btn" onClick={goNext} aria-label="Next product">
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Interactive Dot Pagination */}
          <div className="project-dots-row" role="tablist" aria-label="Featured solutions pagination">
            {projects.map((p, idx) => (
              <button
                key={p.id}
                className={`project-dot-btn ${idx === currentIndex ? 'active' : ''}`}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`View ${p.name}`}
                aria-selected={idx === currentIndex}
                role="tab"
                style={{ '--dot-color': p.color }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
