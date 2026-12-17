import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from './firebase.js'
import './Auth.css'

function getErrorMessage(code) {
  if (code === 'auth/invalid-email') {
    return 'Enter a valid email address.'
  }
  if (code === 'auth/invalid-credential') {
    return 'That email and password do not match. Please try again.'
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a minute and try again.'
  }
  return 'Something went wrong (' + code + '). Please try again.'
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  function findError() {
    if (email.trim() === '') {
      return 'Enter your email.'
    }
    if (password === '') {
      return 'Enter your password.'
    }
    return ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const message = findError()
    setError(message)
    if (message) {
      return
    }

    setSubmitting(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      navigate('/', { replace: true })
    } catch (err) {
      console.error(err)
      setError(getErrorMessage(err.code))
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-card">
      <div className="auth-header">
        <h1>Log in</h1>
      </div>
      <div className="auth-body">
        <p className="auth-tagline muted">Track your squat, bench, and deadlift and plan your meet attempts.</p>
        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Log in'}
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
