import { useState, useRef } from 'react'
import { ArrowRight, CheckCircle2, Layers, X } from 'lucide-react'
import { FEATURED_WORK } from '../data/siteCatalog'
import ResponsiveImage from './ResponsiveImage'
import { useDialogA11y } from '../hooks/useDialogA11y'
import './SelectedWork.css'

export default function SelectedWork({ onNavigate }) {
  const [selectedProject, setSelectedProject] = useState(null)
  const closeModalRef = useRef(null)

  const { dialogRef } = useDialogA11y({
    isOpen: Boolean(selectedProject),
    onClose: () => setSelectedProject(null),
    initialFocusRef: closeModalRef,
    lockScroll: true
  })

  return (
    <section className="selected-work-section" id="work" aria-labelledby="selected-work-heading">
      <div className="container">
        <div className="selected-work-header">
          <span className="section-eyebrow">Selected Work</span>
          <h2 id="selected-work-heading" className="section-title">
            Engineered Platforms &amp; <span className="gradient-text">Case Studies</span>
          </h2>
          <p className="section-subtitle">
            Real enterprise architectures and interactive technical demos built by SriVoraTech, labeled accurately by stage.
          </p>
        </div>

        <div className="selected-work-grid">
          {FEATURED_WORK.map((project) => (
            <article key={project.id} className="selected-work-card">
              <div className="selected-work-media">
                <ResponsiveImage
                  src={project.image}
                  alt={`${project.title} preview interface`}
                  width={project.width}
                  height={project.height}
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="selected-work-img"
                  loading="lazy"
                />
                <span className="work-stage-badge">{project.statusLabel}</span>
              </div>

              <div className="selected-work-body">
                <div className="work-category">{project.category}</div>
                <h3 className="work-card-title">{project.title}</h3>
                <p className="work-card-summary">{project.summary}</p>
                <p className="work-card-outcome">
                  <CheckCircle2 size={15} className="outcome-icon" aria-hidden="true" />
                  <span>{project.outcome}</span>
                </p>

                <ul className="work-stack-list" aria-label={`${project.title} technologies`}>
                  {project.stack.map((tech) => (
                    <li key={tech} className="work-stack-pill">
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="work-card-actions">
                  <button
                    type="button"
                    className="work-inspect-btn"
                    onClick={() => setSelectedProject(project)}
                  >
                    <Layers size={15} aria-hidden="true" />
                    <span>Architecture Summary</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="selected-work-footer">
          <a
            href="/work"
            className="work-all-link"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault()
                onNavigate('/work')
              }
            }}
          >
            <span>Explore Full Portfolio &amp; Interactive Previews</span>
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>

      {selectedProject && (
        <div
          className="work-modal-backdrop"
          onClick={() => setSelectedProject(null)}
        >
          <div
            ref={dialogRef}
            className="work-modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="work-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="work-modal-header">
              <div>
                <span className="work-modal-stage">{selectedProject.statusLabel}</span>
                <h3 id="work-modal-title" className="work-modal-title">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                ref={closeModalRef}
                type="button"
                className="work-modal-close"
                onClick={() => setSelectedProject(null)}
                aria-label="Close case study summary"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="work-modal-media">
              <ResponsiveImage
                src={selectedProject.image}
                alt={`${selectedProject.title} expanded preview`}
                width={selectedProject.width}
                height={selectedProject.height}
                sizes="(max-width: 768px) 95vw, 720px"
                className="work-modal-img"
              />
            </div>

            <div className="work-modal-content">
              <p>{selectedProject.summary}</p>
              <p className="work-modal-outcome">
                <strong>Delivered Result:</strong> {selectedProject.outcome}
              </p>
              <div className="work-modal-cta-row">
                <a
                  href="/work"
                  className="work-modal-secondary"
                  onClick={(e) => {
                    e.preventDefault()
                    setSelectedProject(null)
                    onNavigate?.('/work')
                  }}
                >
                  Open Full Case Studies
                </a>
                <a
                  href="#contact"
                  className="btn-primary work-modal-primary"
                  onClick={(e) => {
                    e.preventDefault()
                    setSelectedProject(null)
                    onNavigate?.('/#contact')
                  }}
                >
                  Request a Discovery Call <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
