/**
 * Unified Catalog for Services (AEO), Featured Work, Pricing, FAQs, and Individual Job Detail Pages.
 * Keeps Hero, Estimator, FAQ Assistant, Service Pages, Contact Form, and Prerenderer 100% consistent.
 */

export const PRICING_POLICY = {
  currency: 'INR',
  symbol: '₹',
  summaryShort: 'Fixed-price MVP sprints from ₹60,000 (2–4 weeks)',
  summaryFull:
    'Fixed-price discovery & MVP sprints start at ₹60,000 (2–4 weeks), full web and mobile applications range from ₹1,50,000 to ₹5,00,000 (6–8 weeks), and enterprise SaaS, ERP, or AI systems start at ₹5,00,000+.',
  budgetTiers: [
    { value: 'Under ₹60,000', label: 'Under ₹60,000 (Discovery / Technical Audit / Prototype)' },
    { value: '₹60,000 – ₹1,50,000 (MVP Sprint)', label: '₹60,000 – ₹1,50,000 (MVP Sprint · 2–4 Weeks)' },
    { value: '₹1,50,000 – ₹5,00,000 (Web / Mobile App)', label: '₹1,50,000 – ₹5,00,000 (Full Web / Mobile Application · 6–8 Weeks)' },
    { value: '₹5,00,000 – ₹15,00,000 (Enterprise SaaS / ERP)', label: '₹5,00,000 – ₹15,00,000 (Enterprise Cloud / SaaS Platform)' },
    { value: '₹15,00,000+ (Custom AI & Cloud Ecosystem)', label: '₹15,00,000+ (Custom Multi-Tenant ERP & AI Ecosystem)' }
  ]
}

export const CORE_HOME_SERVICES = [
  {
    id: 'software-development',
    slug: 'custom-software',
    title: 'Software & Web Development',
    summary:
      'Custom SaaS platforms, React/Next.js web applications, mobile apps, and internal ERP/CRM tools engineered for maintainability and speed.',
    timeline: '2–8 weeks per milestone',
    startingAt: 'From ₹60,000',
    highlights: ['React, Next.js & Node.js stacks', 'Multi-tenant & RBAC architecture', '100% source code & IP ownership']
  },
  {
    id: 'ai-automation',
    slug: 'ai-development',
    title: 'AI & Workflow Automation',
    summary:
      'Practical LLM integrations, cited RAG document search, customer support assistants, and automated business data pipelines.',
    timeline: '3–6 weeks per release',
    startingAt: 'From ₹65,000',
    highlights: ['Document RAG with source citations', 'API-connected workflow automation', 'Guardrailed validation & audit logs']
  },
  {
    id: 'cloud-devops',
    slug: 'cloud-services',
    title: 'Cloud & DevOps Engineering',
    summary:
      'Reliable AWS/Docker/Kubernetes infrastructure, Infrastructure-as-Code with Terraform, automated CI/CD, and security hardening.',
    timeline: '2–4 weeks setup & migration',
    startingAt: 'From ₹50,000',
    highlights: ['Docker, Kubernetes & Terraform IaC', 'Automated CI/CD & health checks', 'Zero-downtime release pipelines']
  }
]

export const FEATURED_WORK = [
  {
    id: 'srierp',
    title: 'SriERP — Education & Institutional Suite',
    statusLabel: 'Architecture Showcase',
    category: 'Enterprise SaaS · Full Stack',
    summary:
      'Multi-role academic and administrative management platform covering admissions, attendance, exams, fees, and student/faculty dashboards.',
    image: '/srierp-banner.png',
    width: 1280,
    height: 720,
    stack: ['React', 'Node.js', 'MongoDB', 'Role-Based Auth'],
    outcome: 'Unified 12 institutional administrative modules into one responsive web portal.',
    href: '/work#srierp'
  },
  {
    id: 'smartai',
    title: 'SmartAI — Workflow & RAG Assistant Suite',
    statusLabel: 'Interactive Demo',
    category: 'Applied AI · Automation',
    summary:
      'Visual workflow builder and knowledge-base retrieval workspace engineered for structured prompt execution, usage metering, and tool integrations.',
    image: '/smartai-dashboard.png',
    width: 1280,
    height: 720,
    stack: ['Python', 'FastAPI', 'React', 'RAG Vector Store'],
    outcome: 'Demonstrates cited knowledge retrieval and multi-step workflow orchestration.',
    href: '/work#smartai'
  },
  {
    id: 'shopsphere',
    title: 'ShopSphere — Full-Stack Commerce Demo',
    statusLabel: 'Interactive Demo',
    category: 'Web Application · E-Commerce',
    summary:
      'Conversion-focused online storefront with catalog filtering, responsive checkout flows, and inventory administration preview.',
    image: '/shopsphere-ecommerce-live.png',
    width: 1280,
    height: 720,
    stack: ['React', 'Express', 'REST APIs', 'WebP Media'],
    outcome: 'Sub-second frontend navigation with responsive multi-device product views.',
    href: '/work#shopsphere'
  }
]

