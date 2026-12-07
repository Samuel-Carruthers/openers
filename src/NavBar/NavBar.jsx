import { Link, NavLink, useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase.js'
import './NavBar.css'

function NavBar({ user, unsavedLog, setUnsavedLog }) {
  const navigate = useNavigate()

  function okToLeave() {
    if (!unsavedLog) {
      return true
    }
    if (window.confirm('Leave this page? The session you are logging has not been saved.')) {
      setUnsavedLog(false)
      return true
    }
    return false
  }

  function handleLinkClick(e) {
    if (!okToLeave()) {
      e.preventDefault()
    }
  }

  function handleLogout() {
    if (!okToLeave()) {
      return
    }
    signOut(auth)
      .then(() => {
        navigate('/login')
      })
      .catch((error) => {
        console.error('Error logging out:', error)
      })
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
