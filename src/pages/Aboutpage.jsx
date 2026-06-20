import { values } from '../data/siteContent'

function Aboutpage() {
  return (
    <section className="about-section">
      <div className="about-hero">
        <div className="section-copy">
          <span className="section-badge">About Us</span>
          <h1>
            We&apos;re on a mission to
            <span> transform interview preparation</span>
          </h1>
          <p>
            IntervueX was built to help students, job seekers, and professionals
            practice smarter with AI and land better opportunities.
          </p>
        </div>

        <img src="/assets/team.PNG" alt="IntervueX team illustration" />
      </div>

      <div className="card-grid values-grid">
        {values.map((value) => (
          <article className="info-card" key={value.title}>
            <div className="icon-badge">{value.icon}</div>
            <h3>{value.title}</h3>
            <p>{value.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Aboutpage