export const DELIVERY_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Discovery & Scope',
    description:
      'We align on business goals, technical constraints, security requirements, and a fixed milestone roadmap before writing code.',
    deliverable: 'Written scope, architecture diagram & fixed estimate'
  },
  {
    step: '02',
    title: 'UX & System Design',
    description:
      'Responsive wireframes, accessible component systems, database schemas, and API contracts reviewed directly with your team.',
    deliverable: 'Figma flows & finalized API/DB specifications'
  },
  {
    step: '03',
    title: 'Agile Sprints & QA',
    description:
      'Weekly staging deployments, automated schema/security validation, and structured code reviews across web, AI, and cloud modules.',
    deliverable: 'Working staging builds & automated test suite'
  },
  {
    step: '04',
    title: 'Launch & IP Handover',
    description:
      'Production deployment with CI/CD pipelines, monitoring, documentation, and full transfer of repositories and IP rights.',
    deliverable: 'Live production release + 100% source ownership'
  }
]

export const HOMEPAGE_FAQS = [
  {
    id: 'faq-pricing',
    question: 'What does a software or AI project cost at SriVoraTech?',
    answer: PRICING_POLICY.summaryFull
  },
  {
    id: 'faq-ip',
    question: 'Who owns the source code, designs, and intellectual property?',
    answer:
      'You retain 100% ownership of all source code, Git repositories, Figma design files, cloud configurations, and intellectual property upon delivery.'
  },
  {
    id: 'faq-timeline',
    question: 'How fast can you ship an MVP or discovery sprint?',
    answer:
      'Focused MVP and discovery builds ship in 2 to 4 weeks with weekly staging previews. Full production platforms typically take 6 to 10 weeks depending on integrations.'
  },
  {
    id: 'faq-location',
    question: 'Where is SriVoraTech located and who do you work with?',
    answer:
      'SriVoraTech operates out of HITEC City, Hyderabad, India, partnering with startups and growing businesses across India and globally via structured remote sprints.'
  },
  {
    id: 'faq-discovery',
    question: 'How does requesting a discovery call work?',
    answer:
      'Submit the contact form below with your goals and budget range. Our engineering team reviews your scope and contacts you by email or phone within 24 hours to arrange a call time.'
  }
]

