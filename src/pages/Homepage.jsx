import { useUser } from '@clerk/react'
import { Link } from 'react-router-dom'
import HeroVisual from '../components/HeroVisual'
import { landingCards } from '../data/siteContent'

function Homepage() {
  const { isSignedIn } = useUser()

  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="section-badge">AI-Powered Interview Platform</span>
          <h1>
            Crack Interviews,
            <span> Build Your Future</span>
          </h1>
          <p>
            Practice smarter with AI-driven mock interviews, real-time feedback, and
            analytics that help you land your dream job.
          </p>
          <div className="cta-row">
            {isSignedIn ? (
              <Link className="button primary large" to="/features">
                Join Session
              </Link>
            ) : (
              <>
                <Link className="button primary large" to="/sign-up">
                  Get Started Free
                </Link>
                <Link className="button secondary large" to="/sign-in">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>

        <HeroVisual variant="girl" />
      </section>

      <section className="feature-preview">
        <div className="section-divider" />
        <div className="section-copy centered">
          <h2 className="feature-preview-heading">
            <span className="heading-line heading-unified">
              Everything you need to ace your
            </span>
            <span className="typing-line">Interviews</span>
          </h2>
        </div>

        <div className="card-grid">
          {landingCards.map((card) => (
            <article className="info-card" key={card.title}>
              <div className="icon-badge">{card.icon}</div>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

export default Homepage
