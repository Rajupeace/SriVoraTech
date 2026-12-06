import { FileCheck2, MonitorPlay, LifeBuoy } from 'lucide-react'
import './TrustTicker.css'

export default function TrustTicker() {
  // Distinct client deliverables below the hero so the 3 hero proof points are never repeated
  const deliverables = [
    {
      icon: FileCheck2,
      title: 'Fixed-Scope Milestone Roadmap',
      desc: 'Written architecture blueprint, itemized sprint milestones, and a transparent fixed-price estimate before development starts.',
      badge: 'Clear Delivery Plan'
    },
    {
      icon: MonitorPlay,
      title: 'Weekly Staging Previews',
      desc: 'Live preview links, direct communication with lead engineers, and working product increments reviewed every week.',
      badge: 'Live Visibility'
    },
    {
      icon: LifeBuoy,
      title: 'Deployment & 30-Day Warranty',
      desc: 'Production launch runbooks, API and schema documentation, team walkthroughs, and 30-day post-launch defect resolution.',
      badge: 'Launch Support'
    }
  ]

  return (
    <section className="proof-points-section" aria-label="What Clients Receive">
      <div className="container">
        <div className="proof-points-grid">
          {deliverables.map((point, idx) => {
            const Icon = point.icon
            return (
              <div key={idx} className="proof-point-card">
                <div className="proof-point-header">
                  <div className="proof-point-icon-box">
                    <Icon size={20} />
                  </div>
                  <span className="proof-point-badge">{point.badge}</span>
                </div>
                <h3 className="proof-point-title">{point.title}</h3>
                <p className="proof-point-desc">{point.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