export const SERVICE_DETAILS = {
  'custom-software': {
    slug: 'custom-software',
    title: 'Custom Software Development Company | Enterprise SaaS & ERP',
    h1: 'Custom Software & Enterprise SaaS Engineering',
    subtitle:
      'Bespoke multi-tenant SaaS platforms, ERP/CRM systems, and resilient API backends engineered in Hyderabad for growing businesses.',
    whatWeProvide:
      'SriVoraTech designs and builds custom software applications tailored to your exact business workflows—including internal ERPs, CRMs, client portals, billing integrations, and scalable API backends.',
    whoItIsFor:
      'Startups launching SaaS products, SMBs replacing fragmented spreadsheets, and operational teams requiring role-based web portals.',
    technologiesUsed: ['TypeScript', 'React', 'Node.js', 'Express', 'PostgreSQL', 'MongoDB', 'Redis', 'Docker'],
    deliverables: [
      'Modular frontend and versioned backend REST/GraphQL APIs',
      'Role-based authentication, audit logging, and automated input validation',
      'CI/CD deployment setup, documentation, and 100% source code ownership'
    ],
    typicalTimeline: '4–10 weeks (2–4 weeks for an initial MVP release)',
    engagementPricingModel: 'Fixed-price milestone sprints starting from ₹1,50,000 (MVP scopes from ₹60,000) or monthly dedicated engineering retainers.',
    relatedProof: {
      title: 'SriERP — Multi-Role Institutional Management Suite',
      href: '/work#srierp',
      note: 'Consolidated admissions, attendance, exams, and fee workflows into one role-based web portal.'
    },
    faqs: [
      {
        q: 'Does SriVoraTech transfer 100% source code and IP ownership?',
        a: 'Yes. All custom repositories, database schemas, and architecture documentation transfer fully to your organization upon milestone completion.'
      },
      {
        q: 'Can you modernize an existing legacy system without downtime?',
        a: 'Yes. We audit existing schemas first and migrate modules incrementally behind clean API contracts.'
      },
      {
        q: 'How is security handled in custom enterprise portals?',
        a: 'Every endpoint enforces schema validation, salted scrypt authentication, CSRF/CORS controls, and role-based ownership checks.'
      }
    ]
  },
  'ai-development': {
    slug: 'ai-development',
    title: 'AI Development & Workflow Automation Company',
    h1: 'Applied AI Engineering & Workflow Automation',
    subtitle:
      'Guardrailed LLM integrations, cited RAG document search, and automated operational workflows built for measurable reliability.',
    whatWeProvide:
      'SriVoraTech engineers production AI integrations including Retrieval-Augmented Generation (RAG) over company documents, structured extraction pipelines, and human-reviewed support assistants.',
    whoItIsFor:
      'Operations, customer-support, healthcare documentation, and SaaS product teams seeking reliable AI automation with strict data boundaries.',
    technologiesUsed: ['Python', 'FastAPI', 'OpenAI API', 'LangChain', 'Vector Search', 'Node.js', 'Docker'],
    deliverables: [
      'Document indexing and citation-backed RAG retrieval service',
      'Input/output schema guardrails, rate limiting, and audit logs',
      'React frontend interface connected cleanly to your backend APIs'
    ],
    typicalTimeline: '3–6 weeks per production AI module',
    engagementPricingModel: 'Fixed-price AI proof-of-concept and integration sprints starting at ₹65,000, scaling to ₹1,50,000–₹5,00,000+ for full multi-agent systems.',
    relatedProof: {
      title: 'SmartAI — Workflow & Knowledge Assistant Demo',
      href: '/work#smartai',
      note: 'Interactive workflow builder and cited document retrieval interface.'
    },
    faqs: [
      {
        q: 'How do you reduce AI hallucinations in enterprise assistants?',
        a: 'We ground answers in indexed source documents via RAG, enforce structured JSON schemas, and cite retrieved sources visibly.'
      },
      {
        q: 'Are client documents used to train public AI models?',
        a: 'No. Enterprise API endpoints are configured with zero data-retention/training settings and private vector indexes.'
      },
      {
        q: 'Can AI workflows connect directly to our CRM or ERP?',
        a: 'Yes. We expose authenticated backend webhooks and job queues to update your CRM/ERP records safely.'
      }
    ]
  },
  'web-development': {
    slug: 'web-development',
    title: 'Web Application Development Company | React & Next.js',
    h1: 'Web Application Development (React & Next.js)',
    subtitle:
      'Fast, accessible, and SEO-structured web applications engineered with React, Next.js, TypeScript, and clean responsive design.',
    whatWeProvide:
      'SriVoraTech builds responsive web applications, SaaS dashboards, customer portals, and marketing websites optimized for Core Web Vitals and search crawlability.',
    whoItIsFor:
      'Product startups, B2B SaaS teams, and businesses upgrading slow or inaccessible websites into high-converting web platforms.',
    technologiesUsed: ['React 18', 'Next.js 15', 'TypeScript', 'Node.js', 'Vite', 'Modern CSS', 'PostgreSQL'],
    deliverables: [
      'WCAG-aligned responsive UI across 320px to 1440px+ viewports',
      'Prerendered/SSR HTML metadata, canonical tags, and structured JSON-LD',
      'Production bundle splitting, WebP media pipeline, and CI checks'
    ],
    typicalTimeline: '2–6 weeks depending on page and feature scope',
    engagementPricingModel: 'Fixed-price MVP web apps start from ₹60,000; full SaaS or commerce builds range from ₹1,50,000 to ₹5,00,000.',
    relatedProof: {
      title: 'ShopSphere — Full-Stack Commerce Demo',
      href: '/work#shopsphere',
      note: 'Responsive product catalog, cart state, and fast client/server routing.'
    },
    faqs: [
      {
        q: 'Do you optimize Core Web Vitals and mobile accessibility?',
        a: 'Yes. We use responsive WebP images with explicit dimensions, code-split routes, keyboard navigation, and clean semantic HTML.'
      },
      {
        q: 'Can I edit copy or manage content after launch?',
        a: 'Yes. We can connect a headless CMS or lightweight admin dashboard tailored to your publishing workflow.'
      },
      {
        q: 'Will my web app work without JavaScript SEO gaps?',
        a: 'Yes. Every indexable route is prerendered or server-rendered with unique titles, descriptions, headings, and canonical URLs.'
      }
    ]
  },
  'mobile-app-development': {
    slug: 'mobile-app-development',
    title: 'Mobile App Development Company | React Native & Flutter',
    h1: 'Mobile App Development (iOS & Android)',
    subtitle:
      'Cross-platform iOS and Android apps built with React Native and Flutter connected to reliable cloud backends.',
    whatWeProvide:
      'SriVoraTech builds cross-platform mobile applications with smooth offline-capable UI, biometric login, push notifications, and real-time backend sync.',
    whoItIsFor:
      'Consumer startups, field-service teams, and SaaS companies launching mobile companions for iOS and Android from one shared codebase.',
    technologiesUsed: ['React Native', 'Flutter', 'TypeScript', 'Node.js', 'Firebase', 'REST / GraphQL', 'AWS'],
    deliverables: [
      'Signed Android APK/AAB and iOS App Store release builds',
      'Secure token-based authentication and encrypted local storage',
      'Backend API integration and crash/performance monitoring'
    ],
    typicalTimeline: '6–10 weeks including store submission preparation',
    engagementPricingModel: 'Cross-platform mobile MVPs typically range from ₹1,50,000 to ₹5,00,000 with fixed milestone schedules.',
    relatedProof: {
      title: 'Work & Interactive Previews',
      href: '/work',
      note: 'Responsive multi-device UI patterns engineered by SriVoraTech.'
    },
    faqs: [
      {
        q: 'Do you build for both iOS and Android together?',
        a: 'Yes. Using React Native or Flutter keeps a shared business-logic codebase while delivering native performance on both platforms.'
      },
      {
        q: 'Do you assist with Apple App Store and Google Play publishing?',
        a: 'Yes. We prepare store builds, privacy declarations, and review compliance assets for submission under your organization account.'
      },
      {
        q: 'How are mobile API keys protected?',
        a: 'Sensitive third-party keys remain strictly on the server behind authenticated API gateways rather than embedded in app binaries.'
      }
    ]
  },
  'cloud-services': {
    slug: 'cloud-services',
    title: 'Cloud Architecture & DevOps Engineering Services',
    h1: 'Cloud Architecture & DevOps Engineering',
    subtitle:
      'Resilient AWS, Docker, Kubernetes, and Terraform setups engineered for zero-downtime deployments and verifiable security.',
    whatWeProvide:
      'SriVoraTech architects containerized production environments, Infrastructure-as-Code templates, GitHub Actions CI/CD pipelines, and health/observability probes.',
    whoItIsFor:
      'Engineering teams moving off fragile manual deployments, scaling production traffic, or hardening security headers and secret management.',
    technologiesUsed: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'GitHub Actions', 'Nginx', 'Redis', 'MongoDB'],
    deliverables: [
      'Multi-stage hardened non-root Dockerfiles and docker-compose/K8s manifests',
      'Automated CI/CD build, test, SAST, and container-scan workflows',
      'Structured health endpoints, TLS/HSTS/CSP headers, and runbooks'
    ],
    typicalTimeline: '2–4 weeks for infrastructure & pipeline setup',
    engagementPricingModel: 'Fixed-scope cloud architecture sprints starting from ₹50,000–₹1,50,000, plus optional monthly DevOps support.',
    relatedProof: {
      title: 'Terraform & Kubernetes GitOps Blueprint',
      href: '/blog/terraform-kubernetes-gitops',
      note: 'Published engineering architecture guide for automated multi-environment deployments.'
    },
    faqs: [
      {
        q: 'Can you containerize our existing Express/Node or Python app?',
        a: 'Yes. We build multi-stage non-root Alpine containers with automated health probes and CI build checks.'
      },
      {
        q: 'How do you manage production secrets safely?',
        a: 'All secrets stay in environment vaults or GitHub/Vercel encrypted secret stores—never hardcoded into images or client bundles.'
      },
      {
        q: 'Which cloud providers do you support?',
        a: 'Primarily AWS, Vercel, Cloudflare, DigitalOcean, and managed Kubernetes, Azure, or GCP clusters.'
      }
    ]
  },
  'ui-ux-design': {
    slug: 'ui-ux-design',
    title: 'UI/UX Product Design Agency | Systems & Prototyping',
    h1: 'UI/UX Product Design & Design Systems',
    subtitle:
      'Conversion-focused user journeys, WCAG-accessible component systems, and clean developer-ready Figma prototypes.',
    whatWeProvide:
      'SriVoraTech designs clear product interfaces, interactive Figma prototypes, and reusable component libraries built for high contrast and keyboard usability.',
    whoItIsFor:
      'Founders validating new products, SaaS teams untangling cluttered dashboards, and engineering teams needing standardized UI tokens.',
    technologiesUsed: ['Figma', 'Design Tokens', 'WCAG 2.1 AA', 'Responsive Grids', 'CSS Architecture'],
    deliverables: [
      'User flow maps and clickable Figma prototypes across desktop and mobile',
      'Reusable component tokens with accessible contrast and focus states',
      'Direct developer handoff specs for rapid frontend implementation'
    ],
    typicalTimeline: '2–3 weeks for full product UI/UX sprint',
    engagementPricingModel: 'Standalone UI/UX design & design-system sprints start at ₹45,000–₹1,20,000.',
    relatedProof: {
      title: 'Selected Work Showcase',
      href: '/work',
      note: 'End-to-end UI systems across CRM, ERP, AI, and commerce workflows.'
    },
    faqs: [
      {
        q: 'Do you design specifically for WCAG accessibility and mobile ergonomics?',
        a: 'Yes. We design >= 44px touch targets, semantic hierarchy, focus states, and compliant color contrast ratios from day one.'
      },
      {
        q: 'Can you redesign an existing live app without breaking workflows?',
        a: 'Yes. We audit existing friction points first and ship component upgrades iteratively.'
      },
      {
        q: 'Do we get source Figma files?',
        a: 'Yes, full editable Figma files and style guides transfer to your workspace.'
      }
    ]
  },
  'seo-services': {
    slug: 'seo-services',
    title: 'Technical SEO, AEO & Core Web Vitals Services',
    h1: 'Technical SEO, AEO & Performance Engineering',
    subtitle:
      'Prerendered metadata, clean canonical architecture, verified schema markup, and fast mobile Core Web Vitals.',
    whatWeProvide:
      'SriVoraTech fixes technical crawlability blockers, builds prerendered route pipelines, removes cloaking/schema mismatches, and tunes mobile LCP, INP, and CLS.',
    whoItIsFor:
      'React/SPA websites struggling to index cleanly on Google or answer engines, and startups wanting transparent technical SEO foundations.',
    technologiesUsed: ['Prerender/SSR', 'JSON-LD Schema', 'Core Web Vitals', 'Search Console', 'WebP / AVIF'],
    deliverables: [
      'Clean canonical & XML sitemap generation with accurate HTTP status codes',
      'Schema.org JSON-LD matched strictly to visible page content',
      'Image optimization, bundle splitting, and lighthouse audit remediation'
    ],
    typicalTimeline: '2–3 weeks per full technical audit & implementation sprint',
    engagementPricingModel: 'Fixed-scope technical SEO & performance sprints starting at ₹50,000.',
    relatedProof: {
      title: 'Next.js 15 & React 19 SEO Engineering Guide',
      href: '/blog/nextjs-15-seo-guide',
      note: 'Detailed implementation guide on metadata, schema validation, and speed optimization.'
    },
    faqs: [
      {
        q: 'Does SriVoraTech use hidden SEO text blocks or bloated schemas?',
        a: 'Never. We strictly eliminate hidden SEO blocks and ensure all structured data reflects visible page content.'
      },
      {
        q: 'Can you fix indexing problems on single-page React apps?',
        a: 'Yes. We configure route prerendering or SSR so every indexable page serves unique initial HTML.'
      },
      {
        q: 'How is Search Console / Bing indexing validated?',
        a: 'We validate HTTP status codes, canonical headers, robots.txt rules, and schema outputs through automated CI checks and live inspection.'
      }
    ]
  }
}

