import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Send, CheckCircle2, GraduationCap, Briefcase, AlertCircle, Upload, FileText, X, MapPin, Clock, Sparkles, ArrowRight } from 'lucide-react'
import SEO from './SEO'
import { JOBS_CATALOG } from '../data/siteCatalog'
import { submitToSheet } from '../utils/submitToSheet'
import './CareersPage.css'

const MAX_RESUME_BYTES = 5 * 1024 * 1024
const ACCEPTED_RESUME_EXT = ['.pdf', '.doc', '.docx']

const OPEN_POSITIONS = JOBS_CATALOG.map((j) => ({
  id: j.slug,
  slug: j.slug,
  title: j.title,
  department: j.department,
  track: j.track,
  category: j.category,
  role: j.role,
  experience: j.experience,
  workMode: j.workMode,
  skills: j.skills
}))

const fresherRolesMap = {
  'Software Development': [
    'Junior Full Stack Developer',
    'Frontend Developer',
    'Backend Developer',
    'React.js Developer',
    'Node.js Developer',
    'Python Developer',
    'Java Developer',
  ],
  'Mobile Development': [
    'Android Developer',
    'Flutter Developer',
    'React Native Developer',
  ],
  'AI & Data': [
    'AI Engineer Trainee',
    'Machine Learning Intern',
    'Data Science Intern',
  ],
  'Design': [
    'UI/UX Designer',
    'Graphic Designer',
  ],
  'Testing': [
    'QA Tester',
    'Manual Testing Trainee',
    'Automation Testing Trainee',
  ],
  'Cloud & DevOps': [
    'DevOps Trainee',
    'Cloud Engineer Trainee',
  ],
  'Business': [
    'Technical Support Executive',
    'Digital Marketing Executive',
    'Business Development Executive',
  ],
}

const experiencedRolesMap = {
  'Engineering': [
    'Senior Full Stack Developer',
    'Senior Frontend Developer',
    'Senior Backend Developer',
    'Software Architect',
    'Solution Architect',
    'Technical Lead',
  ],
  'AI': [
    'AI Engineer',
    'Machine Learning Engineer',
    'Data Engineer',
  ],
  'Mobile': [
    'Senior Android Developer',
    'Flutter Developer',
    'React Native Developer',
  ],
  'Cloud': [
    'DevOps Engineer',
    'Cloud Engineer',
    'Site Reliability Engineer (SRE)',
  ],
  'Design': [
    'Senior UI/UX Designer',
    'Product Designer',
  ],
  'Quality Assurance': [
    'QA Engineer',
    'Automation Test Engineer',
  ],
  'Management': [
    'Project Manager',
    'Product Manager',
    'Scrum Master',
  ],
}

const INITIAL_FRESHER = {
  fullName: '',
  email: '',
  phone: '',
  category: 'Software Development',
  role: 'Junior Full Stack Developer',
  college: '',
  degree: '',
  graduationYear: '2026',
  skills: '',
  portfolio: '',
  resume: '',
  resumeLink: '',
  whySriVoraTech: '',
}

const INITIAL_EXPERIENCE = {
  fullName: '',
  email: '',
  phone: '',
  category: 'Engineering',
  role: 'Senior Full Stack Developer',
  company: '',
  designation: 'Senior Developer',
  yearsOfExperience: '1-2',
  skills: '',
  portfolio: '',
  noticePeriod: 'Immediate',
  resume: '',
  resumeLink: '',
  whySriVoraTech: '',
}

