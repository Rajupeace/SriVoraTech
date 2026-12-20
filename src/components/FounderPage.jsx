import { useState } from 'react'
import SEO from './SEO'
import StructuredData from './StructuredData'
import { generateFounderPageSchemas } from '../lib/seo'
import { jumpToSection } from '../utils/scrollToAnchor'
import srikanthPhoto from '../assets/badisa_srikanth.jpg'
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Linkedin,
  Mail,
  ArrowRight,
  ChevronRight,
  Cpu,
  Code2,
  Smartphone,
  Cloud,
  Layout,
  Zap,
  Target,
  Compass,
  MessageSquare,
  HelpCircle,
  PhoneCall,
  Globe,
  Briefcase,
  Building2
} from 'lucide-react'
import './FounderPage.css'

export default function FounderPage({ onNavigate }) {
  const [openFaq, setOpenFaq] = useState(null)
  const schemas = generateFounderPageSchemas()

  const expertiseList = [
    {
      title: 'Artificial Intelligence',
      desc: 'Designing LLM assistants, custom RAG pipelines, and workflow automation integrated with enterprise tools.',
      icon: Cpu,
      color: '#0067f4'
    },
    {
      title: 'Software Engineering',
      desc: 'Architecting fault-tolerant web backends, clean microservices, and ACID-compliant database systems.',
      icon: Code2,
      color: '#2563eb'
    },
    {
      title: 'Web Development',
      desc: 'Building fast, responsive platforms with React.js, Next.js, Node.js, and modern edge infrastructure.',
      icon: Globe,
      color: '#4f46e5'
    },
    {
      title: 'Mobile App Development',
      desc: 'Delivering cross-platform iOS and Android apps with React Native, Flutter, and secure cloud APIs.',
      icon: Smartphone,
      color: '#0284c7'
    },
    {
      title: 'Cloud Computing',
      desc: 'Configuring AWS, Azure, and GCP deployments, CI/CD pipelines, containers, and security monitoring.',
      icon: Cloud,
      color: '#059669'
    },
    {
      title: 'UI/UX Design',
      desc: 'Creating accessible component systems, interactive prototypes, and clear customer product flows.',
      icon: Layout,
      color: '#0369a1'
    },
    {
      title: 'Business Automation',
      desc: 'Connecting ERP workflows, CRM pipelines, and internal reporting tools to eliminate manual bottlenecks.',
      icon: Zap,
      color: '#0067f4'
    },
    {
      title: 'Digital Transformation',
      desc: 'Guiding startups and established teams from legacy tooling to maintainable modern architecture.',
      icon: Compass,
      color: '#1d4ed8'
    }
  ]

  const faqs = [
    {
      q: 'What is Badisa Srikanth’s role at SriVoraTech?',
      a: 'As Founder & CEO, Badisa Srikanth oversees product strategy, system architecture, security standards, and engineering execution across custom software, AI, and cloud engagements.'
    },
    {
      q: 'What areas of engineering does he focus on?',
      a: 'His primary focus spans full-stack TypeScript/React/Node.js systems, applied AI workflows (LLMs and RAG), cloud deployment automation, and maintainable API design.'
    },
    {
      q: 'What is SriVoraTech’s delivery model for client projects?',
      a: 'Clients receive fixed-scope milestone roadmaps, weekly staging previews, automated test coverage, security hardening, and 100% source code ownership upon completion.'
    },
    {
      q: 'How can businesses contact Badisa Srikanth directly?',
      a: 'You can message him via LinkedIn, email srikanth@srivoratech.in, or request a discovery call through the consultation form to arrange a time.'
    }
  ]

  const handleNav = (e, path) => {
    if (e) e.preventDefault()
    if (onNavigate) {
      onNavigate(path)
    } else {
      window.location.href = path
    }
  }

  const handleConnectClick = (e) => {
    e.preventDefault()
    jumpToSection('founder-contact')
  }

  return (
    <div className="founder-page-container">
      <SEO pathname="/founder" />
      {schemas.map((s, idx) => (
        <StructuredData key={idx} data={s} />
      ))}

      {/* Hero Header Section */}
      <section className="founder-hero-section">
        <div className="container">
          <nav className="founder-breadcrumb" aria-label="Breadcrumb">
            <a href="/" onClick={(e) => handleNav(e, '/')} className="breadcrumb-link">Home</a>
            <ChevronRight size={14} className="breadcrumb-sep" aria-hidden="true" />
            <a href="/about" onClick={(e) => handleNav(e, '/about')} className="breadcrumb-link">About Us</a>
            <ChevronRight size={14} className="breadcrumb-sep" aria-hidden="true" />
            <span className="breadcrumb-current" aria-current="page">Founder Profile</span>
          </nav>

          <div className="founder-hero-grid">
            {/* Left Portrait Column */}
            <div className="founder-image-col">
              <div className="founder-image-card">
                <div className="founder-image-wrapper">
                  <img
                    src={srikanthPhoto}
                    alt="Badisa Srikanth - Founder & CEO of SriVoraTech"
                    title="Badisa Srikanth - Founder & CEO of SriVoraTech"
                    className="founder-main-photo"
                    itemProp="image"
                  />
                  <div className="image-overlay-gradient" />
                  <div className="verified-badge-tag">
                    <ShieldCheck size={15} className="verified-icon" aria-hidden="true" /> Founder &amp; CEO
                  </div>
                </div>

                <div className="founder-quick-contact">
                  <a
                    href="https://www.linkedin.com/in/srikanth-badisa-7090b4317"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="founder-social-btn linkedin"
                    aria-label="LinkedIn Profile"
                  >
                    <Linkedin size={16} aria-hidden="true" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href="https://github.com/Rajupeace"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="founder-social-btn github"
                    aria-label="GitHub Profile"
                  >
                    <Code2 size={16} aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                  <a
                    href="mailto:srikanth@srivoratech.in"
                    className="founder-social-btn email"
                    aria-label="Email Founder"
                  >
                    <Mail size={16} aria-hidden="true" />
                    <span>Email</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Details Column */}
            <div className="founder-details-col">
              <div className="founder-chip-tag">
                <Sparkles size={14} aria-hidden="true" /> Executive Leadership
              </div>

              <h1 className="founder-name-title">
                Badisa Srikanth
              </h1>

              <div className="founder-role-subtitle">
                Founder &amp; Chief Executive Officer (CEO) at <span className="gradient-text">SriVoraTech</span>
              </div>

              <p className="founder-intro-text">
                Badisa Srikanth founded SriVoraTech in 2024 to help startups and business leaders ship custom software, AI automation, and scalable cloud systems with full source ownership.
              </p>

              <div className="founder-stats-bar">
                <div className="founder-stat-item">
                  <span className="stat-val">2024</span>
                  <span className="stat-lbl">Founded SriVoraTech</span>
                </div>
                <div className="founder-stat-item">
                  <span className="stat-val">8+</span>
                  <span className="stat-lbl">Core Tech Domains</span>
                </div>
                <div className="founder-stat-item">
                  <span className="stat-val">100%</span>
                  <span className="stat-lbl">Client IP Ownership</span>
                </div>
              </div>

              <div className="founder-hero-cta-row">
                <a href="#founder-contact" onClick={handleConnectClick} className="btn-primary">
                  Connect with Founder
                  <span className="btn-icon">
                    <ArrowRight size={15} style={{ transform: 'rotate(-45deg)' }} aria-hidden="true" />
                  </span>
                </a>
                <a href="/services" onClick={(e) => handleNav(e, '/services')} className="btn-secondary-light">
                  Explore SriVoraTech Services
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Biography & Leadership Section */}
      <section className="founder-bio-section section" id="biography">
        <div className="container">
          <div className="section-header center">
            <div className="section-badge">
              <Briefcase size={14} aria-hidden="true" /> Executive Biography
            </div>
            <h2 className="section-title">
              Leadership &amp; <span className="gradient-text">Engineering Standards</span>
            </h2>
            <p className="section-subtitle">
              Practical technical direction built around maintainable codebases, security verification, and predictable sprint delivery.
            </p>
          </div>

          <div className="bio-grid">
            <div className="bio-card glass-card">
              <div className="card-icon-header">
                <Building2 size={22} style={{ color: '#0067f4' }} aria-hidden="true" />
                <h3>Engineering Direction</h3>
              </div>
              <p>
                Based in Hyderabad, India, <strong>Badisa Srikanth</strong> directs product architecture and delivery across SriVoraTech’s Software Development, AI &amp; Automation, and Cloud &amp; DevOps practices.
              </p>
              <p>
                Every project emphasizes clean API boundaries, OWASP-aligned security hardening, automated testing, and reliable production deployments for teams across India, North America, Europe, and the Middle East.
              </p>
            </div>

            <div className="bio-card glass-card">
              <div className="card-icon-header">
                <Target size={22} style={{ color: '#059669' }} aria-hidden="true" />
                <h3>Leadership Principles</h3>
              </div>
              <p>
                Three core commitments guide every engagement with clients and startup founders:
              </p>
              <ul className="philosophy-list">
                <li>
                  <CheckCircle2 size={16} style={{ color: '#059669', flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
                  <span><strong>Plain-English Scope:</strong> Written milestone blueprints and clear technical trade-offs before writing code.</span>
                </li>
                <li>
                  <CheckCircle2 size={16} style={{ color: '#059669', flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
                  <span><strong>100% IP Ownership:</strong> Full transfer of source repositories, schemas, and cloud configuration upon completion.</span>
                </li>
                <li>
                  <CheckCircle2 size={16} style={{ color: '#059669', flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
                  <span><strong>Iterative Releases:</strong> Weekly staging previews enabling fast validation and measurable progress.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Cards */}
      <section className="founder-vision-section section">
        <div className="container">
          <div className="vision-mission-grid">
            <div className="vision-card glass-card">
              <div className="vision-icon-box vision-icon-blue">
                <Compass size={26} aria-hidden="true" />
              </div>
              <h3>Founder’s Vision</h3>
              <p>
                “To build SriVoraTech into a globally trusted engineering partner delivering durable software and AI systems for ambitious businesses.”
              </p>
            </div>

            <div className="mission-card glass-card">
              <div className="vision-icon-box vision-icon-indigo">
                <Target size={26} aria-hidden="true" />
              </div>
              <h3>Company Mission</h3>
              <p>
                To accelerate product delivery through modern full-stack engineering, responsible AI workflows, and resilient cloud operations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Areas of Expertise */}
      <section className="founder-expertise-section section" id="expertise">
        <div className="container">
          <div className="section-header center">
            <div className="section-badge">
              <Cpu size={14} aria-hidden="true" /> Core Competencies
            </div>
            <h2 className="section-title">
              Areas of <span className="gradient-text">Expertise</span>
            </h2>
            <p className="section-subtitle">
              Hands-on technical leadership across web platforms, AI workflows, and cloud infrastructure.
            </p>
          </div>

          <div className="expertise-cards-grid">
            {expertiseList.map((item, idx) => {
              const IconComp = item.icon
              return (
                <div key={idx} className="expertise-card glass-card" style={{ '--card-accent': item.color }}>
                  <div className="exp-icon-wrapper" style={{ background: `${item.color}14`, color: item.color }}>
                    <IconComp size={22} aria-hidden="true" />
                  </div>
                  <h3 className="exp-title">{item.title}</h3>
                  <p className="exp-desc">{item.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Founder FAQ Section */}
      <section className="founder-faq-section section" id="faq">
        <div className="container">
          <div className="section-header center">
            <div className="section-badge">
              <HelpCircle size={14} aria-hidden="true" /> Frequently Asked Questions
            </div>
            <h2 className="section-title">
              Founder &amp; Leadership <span className="gradient-text">FAQs</span>
            </h2>
          </div>

          <div className="faq-container-box">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={idx} className={`faq-item-card glass-card ${isOpen ? 'active' : ''}`}>
                  <button
                    type="button"
                    className="faq-question-header"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span>{faq.q}</span>
                    <span className="faq-toggle-icon" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="faq-answer-body">
                      <p>{faq.a}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Founder Contact & Call To Action */}
      <section className="founder-contact-section section" id="founder-contact">
        <div className="container">
          <div className="contact-cta-card glass-card">
            <div className="cta-content">
              <div className="section-badge">
                <MessageSquare size={14} aria-hidden="true" /> Direct Consultation
              </div>
              <h2>
                Ready to discuss your next project with <span className="gradient-text">SriVoraTech</span>?
              </h2>
              <p>
                Send an enquiry to request a discovery consultation with Founder &amp; CEO Badisa Srikanth and our engineering team—we will contact you to arrange a time.
              </p>

              <div className="cta-actions-bar">
                <a href="mailto:srikanth@srivoratech.in" className="btn-primary">
                  <Mail size={16} aria-hidden="true" /> Email Founder Directly
                </a>
                <a href="/#contact" onClick={(e) => handleNav(e, '/#contact')} className="btn-secondary-light">
                  <PhoneCall size={16} aria-hidden="true" /> Request a Discovery Call
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
