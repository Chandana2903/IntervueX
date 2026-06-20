import { Link } from 'react-router-dom'
import { primaryFeatures } from '../data/siteContent'

function Featurespage() {
  return (
    <>
      <section className="features-page">
        <div className="section-copy centered features-copy">
          <span className="section-badge">Features</span>
          <h1 className="features-title">
            <span className="features-title-top">Everything you need to ace your</span>
            <span className="typing-line features-typing">Interviews</span>
          </h1>
          <p>Powerful features to boost your interview preparation.</p>
        </div>

        <div className="features-timeline">
          {primaryFeatures.map((feature, index) => (
            <div
              className={`feature-row ${index % 2 === 0 ? 'image-left' : 'image-right'}`}
              key={feature.id}
            >
              <div className="feature-side media-slot">
                <div className="feature-media-card interactive-card">
                  <img src={feature.image} alt={feature.title} />
                </div>
              </div>

              <div className="feature-center">
                <span className="timeline-marker feature-marker">{feature.id}</span>
              </div>

              <article className="feature-side feature-detail-card interactive-card">
                <div className="feature-card-icon">{feature.icon}</div>
                <div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </article>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-panel">
        <div>
          <h2>Ready to take your preparation to the next level?</h2>
          <p>Join thousands of learners who are already cracking their dream jobs.</p>
          <Link className="button primary" to="/sign-up">
            Join Session
          </Link>
        </div>

        <img src="/assets/boygirl.png" alt="Two learners practicing together" />
      </section>
    </>
  )
}

export default Featurespage