export default function CareersPage({ onBack, onNavigate }) {
  const [tab, setTab] = useState('fresher')
  const [fresherData, setFresherData] = useState(INITIAL_FRESHER)
  const [expData, setExpData] = useState(INITIAL_EXPERIENCE)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [resumeFile, setResumeFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    const roleSlug = new URLSearchParams(window.location.search).get('role')
    if (roleSlug) {
      const matched = OPEN_POSITIONS.find((p) => p.slug === roleSlug)
      if (matched) {
        setTab(matched.track)
        const updater = matched.track === 'fresher' ? setFresherData : setExpData
        updater((prev) => ({ ...prev, category: matched.category, role: matched.role }))
      }
    }
  }, [])

  useEffect(() => {
    setErrors({})
    setSubmitError('')
  }, [tab])

  const currentData = tab === 'fresher' ? fresherData : expData
  const setCurrentData = tab === 'fresher' ? setFresherData : setExpData
  const rolesMap = tab === 'fresher' ? fresherRolesMap : experiencedRolesMap

  const handleApplyPosition = (position) => {
    setTab(position.track)
    const updater = position.track === 'fresher' ? setFresherData : setExpData
    updater((prev) => ({
      ...prev,
      category: position.category,
      role: position.role
    }))
    setErrors({})
    setSubmitError('')
    const formEl = document.getElementById('careers-application-form')
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleResumeFileSelect = (file) => {
    if (!file) return
    const lowerName = (file.name || '').toLowerCase()
    const hasAllowedExt = ACCEPTED_RESUME_EXT.some((ext) => lowerName.endsWith(ext))
    if (!hasAllowedExt) {
      setErrors((prev) => ({ ...prev, resume: 'Please upload a PDF, DOC, or DOCX file.' }))
      return
    }
    if (file.size > MAX_RESUME_BYTES) {
      setErrors((prev) => ({ ...prev, resume: 'Resume file size must be 5 MB or smaller.' }))
      return
    }
    setResumeFile(file)
    setErrors((prev) => ({ ...prev, resume: '' }))
    setSubmitError('')
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setCurrentData((prev) => {
      const updated = { ...prev, [name]: value }
      if (name === 'category') {
        const availableRoles = rolesMap[value] || []
        updated.role = availableRoles[0] || ''
      }
      if (name === 'resume') {
        updated.resumeLink = value
      }
      return updated
    })

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (submitError) setSubmitError('')
  }

  const validate = () => {
    const d = currentData
    const errs = {}

    if (d.fullName.trim().length < 2) errs.fullName = 'Full name is required.'
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(d.email)) errs.email = 'Enter a valid email address.'
    if (d.phone.trim().length < 10) errs.phone = 'Enter a valid phone number.'
    if (!d.role) errs.role = 'Please select a role.'

    if (tab === 'fresher') {
      if (d.college.trim().length < 2) errs.college = 'College name is required.'
      if (d.degree.trim().length < 2) errs.degree = 'Degree / Branch is required.'
      if (d.skills.trim().length < 2) errs.skills = 'List at least one skill.'
      if (d.whySriVoraTech.trim().length < 2) errs.whySriVoraTech = 'Please tell us why you want to join.'
    } else {
      if (d.company.trim().length < 2) errs.company = 'Company name is required.'
      if (d.designation.trim().length < 2) errs.designation = 'Designation is required.'
      if (d.skills.trim().length < 2) errs.skills = 'List at least one skill.'
      if (d.whySriVoraTech.trim().length < 2) errs.whySriVoraTech = 'Please tell us why you want to join.'
    }


    if (!d.portfolio || d.portfolio.trim().length < 5) {
      errs.portfolio = 'Portfolio / GitHub / LinkedIn link is required.'
    }

    if (!resumeFile && (!d.resume || d.resume.trim().length < 5)) {
      errs.resume = 'Please upload a PDF/DOCX resume or provide a resume link.'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    setSubmitError('')

    const payload = resumeFile
      ? {
          ...currentData,
          resume: resumeFile,
          resumeLink: currentData.resumeLink || (typeof currentData.resume === 'string' ? currentData.resume : '')
        }
      : currentData

    const result = await submitToSheet(tab, payload)

    setSubmitting(false)

    if (result.success) {
      setSubmitted(true)
    } else {
      setSubmitError(result.error || 'Something went wrong. Please try again.')
    }
  }

  if (submitted) {
    return (
      <div className="careers-page success-page">
        <main className="careers-success-main">
          <div className="success-card glass-card">
            <div className="success-icon-wrapper">
              <CheckCircle2 size={48} className="success-icon" />
            </div>
            <h1 className="success-title-main">Application Received Successfully!</h1>
            <p className="success-subtitle-main">Thank you for applying, <strong>{currentData.fullName}</strong>.</p>
            
            {/* Detailed Application Receipt */}
            <div className="success-details-receipt">
              <div className="receipt-header">
                <FileText size={16} />
                <span>Application Reference ID: #{Date.now().toString().slice(-6)}</span>
              </div>
              <div className="receipt-body">
                <div className="receipt-row">
                  <span className="receipt-label">Applied Role</span>
                  <strong className="receipt-value">{currentData.role}</strong>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Path</span>
                  <strong className="receipt-value">{tab === 'fresher' ? 'Fresher' : 'Experienced Professional'}</strong>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Contact Email</span>
                  <span className="receipt-value">{currentData.email}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Submission Date</span>
                  <span className="receipt-value">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Application Status</span>
                  <span className="receipt-status-badge">Received & Pending Review</span>
                </div>
              </div>
            </div>

            <p className="success-desc">
              Our recruitment team will review your qualifications, technical skills, and resume. We will contact you via email or phone within 48 business hours.
            </p>
            <button onClick={onBack} className="success-home-btn">
              Return to Homepage
              <ArrowLeft size={16} style={{ transform: 'rotate(180deg)', marginLeft: '6px' }} />
            </button>
          </div>
        </main>
      </div>
    )
  }

  const careersCollectionSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Careers at SriVoraTech | Open Engineering Positions',
        url: 'https://www.srivoratech.in/careers',
        description: 'Open full-stack, AI engineering, and Cloud DevOps roles at SriVoraTech in Hyderabad.'
      },
      {
        '@type': 'ItemList',
        name: 'SriVoraTech Open Positions',
        itemListElement: OPEN_POSITIONS.map((pos, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: pos.title,
          url: `https://www.srivoratech.in/careers/${pos.slug}`
        }))
      }
    ]
  }

  return (
    <div className="careers-page">
      <SEO
        pathname="/careers"
        breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Careers', url: '/careers' }]}
        schema={careersCollectionSchema}
      />
      <main className="careers-main">
        <div className="careers-header">
          <h1 className="careers-title">Join Our Team</h1>
          <p className="careers-subtitle">
            We're always looking for passionate people. Whether you're starting out or bringing years of expertise — let's build something great together.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginTop: '16px' }}>
            <span style={{ fontSize: '12.5px', fontWeight: '700', padding: '5px 12px', background: 'rgba(0, 103, 244, 0.08)', color: '#0051c3', borderRadius: '999px', border: '1px solid rgba(0, 103, 244, 0.2)' }}>
              🚀 High-Velocity Sprint Culture
            </span>
            <span style={{ fontSize: '12.5px', fontWeight: '700', padding: '5px 12px', background: 'rgba(16, 185, 129, 0.08)', color: '#065f46', borderRadius: '999px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              💡 Direct Architect Mentorship
            </span>
            <span style={{ fontSize: '12.5px', fontWeight: '700', padding: '5px 12px', background: 'rgba(139, 92, 246, 0.08)', color: '#6d28d9', borderRadius: '999px', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
              ⭐ Modern Applied AI &amp; Cloud Stack
            </span>
          </div>
        </div>

        {/* Open Positions Grid */}
        <section className="open-positions-section" aria-labelledby="open-positions-heading">
          <div className="open-positions-header">
            <h2 id="open-positions-heading" className="open-positions-title">Open Positions</h2>
            <p className="open-positions-subtitle">
              Select a role to pre-fill the application form below, or switch tracks to apply directly.
            </p>
          </div>
          <div className="open-positions-grid">
            {OPEN_POSITIONS.map((pos) => {
              const isSelected = tab === pos.track && currentData.role === pos.role
              return (
                <article key={pos.id} className={`position-card ${isSelected ? 'selected' : ''}`}>
                  <div className="position-card-top">
                    <span className="position-dept">{pos.department}</span>
                    <span className="position-exp"><Clock size={12} /> {pos.experience}</span>
                  </div>
                  <h3 className="position-title">
                    <a
                      href={`/careers/${pos.slug}`}
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault()
                          onNavigate(`/careers/${pos.slug}`)
                        }
                      }}
                      style={{ color: 'inherit', textDecoration: 'none' }}
                    >
                      {pos.title}
                    </a>
                  </h3>
                  <p className="position-mode"><MapPin size={13} aria-hidden="true" /> {pos.workMode}</p>
                  <div className="position-skills">
                    {pos.skills.map((skill) => (
                      <span key={skill} className="position-skill-tag">{skill}</span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: 'auto' }}>
                    <a
                      href={`/careers/${pos.slug}`}
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault()
                          onNavigate(`/careers/${pos.slug}`)
                        }
                      }}
                      style={{
                        flex: 1,
                        minHeight: '44px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        color: '#0f172a',
                        fontWeight: 700,
                        fontSize: '13px',
                        textDecoration: 'none',
                        padding: '0 10px'
                      }}
                    >
                      <span>Role Details</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      className="position-apply-btn"
                      style={{ flex: 1 }}
                      onClick={() => handleApplyPosition(pos)}
                    >
                      {isSelected ? 'Selected' : 'Apply Now'}
                      <Sparkles size={14} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <div className="tab-switcher" id="careers-application-form">
          <button
            className={`tab-btn ${tab === 'fresher' ? 'active' : ''}`}
            onClick={() => setTab('fresher')}
            type="button"
          >
            <GraduationCap size={18} className="tab-icon" />
            Fresher
          </button>
          <button
            className={`tab-btn ${tab === 'experience' ? 'active' : ''}`}
            onClick={() => setTab('experience')}
            type="button"
          >
            <Briefcase size={18} className="tab-icon" />
            Experienced
          </button>
        </div>

        <div className="careers-form-card" key={tab}>
          <form onSubmit={handleSubmit} className="careers-form" noValidate>

            <div className="form-group full-width">
              <label className="form-label" htmlFor="career-fullName">Full Name *</label>
              <input
                id="career-fullName"
                type="text"
                name="fullName"
                value={currentData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                aria-invalid={errors.fullName ? 'true' : 'false'}
                aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                className={`form-input ${errors.fullName ? 'input-error' : ''}`}
              />
              {errors.fullName && (
                <span className="error-text" id="fullName-error" role="alert">
                  <AlertCircle size={12} /> {errors.fullName}
                </span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="career-email">Email Address *</label>
                <input
                  id="career-email"
                  type="email"
                  name="email"
                  value={currentData.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  aria-invalid={errors.email ? 'true' : 'false'}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  className={`form-input ${errors.email ? 'input-error' : ''}`}
                />
                {errors.email && (
                  <span className="error-text" id="email-error" role="alert">
                    <AlertCircle size={12} /> {errors.email}
                  </span>
                )}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="career-phone">Phone Number *</label>
                <input
                  id="career-phone"
                  type="tel"
                  name="phone"
                  value={currentData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  aria-invalid={errors.phone ? 'true' : 'false'}
                  aria-describedby={errors.phone ? 'phone-error' : undefined}
                  className={`form-input ${errors.phone ? 'input-error' : ''}`}
                />
                {errors.phone && (
                  <span className="error-text" id="phone-error" role="alert">
                    <AlertCircle size={12} /> {errors.phone}
                  </span>
                )}
              </div>
            </div>

            {/* Role & Category Selection Box Section */}
            <div className="roles-section-box">
              <h3 className="roles-box-title">
                {tab === 'fresher' ? 'Fresher Role Selection' : 'Experienced Role Selection'}
              </h3>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="career-category">Department / Category *</label>
                  <div className="select-wrapper">
                    <select
                      id="career-category"
                      name="category"
                      value={currentData.category}
                      onChange={handleChange}
                      className="form-input form-select"
                    >
                      {Object.keys(rolesMap).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="career-role">Role Applied For *</label>
                  <div className="select-wrapper">
                    <select
                      id="career-role"
                      name="role"
                      value={currentData.role}
                      onChange={handleChange}
                      aria-invalid={errors.role ? 'true' : 'false'}
                      aria-describedby={errors.role ? 'career-role-error' : undefined}
                      className={`form-input form-select ${errors.role ? 'input-error' : ''}`}
                    >
                      {(rolesMap[currentData.category] || []).map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.role && <span id="career-role-error" role="alert" className="error-text">{errors.role}</span>}
                </div>
              </div>
            </div>

            {tab === 'fresher' && (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="career-college">College Name *</label>
                    <input
                      id="career-college"
                      type="text"
                      name="college"
                      value={fresherData.college}
                      onChange={handleChange}
                      placeholder="e.g. SRM, VIT, Anna Univ"
                      aria-invalid={errors.college ? 'true' : 'false'}
                      aria-describedby={errors.college ? 'career-college-error' : undefined}
                      className={`form-input ${errors.college ? 'input-error' : ''}`}
                    />
                    {errors.college && <span id="career-college-error" role="alert" className="error-text">{errors.college}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="career-degree">Degree / Branch *</label>
                    <input
                      id="career-degree"
                      type="text"
                      name="degree"
                      value={fresherData.degree}
                      onChange={handleChange}
                      placeholder="e.g. B.Tech Computer Science"
                      aria-invalid={errors.degree ? 'true' : 'false'}
                      aria-describedby={errors.degree ? 'career-degree-error' : undefined}
                      className={`form-input ${errors.degree ? 'input-error' : ''}`}
                    />
                    {errors.degree && <span id="career-degree-error" role="alert" className="error-text">{errors.degree}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="career-grad-year">Year of Graduation *</label>
                    <div className="select-wrapper">
                      <select
                        id="career-grad-year"
                        name="graduationYear"
                        value={fresherData.graduationYear}
                        onChange={handleChange}
                        className="form-input form-select"
                      >
                        <option value="2024">2024</option>
                        <option value="2025">2025</option>
                        <option value="2026">2026</option>
                        <option value="2027">2027</option>
                        <option value="2028">2028</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="career-skills-fresher">Technical Skills *</label>
                    <input
                      id="career-skills-fresher"
                      type="text"
                      name="skills"
                      value={fresherData.skills}
                      onChange={handleChange}
                      placeholder="e.g. React, Python, Java, SQL"
                      aria-invalid={errors.skills ? 'true' : 'false'}
                      aria-describedby={errors.skills ? 'career-skills-fresher-error' : undefined}
                      className={`form-input ${errors.skills ? 'input-error' : ''}`}
                    />
                    {errors.skills && <span id="career-skills-fresher-error" role="alert" className="error-text">{errors.skills}</span>}
                  </div>
                </div>
              </>
            )}

            {tab === 'experience' && (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="career-company">Current / Last Company *</label>
                    <input
                      id="career-company"
                      type="text"
                      name="company"
                      value={expData.company}
                      onChange={handleChange}
                      placeholder="e.g. TCS, Infosys, Startup"
                      aria-invalid={errors.company ? 'true' : 'false'}
                      aria-describedby={errors.company ? 'career-company-error' : undefined}
                      className={`form-input ${errors.company ? 'input-error' : ''}`}
                    />
                    {errors.company && <span id="career-company-error" role="alert" className="error-text">{errors.company}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="career-designation">Designation / Role Title *</label>
                    <input
                      id="career-designation"
                      type="text"
                      name="designation"
                      value={expData.designation}
                      onChange={handleChange}
                      placeholder="e.g. Senior Software Engineer"
                      aria-invalid={errors.designation ? 'true' : 'false'}
                      aria-describedby={errors.designation ? 'career-designation-error' : undefined}
                      className={`form-input ${errors.designation ? 'input-error' : ''}`}
                    />
                    {errors.designation && <span id="career-designation-error" role="alert" className="error-text">{errors.designation}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="career-years">Years of Experience</label>
                    <div className="select-wrapper">
                      <select
                        id="career-years"
                        name="yearsOfExperience"
                        value={expData.yearsOfExperience}
                        onChange={handleChange}
                        className="form-input form-select"
                      >
                        <option value="1-2">1 – 2 Years</option>
                        <option value="2-4">2 – 4 Years</option>
                        <option value="4-6">4 – 6 Years</option>
                        <option value="6-8">6 – 8 Years</option>
                        <option value="8-10">8 – 10 Years</option>
                        <option value="10+">10+ Years</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="career-skills-exp">Technical Skills *</label>
                    <input
                      id="career-skills-exp"
                      type="text"
                      name="skills"
                      value={expData.skills}
                      onChange={handleChange}
                      placeholder="e.g. React, Node.js, AWS, Docker"
                      aria-invalid={errors.skills ? 'true' : 'false'}
                      aria-describedby={errors.skills ? 'career-skills-exp-error' : undefined}
                      className={`form-input ${errors.skills ? 'input-error' : ''}`}
                    />
                    {errors.skills && <span id="career-skills-exp-error" role="alert" className="error-text">{errors.skills}</span>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="career-notice">Notice Period</label>
                    <div className="select-wrapper">
                      <select
                        id="career-notice"
                        name="noticePeriod"
                        value={expData.noticePeriod}
                        onChange={handleChange}
                        className="form-input form-select"
                      >
                        <option value="Immediate">Immediate</option>
                        <option value="15 Days">15 Days</option>
                        <option value="1 Month">1 Month</option>
                        <option value="2 Months">2 Months</option>
                        <option value="3 Months">3 Months</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="career-portfolio-exp">Portfolio / LinkedIn Link *</label>
                    <input
                      id="career-portfolio-exp"
                      type="url"
                      name="portfolio"
                      value={expData.portfolio}
                      onChange={handleChange}
                      placeholder="https://linkedin.com/in/username"
                      aria-invalid={errors.portfolio ? 'true' : 'false'}
                      aria-describedby={errors.portfolio ? 'career-portfolio-exp-error' : undefined}
                      className={`form-input ${errors.portfolio ? 'input-error' : ''}`}
                    />
                    {errors.portfolio && <span id="career-portfolio-exp-error" role="alert" className="error-text">{errors.portfolio}</span>}
                  </div>
                </div>
              </>
            )}

            {tab === 'fresher' && (
              <div className="form-group full-width">
                <label className="form-label" htmlFor="career-portfolio-fresher">Portfolio / GitHub Link *</label>
                <input
                  id="career-portfolio-fresher"
                  type="url"
                  name="portfolio"
                  value={fresherData.portfolio}
                  onChange={handleChange}
                  placeholder="https://github.com/username"
                  aria-invalid={errors.portfolio ? 'true' : 'false'}
                  aria-describedby={errors.portfolio ? 'career-portfolio-fresher-error' : undefined}
                  className={`form-input ${errors.portfolio ? 'input-error' : ''}`}
                />
                {errors.portfolio && <span id="career-portfolio-fresher-error" role="alert" className="error-text">{errors.portfolio}</span>}
              </div>
            )}

            {/* Resume File Upload & Optional Link Box */}
            <div className="form-group full-width">
              <label className="form-label" htmlFor="career-resume-file">Resume / CV (PDF or DOCX, max 5 MB) *</label>
              <div
                className={`resume-dropzone ${dragActive ? 'drag-active' : ''} ${errors.resume ? 'input-error' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragActive(true)
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragActive(false)
                  const droppedFile = e.dataTransfer?.files?.[0]
                  if (droppedFile) handleResumeFileSelect(droppedFile)
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    fileInputRef.current?.click()
                  }
                }}
              >
                <input
                  ref={fileInputRef}
                  id="career-resume-file"
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const selected = e.target.files?.[0]
                    if (selected) handleResumeFileSelect(selected)
                  }}
                />
                {resumeFile ? (
                  <div className="resume-file-chip" onClick={(e) => e.stopPropagation()}>
                    <div className="resume-file-meta">
                      <FileText size={18} />
                      <span>{resumeFile.name} ({(resumeFile.size / 1024).toFixed(0)} KB)</span>
                    </div>
                    <button
                      type="button"
                      className="resume-file-remove"
                      aria-label="Remove uploaded resume"
                      onClick={() => {
                        setResumeFile(null)
                        if (fileInputRef.current) fileInputRef.current.value = ''
                      }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="resume-dropzone-prompt">
                    <Upload size={20} />
                    <span>Drag &amp; drop your resume here, or <strong>browse file</strong></span>
                    <small>Accepted: PDF, DOC, DOCX up to 5 MB</small>
                  </div>
                )}
              </div>

              <div className="resume-url-fallback">
                <label className="form-label" htmlFor="career-resume-link" style={{ fontSize: '0.82rem', marginTop: '10px' }}>
                  Or paste a Google Drive / Dropbox Resume Link {resumeFile ? '(Optional)' : ''}
                </label>
                <input
                  id="career-resume-link"
                  type="url"
                  name="resume"
                  value={typeof currentData.resume === 'string' ? currentData.resume : ''}
                  onChange={handleChange}
                  placeholder="https://drive.google.com/your-resume-link"
                  className={`form-input ${errors.resume ? 'input-error' : ''}`}
                />
              </div>
              {errors.resume && <span className="error-text">{errors.resume}</span>}
            </div>

            <div className="form-group full-width">
              <label className="form-label" htmlFor="career-why">Why do you want to join SriVoraTech? *</label>
              <textarea
                id="career-why"
                name="whySriVoraTech"
                value={currentData.whySriVoraTech}
                onChange={handleChange}
                placeholder="Share your goals and why you're excited about this role..."
                aria-invalid={errors.whySriVoraTech ? 'true' : 'false'}
                aria-describedby={errors.whySriVoraTech ? 'career-why-error' : undefined}
                className={`form-input form-textarea ${errors.whySriVoraTech ? 'input-error' : ''}`}
              />
              {errors.whySriVoraTech && <span id="career-why-error" role="alert" className="error-text">{errors.whySriVoraTech}</span>}
            </div>

            <div aria-live="polite">
              {submitError && (
                <div className="form-error-banner" role="alert">
                  <AlertCircle size={18} aria-hidden="true" />
                  {submitError}
                </div>
              )}
            </div>

            <button type="submit" className="careers-submit-btn" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="btn-spinner" />
                  <span>Submitting…</span>
                </>
              ) : (
                <>
                  <span>Submit Application</span>
                  <Send size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

