import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase.js'
import NavBar from './NavBar/NavBar.jsx'
import Login from './Auth/Login.jsx'
import Signup from './Auth/Signup.jsx'
import Dashboard from './Dashboard/Dashboard.jsx'
import LogSession from './LogSession/LogSession.jsx'
import MeetPlanner from './MeetPlanner/MeetPlanner.jsx'
import NotFound from './NotFound/NotFound.jsx'

function RequireUser({ user, children }) {
  if (user === null) {
    return <Navigate to="/login" />
  }
  return children
}

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/log': 'Log session',
  '/meet': 'Meet planner',
  '/login': 'Log in',
  '/signup': 'Sign up',
}

function PageTitle() {
  const location = useLocation()
  useEffect(() => {
    const title = PAGE_TITLES[location.pathname] || 'Page not found'
    document.title = title + ' · Openers'
  }, [location.pathname])
  return null
}

function App() {
  const [user, setUser] = useState(undefined)
  const [unsavedLog, setUnsavedLog] = useState(false)

  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
    })
  }, [])

  if (user === undefined) {
    return <p className="loading">Loading…</p>
  }

  return (
    <Router>
      <PageTitle />
      <NavBar user={user} unsavedLog={unsavedLog} setUnsavedLog={setUnsavedLog} />
      <main className="page">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
          <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />
          <Route path="/" element={<RequireUser user={user}><Dashboard user={user} /></RequireUser>} />
          <Route path="/log" element={<RequireUser user={user}><LogSession user={user} onUnsavedChange={setUnsavedLog} /></RequireUser>} />
          <Route path="/meet" element={<RequireUser user={user}><MeetPlanner /></RequireUser>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </Router>
  )
}

export default App
