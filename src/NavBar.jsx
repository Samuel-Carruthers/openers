import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from './firebase.js'
import './NavBar.css'

function NavBar({ user, unsavedLog }) {
  const navigate = useNavigate()
  const location = useLocation()

  function okToLeave() {
    if (!unsavedLog) {
      return true
    }
    return window.confirm('Leave this page? Your unsaved session changes will be lost.')
  }

  function handleLinkClick(e) {
    const samePage = e.currentTarget.getAttribute('href') === location.pathname
    if (!samePage && !okToLeave()) {
      e.preventDefault()
    }
  }

  async function handleLogout() {
    if (!okToLeave()) {
      return
    }
    try {
      await signOut(auth)
      navigate('/login', { replace: true })
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <header className="navbar">
      <nav className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={handleLinkClick}>Openers</Link>
        {user && (
          <div className="navbar-links">
            <NavLink to="/" end className="nav-link" onClick={handleLinkClick}>Dashboard</NavLink>
            <NavLink to="/log" className="nav-link" onClick={handleLinkClick}>Log session</NavLink>
            <NavLink to="/meet" className="nav-link" onClick={handleLinkClick}>Meet planner</NavLink>
            <button type="button" className="nav-logout" onClick={handleLogout}>Log out</button>
          </div>
        )}
      </nav>
    </header>
  )
}

export default NavBar
