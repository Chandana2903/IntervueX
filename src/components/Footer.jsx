import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <Link className="logo footer-logo" to="/">
          Intervue<span>X</span>
        </Link>
        <p>
          AI-powered interview preparation platform to help you practice, improve, and
          succeed.
        </p>
      </div>

      <div>
        <h4>Product</h4>
        <Link to="/features">Features</Link>
        <Link to="/sign-up">Get Started</Link>
      </div>

      <div>
        <h4>Company</h4>
        <Link to="/about">About</Link>
      </div>

      <div>
        <h4>Legal</h4>
        <a href="/">Privacy Policy</a>
        <a href="/">Terms of Service</a>
      </div>

      <div>
        <h4>Follow Us</h4>
        <div className="social-links">
          <a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a>
          <a href="https://linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://twitter.com" target="_blank" rel="noreferrer">Twitter</a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
