/**
 * Shared Blog Posts Catalog (Pure JS, safe for both React frontend and Node prerender/sitemap scripts)
 */

export const BLOG_POSTS = [
  {
    id: 'nextjs-15-seo-guide',
    slug: 'nextjs-15-seo-guide',
    title: 'How to Achieve 100/100 Lighthouse SEO Score in Next.js 15 and React 19',
    excerpt: 'A complete step-by-step guide to Core Web Vitals, server components, dynamic metadata generation, and JSON-LD schema integration.',
    category: 'Web Development',
    tags: ['Next.js', 'React', 'SEO', 'Performance'],
    bannerGradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    bannerIconKey: 'globe',
    bannerAccent: '#38bdf8',
    author: 'Badisa Srikanth',
    authorRole: 'Founder & CEO • SriVoraTech',
    authorImageKey: 'srikanth',
    readTime: '6 min read',
    date: 'July 28, 2026',
    isoDate: '2026-07-28',
    content: `
      <h2>Introduction</h2>
      <p>Achieving a 100/100 SEO and performance score on Google Lighthouse requires a holistic strategy spanning server-side rendering, asset optimization, security headers, and structured data schemas.</p>
      
      <h2>1. Core Web Vitals Optimization</h2>
      <p>Largest Contentful Paint (LCP) must be under 2.5 seconds. Optimize hero images using modern WebP formats, explicit width and height attributes to avoid Cumulative Layout Shift (CLS), and high fetch priority.</p>
      
      <h2>2. Dynamic JSON-LD Schemas</h2>
      <p>Inject rich structured data for Organization, WebSite, LocalBusiness, BreadcrumbList, and FAQPage using Google Search Console verified syntax.</p>
      
      <h2>3. Modern Caching &amp; CDN Distribution</h2>
      <p>Leverage edge compression, HTTP/3, and strict cache headers for sub-100ms response times globally.</p>
    `
  },
  {
    id: 'ai-agents-enterprise-automation',
    slug: 'ai-agents-enterprise-automation',
    title: 'Building Autonomous AI Agents with LangChain, OpenAI & Python',
    excerpt: 'Learn how SriVoraTech engineers enterprise RAG vector search pipelines and autonomous AI customer assistants.',
    category: 'AI & Automation',
    tags: ['AI', 'Python', 'LLM', 'LangChain'],
    bannerGradient: 'linear-gradient(135deg, #3b0764 0%, #1e1b4b 100%)',
    bannerIconKey: 'cpu',
    bannerAccent: '#ec4899',
    author: 'Garapati Sai Manindra',
    authorRole: 'CTO • SriVoraTech',
    authorImageKey: 'sai',
    readTime: '8 min read',
    date: 'July 20, 2026',
    isoDate: '2026-07-20',
    content: `
      <h2>Introduction</h2>
      <p>Autonomous AI agents are transforming how enterprises handle customer support, medical documentation, and document analysis.</p>
      
      <h2>1. Retrieval-Augmented Generation (RAG) Architecture</h2>
      <p>By connecting custom vector databases (Pinecone, Chroma) with OpenAI models, businesses reduce hallucinations while keeping operational data private.</p>
    `
  },
  {
    id: 'custom-erp-vs-off-the-shelf',
    slug: 'custom-erp-vs-off-the-shelf',
    title: 'Custom ERP vs Off-The-Shelf Software: Strategic Guide for Startups',
    excerpt: 'Why custom software engineering built by SriVoraTech offers 3x ROI compared to rigid SaaS subscription tools.',
    category: 'Software Engineering',
    tags: ['Custom Software', 'ERP', 'SaaS', 'Architecture'],
    bannerGradient: 'linear-gradient(135deg, #0c4a6e 0%, #082f49 100%)',
    bannerIconKey: 'server',
    bannerAccent: '#06b6d4',
    author: 'Badisa Vamsi Krishna',
    authorRole: 'Co-Founder & COO • SriVoraTech',
    authorImageKey: 'vamsi',
    readTime: '5 min read',
    date: 'July 15, 2026',
    isoDate: '2026-07-15',
    content: `
      <h2>Introduction</h2>
      <p>As startups scale, rigid third-party software leads to operational bottlenecks. Custom ERP and CRM solutions provide complete data ownership and custom workflow automation.</p>
    `
  },
  {
    id: 'terraform-kubernetes-gitops',
    slug: 'terraform-kubernetes-gitops',
    title: 'Cloud & DevOps Blueprint: Multi-Environment Terraform & Kubernetes Automation',
    excerpt: 'How SriVoraTech eliminates staging drift using modular Terraform infrastructure, non-root containers, and automated rollback gates.',
    category: 'Cloud & DevOps',
    tags: ['Terraform', 'Kubernetes', 'AWS', 'DevOps'],
    bannerGradient: 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)',
    bannerIconKey: 'server',
    bannerAccent: '#34d399',
    author: 'Garapati Sai Manindra',
    authorRole: 'CTO • SriVoraTech',
    authorImageKey: 'sai',
    readTime: '7 min read',
    date: 'August 12, 2026',
    isoDate: '2026-08-12',
    content: `
      <h2>Why Declarative Infrastructure Matters</h2>
      <p>Manual cloud console clicks create fragile environments where staging silently diverges from production. Defining VPCs, object buckets, and Kubernetes node pools in versioned Terraform modules guarantees repeatable provisioning across regions.</p>

      <h2>1. Container Hardening &amp; Least Privilege</h2>
      <p>Every backend service runs inside a multi-stage Node 20 Alpine image under a non-root user, exposing strict health endpoints (<code>/api/health</code>) so orchestrators detect degraded MongoDB or Redis connectivity automatically.</p>

      <h2>2. Zero-Downtime Rolling Releases</h2>
      <p>Combined with GitHub Actions security audits and read-only smoke checks, Kubernetes readiness probes verify traffic safety before shifting ingress routes.</p>
    `
  },
  {
    id: 'nodejs-react-docker-cicd',
    slug: 'nodejs-react-docker-cicd',
    title: 'Production CI/CD for Full-Stack React & Express Apps: Headers, Zod & Health Probes',
    excerpt: 'A practical DevOps checklist covering CSP enforcement, Pino structured logs, Redis rate-limiting, and automated CI verification.',
    category: 'Cloud & DevOps',
    tags: ['CI/CD', 'Docker', 'GitHub Actions', 'Security'],
    bannerGradient: 'linear-gradient(135deg, #1e3a8a 0%, #090d16 100%)',
    bannerIconKey: 'globe',
    bannerAccent: '#60a5fa',
    author: 'Badisa Srikanth',
    authorRole: 'Founder & CEO • SriVoraTech',
    authorImageKey: 'srikanth',
    readTime: '6 min read',
    date: 'August 18, 2026',
    isoDate: '2026-08-18',
    content: `
      <h2>Closing the Gap Between Build and Runtime</h2>
      <p>Passing a Vite build alone does not guarantee production safety. Modern full-stack CI pipelines validate schema contracts with Zod, run static secret scans, enforce CSP headers, and verify live endpoints after deployment.</p>

      <h2>Key Production Controls</h2>
      <p>By wiring structured Pino logging with field redaction, Redis-backed rate limits, and isolated S3/R2 object storage for user uploads, teams achieve audit-ready reliability across both containerized and serverless targets.</p>
    `
  }
]
