import React from 'react'
import SEO from './SEO'
import NotFoundPage from './NotFoundPage'
import { BLOG_POSTS } from './BlogHub'
import { ArrowLeft, Clock, User, Share2, Tag, BookOpen, CheckCircle } from 'lucide-react'

export default function BlogPost({ postSlug, onBack, onNavigate }) {
  const post = BLOG_POSTS.find(p => p.slug === postSlug)
  if (!post) {
    return <NotFoundPage onNavigate={onNavigate || (() => (onBack ? onBack() : null))} />
  }

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: post.title,
    description: post.excerpt,
    image: 'https://www.srivoratech.in/og-image.png',
    author: {
      '@type': 'Person',
      name: post.author,
      jobTitle: post.authorRole,
      url: 'https://www.srivoratech.in/#leadership'
    },
    publisher: {
      '@type': 'Organization',
      name: 'SriVoraTech',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.srivoratech.in/favicon.svg'
      }
    },
    datePublished: post.isoDate || '2026-07-28',
    dateModified: post.isoDate || '2026-07-28',
    mainEntityOfPage: `https://www.srivoratech.in/blog/${post.slug}`
  }

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Blog', url: '/blog' },
    { name: post.title, url: `/blog/${post.slug}` }
  ]

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto', padding: '110px 24px 100px', color: 'var(--color-text-primary, #1e293b)' }}>
      <SEO
        pathname={`/blog/${post.slug}`}
        title={`${post.title} | SriVoraTech Blog`}
        description={post.excerpt}
        ogType="article"
        breadcrumbs={breadcrumbs}
        schema={articleSchema}
      />

      <button
        onClick={onBack}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 16px',
          background: '#ffffff',
          border: '1px solid var(--color-gray-200, #e2e8f0)',
          borderRadius: '8px',
          color: 'var(--color-text-primary, #1e293b)',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '13.5px',
          marginBottom: '32px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
        }}
      >
        <ArrowLeft size={16} /> Back to Articles
      </button>

      <div style={{ marginBottom: '24px' }}>
        <span style={{ color: '#0067f4', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>{post.category}</span>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', margin: '12px 0 20px', lineHeight: '1.25', color: 'var(--color-text-heading, #0f172a)' }}>{post.title}</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', color: 'var(--color-text-secondary, #475569)', fontSize: '0.9rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img src={post.authorImage} alt={post.author} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
            <div>
              <span style={{ fontWeight: '700', color: '#0f172a' }}>{post.author}</span>
              <span style={{ display: 'block', fontSize: '0.75rem', color: '#475569' }}>{post.authorRole}</span>
            </div>
          </div>
          <span>•</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={14} aria-hidden="true" /> {post.readTime}</span>
          <span>•</span>
          <span>{post.date}</span>
        </div>
      </div>

      {/* Article Overview Box */}
      <div style={{ padding: '18px 22px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', marginBottom: '32px' }}>
        <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.65, color: '#334155', fontWeight: '500' }}>
          {post.excerpt}
        </p>
      </div>

      {/* Article Content */}
      <div
        className="article-body-content"
        dangerouslySetInnerHTML={{ __html: post.content }}
        style={{ fontSize: '1.08rem', lineHeight: '1.8', color: 'var(--color-text-primary, #1e293b)' }}
      />

      {/* Author EEAT Bio Footer Box */}
      <div style={{ marginTop: '56px', padding: '24px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '16px', display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
        <img src={post.authorImage} alt={post.author} style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
        <div style={{ flex: '1 1 240px' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a', marginBottom: '4px' }}>Written by {post.author}</h2>
          <p style={{ color: '#047857', fontSize: '0.85rem', fontWeight: '700', marginBottom: '8px' }}>{post.authorRole} at SriVoraTech</p>
          <p style={{ color: '#475569', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
            {post.author} and the SriVoraTech engineering team deliver custom software engineering, applied AI automation, and cloud infrastructure.
          </p>
        </div>
      </div>
    </div>
  )
}
