function HeroVisual({ variant, compact = false }) {
  const figure =
    variant === 'featureBoy'
      ? '/assets/boyfeature.PNG'
      : variant === 'boy'
        ? '/assets/boysitting.png'
        : '/assets/girl_sitting.PNG'

  return (
    <div
      className={`hero-visual ${compact ? 'compact' : ''} ${
        variant === 'featureBoy' ? 'feature-layout' : ''
      }`}
    >
      <div className="floating-card feedback-card">
        <div className="card-topline">
          <span>AI Feedback</span>
          <span>85%</span>
        </div>
        <div className="progress-ring">
          <div />
          <div>
            <strong>Great performance!</strong>
            <p>Keep practicing.</p>
          </div>
        </div>
      </div>

      <div className="floating-card chart-card">
        <div className="card-topline">
          <span>Your Progress</span>
          <span>75%</span>
        </div>
        <img className="progress-image" src="/assets/dashboard.PNG" alt="Progress dashboard" />
      </div>

      <div className="floating-card interview-card">
        <div className="card-topline">
          <span>Interview Type</span>
        </div>
        <ul>
          <li>Coding</li>
          <li>HR Round</li>
          <li>System Design</li>
        </ul>
      </div>

      <img className="hero-figure" src={figure} alt="Candidate practicing an interview" />
    </div>
  )
}

export default HeroVisual
