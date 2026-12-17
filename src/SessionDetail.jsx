import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteDoc, doc } from 'firebase/firestore'
import { format, parseISO } from 'date-fns'
import { db, getOwnSession } from './firebase.js'
import { roundedE1rm } from './calc.js'
import './SessionDetail.css'

function SessionDetail({ user }) {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    async function loadSession() {
      try {
        const loaded = await getOwnSession(sessionId, user.uid)
        if (loaded === null) {
          setError('Could not find this session.')
        } else {
          setSession(loaded)
        }
      } catch (err) {
        console.error(err)
        setError('Could not load this session. Please refresh to try again.')
      }
      setLoading(false)
    }
    loadSession()
  }, [sessionId, user])

  async function handleDelete() {
    if (!window.confirm('Delete this session? This cannot be undone.')) {
      return
    }
    setDeleting(true)
    try {
      await deleteDoc(doc(db, 'sessions', sessionId))
      navigate('/', { replace: true })
    } catch (err) {
      console.error(err)
      setError('Could not delete the session. Check your connection and try again.')
      setDeleting(false)
    }
  }

  if (loading) {
    return <p className="loading">Loading your session…</p>
  }

  if (session === null) {
    return (
      <div className="card narrow-page">
        <p className="error">{error}</p>
        <Link to="/">Go to dashboard</Link>
      </div>
    )
  }

  return (
    <div className="narrow-page">
      <div className="page-top">
        <div>
          <h1>{format(parseISO(session.date), 'EEEE, MMMM d, yyyy')}</h1>
          <p className="muted session-bodyweight">
            {session.bodyweight ? 'Bodyweight ' + session.bodyweight + ' lb' : 'Bodyweight not logged'}
          </p>
        </div>
        <div className="session-actions">
          <Link to={'/sessions/' + sessionId + '/edit'} className="btn">Edit</Link>
          <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {session.exercises.map((exercise, index) => (
        <section key={index} className="card">
          <div className="card-header">
            <h2>{exercise.name}</h2>
          </div>
          <table>
            <thead>
              <tr>
                <th>Set</th>
                <th>Weight (lb)</th>
                <th>Reps</th>
                <th>RPE</th>
                <th className="e1rm-heading">{exercise.lift && 'e1RM'}</th>
              </tr>
            </thead>
            <tbody>
              {exercise.sets.map((set, setIndex) => (
                <tr key={setIndex}>
                  <td className="muted">{setIndex + 1}</td>
                  <td>{set.weight}</td>
                  <td>{set.reps}</td>
                  <td>{set.rpe === null ? '--' : set.rpe}</td>
                  <td className="muted set-e1rm">
                    {exercise.lift ? roundedE1rm(set) : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  )
}

export default SessionDetail
