import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase.js'
import './Auth.css'

function getErrorMessage(code) {
  if (code === 'auth/invalid-credential') {
    return 'That email and password do not match. Please try again.'
  } else if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a minute and try again.'
  }
  return 'Something went wrong (' + code + '). Please try again.'
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        navigate('/')
      })
      .catch((err) => {
        console.error('Error logging in:', err)
        setError(getErrorMessage(err.code))
        setLoading(false)
      })
  }

  return (
    <div className="auth-card">
      <div className="auth-header">
        <h1>Log in</h1>
      </div>
      <div className="auth-body">
        <p className="auth-tagline muted">Track your squat, bench, and deadlift and plan your meet attempts.</p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? 'Logging in…' : 'Log in'}
          </button>
        </form>
        <p className="auth-switch">
          New user? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
