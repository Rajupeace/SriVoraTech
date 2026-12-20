import { DELIVERY_PROCESS_STEPS } from '../data/siteCatalog'
import './DeliveryProcess.css'

export default function DeliveryProcess() {
  return (
    <section className="delivery-process-section" id="process" aria-labelledby="delivery-process-heading">
      <div className="container">
        <div className="process-header">
          <span className="section-eyebrow">Delivery Process</span>
          <h2 id="delivery-process-heading" className="section-title">
            Four Steps From <span className="gradient-text">Scope to Production</span>
          </h2>
          <p className="section-subtitle">
            Structured agile execution with direct engineer communication, weekly staging previews, and verified milestones.
          </p>
        </div>

        <ol className="process-steps-grid">
          {DELIVERY_PROCESS_STEPS.map((item) => (
            <li key={item.step} className="process-step-card">
              <div className="process-step-num" aria-hidden="true">
                {item.step}
              </div>
              <h3 className="process-step-title">{item.title}</h3>
              <p className="process-step-desc">{item.description}</p>
              <div className="process-step-deliverable">
                <span className="deliverable-tag">Deliverable</span>
                <span>{item.deliverable}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
