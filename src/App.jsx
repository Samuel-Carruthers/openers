import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase.js'
import NavBar from './NavBar.jsx'
import Login from './Login.jsx'
import Signup from './Signup.jsx'
import Dashboard from './Dashboard.jsx'
import LogSession from './LogSession.jsx'
import MeetPlanner from './MeetPlanner.jsx'
import SessionDetail from './SessionDetail.jsx'
import NotFound from './NotFound.jsx'

function RequireUser({ user, children }) {
  if (user === null) {
    return <Navigate to="/login" replace />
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
    let title = PAGE_TITLES[location.pathname] || 'Page not found'
    if (location.pathname.startsWith('/sessions/')) {
      title = location.pathname.endsWith('/edit') ? 'Edit session' : 'Session'
    }
    document.title = title + ' · Openers'
  }, [location.pathname])
  return null
}

function App() {
  const [user, setUser] = useState(undefined)
  const [unsavedLog, setUnsavedLog] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
    })
    return unsubscribe
  }, [])

  if (user === undefined) {
    return <p className="loading">Loading…</p>
  }

  return (
    <Router>
      <PageTitle />
      <NavBar user={user} unsavedLog={unsavedLog} />
      <main className="page">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/signup" element={user ? <Navigate to="/" replace /> : <Signup />} />
          <Route path="/" element={<RequireUser user={user}><Dashboard user={user} /></RequireUser>} />
          <Route path="/log" element={<RequireUser user={user}><LogSession key="new" user={user} onUnsavedChange={setUnsavedLog} /></RequireUser>} />
          <Route path="/sessions/:sessionId" element={<RequireUser user={user}><SessionDetail user={user} /></RequireUser>} />
          <Route path="/sessions/:sessionId/edit" element={<RequireUser user={user}><LogSession key="edit" user={user} onUnsavedChange={setUnsavedLog} /></RequireUser>} />
          <Route path="/meet" element={<RequireUser user={user}><MeetPlanner user={user} /></RequireUser>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </Router>
  )
}

export default App
