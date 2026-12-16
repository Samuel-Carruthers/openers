import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from './firebase.js'
import MeetForm from './MeetForm.jsx'
import MeetCountdown from './MeetCountdown.jsx'
import './MeetPlanner.css'

function MeetPlanner({ user }) {
  const [meet, setMeet] = useState(null)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadMeet() {
      try {
        const meetDoc = await getDoc(doc(db, 'meets', user.uid))
        if (meetDoc.exists()) {
          setMeet(meetDoc.data())
        }
      } catch (err) {
        console.error(err)
        setError('Could not load your meet. Please refresh to try again.')
      }
      setLoading(false)
    }
    loadMeet()
  }, [user])

  function handleSaved(newMeet) {
    setMeet(newMeet)
    setEditing(false)
  }

  if (loading) {
    return <p className="loading">Loading your meet…</p>
  }

  if (error) {
    return <p className="error">{error}</p>
  }

  return (
    <div className="meet-planner">
      <h1>Meet planner</h1>

      {meet === null || editing ? (
        <MeetForm
          user={user}
          meet={meet}
          onSaved={handleSaved}
          onCancel={meet ? () => setEditing(false) : null}
        />
      ) : (
        <MeetCountdown meet={meet} onEdit={() => setEditing(true)} />
      )}
    </div>
  )
}

export default MeetPlanner
