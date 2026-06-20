import Header from '../Header'

function AuthLayout({ children, theme, setTheme }) {
  return (
    <div className="page-frame">
      <Header theme={theme} setTheme={setTheme} />
      <main className="auth-page">
        <section className="auth-card">
          <div className="section-copy">
            <span className="section-badge">Authentication</span>
            <h1>Continue your interview prep with IntervueX</h1>
            <p>
              Sign in to access AI mock interviews, personalised feedback, and your
              performance analytics.
            </p>
          </div>
          <div className="auth-widget">{children}</div>
        </section>
      </main>
    </div>
  )
}

export default AuthLayout
