import { UserButton, useUser } from '@clerk/react'
import { Link, NavLink } from 'react-router-dom'
import FeatureGlyph from './FeatureGlyph'

function Header({ theme, setTheme }) {
  const { isSignedIn } = useUser()

  return (
    <header className="site-header">
      <Link className="logo" to="/">
        Intervue<span>X</span>
      </Link>

      <div className="header-actions">
        <button
          className="theme-button"
          type="button"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          aria-label="Toggle theme"
        >
          <FeatureGlyph type="theme" />
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/about">About</NavLink>
          <NavLink to="/features">Features</NavLink>
          {isSignedIn && <NavLink to="/dashboard">Dashboard</NavLink>}
          {isSignedIn && <NavLink to="/problems">Problems</NavLink>}
        </nav>

        {isSignedIn ? (
          <div className="signed-in-actions">
            <div className="profile-circle">
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        ) : (
          <Link className="button secondary nav-login" to="/sign-in">
            Login
          </Link>
        )}
      </div>
    </header>
  )
}

export default Header