export const JOBS_CATALOG = [
  {
    slug: 'cloud-devops-engineer',
    title: 'Cloud & DevOps Engineer',
    department: 'Cloud & DevOps',
    track: 'experience',
    category: 'Cloud',
    role: 'DevOps Engineer',
    experience: '2–4 Years',
    employmentType: 'FULL_TIME',
    workMode: 'Hybrid / Remote (Hyderabad)',
    locationLabel: 'Hyderabad, Telangana, India (Hybrid)',
    datePosted: '2026-12-01',
    validThrough: '2027-03-31',
    skills: ['AWS', 'Docker', 'Terraform', 'Kubernetes', 'GitHub Actions'],
    summary:
      'Architect containerized Node.js and Python services, manage Terraform IaC stacks, harden CI/CD pipelines, and maintain production observability.',
    responsibilities: [
      'Author and maintain Terraform infrastructure modules and Kubernetes deployment manifests.',
      'Harden multi-stage Docker builds, secrets management, TLS/CSP edge headers, and health checks.',
      'Automate build, test, SAST, and container vulnerability scanning in GitHub Actions.'
    ],
    requirements: [
      '2+ years managing production cloud workloads on AWS, GCP, or Vercel/R2.',
      'Hands-on expertise with Docker, CI/CD automation, Linux networking, and Nginx/reverse proxies.',
      'Strong understanding of observability, rate limiting, and zero-downtime releases.'
    ]
  },
  {
    slug: 'senior-full-stack-developer',
    title: 'Senior Full Stack Developer',
    department: 'Core Engineering',
    track: 'experience',
    category: 'Engineering',
    role: 'Senior Full Stack Developer',
    experience: '3–6 Years',
    employmentType: 'FULL_TIME',
    workMode: 'Hybrid / Remote (Hyderabad)',
    locationLabel: 'Hyderabad, Telangana, India (Hybrid)',
    datePosted: '2026-12-01',
    validThrough: '2027-03-31',
    skills: ['React', 'Next.js', 'Node.js', 'TypeScript', 'MongoDB', 'PostgreSQL'],
    summary:
      'Lead full-stack web architecture across client SaaS portals, accessible React frontends, and secure Node.js API services.',
    responsibilities: [
      'Architect responsive, WCAG-accessible React & Next.js web applications with clean state management.',
      'Build validated backend endpoints with strict auth/RBAC checks, MongoDB/PostgreSQL schemas, and Redis.',
      'Mentor junior engineers through code reviews and guide weekly client sprint demos.'
    ],
    requirements: [
      '3+ years shipping production React/TypeScript and Node.js applications.',
      'Solid database schema design, indexing, and API security best practices (OWASP).',
      'Clear written communication and comfort owning features end-to-end.'
    ]
  },
  {
    slug: 'ai-automation-engineer',
    title: 'AI & Automation Engineer',
    department: 'Applied AI',
    track: 'experience',
    category: 'AI',
    role: 'AI Engineer',
    experience: '1–3 Years',
    employmentType: 'FULL_TIME',
    workMode: 'Remote / Hybrid (Hyderabad)',
    locationLabel: 'Hyderabad, Telangana, India (Hybrid)',
    datePosted: '2026-12-01',
    validThrough: '2027-03-31',
    skills: ['Python', 'FastAPI', 'RAG / Vector Search', 'LLM APIs', 'Automation'],
    summary:
      'Design guardrailed retrieval pipelines, document processing APIs, and CRM/ERP workflow automations for business operations.',
    responsibilities: [
      'Build FastAPI microservices for RAG indexing, prompt orchestration, and structured data extraction.',
      'Implement evaluation suites, strict schema validation, and audit logging around AI outputs.',
      'Collaborate with frontend engineers to expose clean, honest user interfaces.'
    ],
    requirements: [
      '1+ year building production Python backends and LLM/vector search workflows.',
      'Experience evaluating retrieval precision, latency, and API cost guardrails.'
    ]
  },
  {
    slug: 'junior-full-stack-developer',
    title: 'Junior Full Stack Developer',
    department: 'Software Development',
    track: 'fresher',
    category: 'Software Development',
    role: 'Junior Full Stack Developer',
    experience: '0–1 Year / Fresher',
    employmentType: 'FULL_TIME',
    workMode: 'Hybrid (Hyderabad)',
    locationLabel: 'Hyderabad, Telangana, India (Hybrid)',
    datePosted: '2026-12-01',
    validThrough: '2027-03-31',
    skills: ['React 18', 'Node.js', 'JavaScript', 'CSS', 'Git'],
    summary:
      'Join our Hyderabad engineering team to build accessible frontend components, REST API endpoints, and automated verification tests.',
    responsibilities: [
      'Implement accessible UI components using semantic HTML, React 18, and modern responsive CSS.',
      'Write clean Node.js API handlers, schema validations, and unit/integration checks.',
      'Pair closely with senior engineers across weekly agile sprint deliverables.'
    ],
    requirements: [
      'Strong fundamentals in JavaScript/HTML/CSS, React, and Node.js.',
      'Real GitHub projects demonstrating full-stack CRUD or UI engineering.'
    ]
  }
]
