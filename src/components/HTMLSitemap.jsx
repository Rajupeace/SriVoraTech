import React from 'react'
import SEO from './SEO'
import {
  Link2, Globe, Server, FileText, Layout, Layers, ShieldCheck, Mail,
  Users, Scale, Calculator, Briefcase, BookOpen, Bot, Sparkles, Code2,
  ExternalLink, BarChart2, Smartphone, Palette, Search, ArrowLeft
} from 'lucide-react'
import './HTMLSitemap.css'

export default function HTMLSitemap({ onNavigate }) {
  const getContextualIcon = (path, name) => {
    const lowerPath = path.toLowerCase()
    const lowerName = name.toLowerCase()

    if (lowerPath === '/') return <Globe size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    if (lowerPath.includes('about') || lowerPath.includes('founder')) return <Users size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    if (lowerPath.includes('services')) {
      if (lowerName.includes('web')) return <Code2 size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
      if (lowerName.includes('mobile')) return <Smartphone size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
      if (lowerName.includes('ai')) return <Bot size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
      if (lowerName.includes('design')) return <Palette size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
      if (lowerName.includes('seo')) return <Search size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
      return <Layers size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    }
    if (lowerPath.includes('case-studies')) return <Sparkles size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    if (lowerPath.includes('pricing')) return <Calculator size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    if (lowerPath.includes('careers')) return <Briefcase size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    if (lowerPath.includes('blog')) return <BookOpen size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    if (lowerPath.includes('contact')) return <Mail size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    if (lowerPath.includes('seo-dashboard')) return <BarChart2 size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    if (lowerPath.includes('privacy') || lowerPath.includes('terms')) return <Scale size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    if (lowerPath.includes('client-portal')) return <ShieldCheck size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    if (lowerPath.includes('.xml') || lowerPath.includes('.txt')) return <FileText size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
    return <Link2 size={14} style={{ flexShrink: 0, color: '#0052cc' }} aria-hidden="true" />
  }

  const categories = [
    {
      title: 'Main Navigation Pages',
      icon: Layout,
      links: [
        { name: 'Home Page', path: '/' },
        { name: 'About SriVoraTech', path: '/about' },
        { name: 'Founder Profile (Badisa Srikanth)', path: '/founder' },
        { name: 'All Services', path: '/services' },
        { name: 'Selected Work & Demos', path: '/work' },
        { name: 'Case Studies & Stories', path: '/case-studies' },
        { name: 'Pricing & Estimator', path: '/pricing' },
        { name: 'Verified Client Reviews', path: '/reviews' },
        { name: 'Careers & Open Roles', path: '/careers' },
        { name: 'Hyderabad Engineering Hub', path: '/locations/hyderabad' }
      ]
    },
    {
      title: 'Service Offerings',
      icon: Layers,
      links: [
        { name: 'Web Development (React & Next.js)', path: '/services/web-development' },
        { name: 'Mobile App Development (iOS & Android)', path: '/services/mobile-app-development' },
        { name: 'AI & LLM Solutions', path: '/services/ai-development' },
        { name: 'Custom Enterprise Software', path: '/services/custom-software' },
        { name: 'Cloud & DevOps Engineering', path: '/services/cloud-services' },
        { name: 'UI/UX Design Agency', path: '/services/ui-ux-design' },
        { name: 'Technical SEO Services', path: '/services/seo-services' }
      ]
    },
    {
      title: 'Client Hub & Resources',
      icon: Scale,
      links: [
        { name: 'Client Portal & Milestone Tracker', path: '/client-portal' },
        { name: 'Technical Engineering Blog', path: '/blog' },
        { name: 'Contact & Discovery Call', path: '/contact' },
        { name: 'Engineering Direct Support', path: '/contact' }
      ]
    },
    {
      title: 'Legal & Search Index Files',
      icon: Server,
      links: [
        { name: 'Privacy Policy', path: '/privacy' },
        { name: 'Terms of Service', path: '/terms' },
        { name: 'Data Deletion Instructions', path: '/data-deletion' },
        { name: 'XML Sitemap Index (sitemap.xml)', path: '/sitemap.xml', external: true },
        { name: 'Robots.txt Directives', path: '/robots.txt', external: true },
        { name: 'LLMs Summary (llms.txt)', path: '/llms.txt', external: true },
        { name: 'LLMs Full Architecture (llms-full.txt)', path: '/llms-full.txt', external: true }
      ]
    }
  ]

  const handleLink = (e, link) => {
    if (link.external) return
    e.preventDefault()
    if (onNavigate) {
      onNavigate(link.path)
    } else {
      window.location.href = link.path
    }
  }

  return (
    <div className="html-sitemap-page">
      <SEO pathname="/sitemap" breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'HTML Sitemap', url: '/sitemap' }]} />

      <a
        href="/"
        onClick={(e) => handleLink(e, { path: '/' })}
        className="sitemap-back-btn"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back to Home
      </a>

      <div className="sitemap-header">
        <h1 className="sitemap-title">HTML Sitemap &amp; Directory</h1>
        <p className="sitemap-subtitle">
          Complete URL hierarchy and navigation map for SriVoraTech pages, services, and resources.
        </p>
      </div>

      <div className="sitemap-grid">
        {categories.map((cat, idx) => {
          const Icon = cat.icon
          return (
            <section key={idx} className="sitemap-card">
              <div className="sitemap-card-head">
                <div className="sitemap-card-icon">
                  <Icon size={18} aria-hidden="true" />
                </div>
                <h2 className="sitemap-card-title">{cat.title}</h2>
              </div>
              <ul className="sitemap-link-list">
                {cat.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    <a
                      href={link.path}
                      onClick={(e) => handleLink(e, link)}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                      className="sitemap-nav-link"
                    >
                      {getContextualIcon(link.path, link.name)}
                      <span>{link.name}</span>
                      {link.external && <ExternalLink size={12} style={{ marginLeft: 'auto', flexShrink: 0 }} aria-hidden="true" />}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
