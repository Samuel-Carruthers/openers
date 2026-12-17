import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db, loadSessions } from './firebase.js'
import MeetForm from './MeetForm.jsx'
import MeetCountdown from './MeetCountdown.jsx'
import MeetDay from './MeetDay.jsx'
import AttemptPlan from './AttemptPlan.jsx'
import PlateCalculator from './PlateCalculator.jsx'
import './MeetPlanner.css'

function MeetPlanner({ user }) {
  const [meet, setMeet] = useState(null)
  const [sessions, setSessions] = useState([])
  const [plateWeight, setPlateWeight] = useState('')
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        const meetDoc = await getDoc(doc(db, 'meets', user.uid))
        if (meetDoc.exists()) {
          setMeet(meetDoc.data())
        }

        setSessions(await loadSessions(user.uid))
      } catch (err) {
        console.error(err)
        setError('Could not load your meet and training data. Please refresh to try again.')
      }
      setLoading(false)
    }
    loadData()
  }, [user])

  function handleSaved(newMeet) {
    setMeet(newMeet)
    setEditing(false)
  }

  if (loading) {
    return <p className="loading">Loading your meet…</p>
  }

  if (error) {
    return (
      <div className="card narrow-page">
        <p className="error">{error}</p>
      </div>
    )
  }

  return (
    <div className="narrow-page">
      <h1>Meet planner</h1>

      {meet === null || editing ? (
        <MeetForm
          user={user}
          meet={meet}
          onSaved={handleSaved}
          onCancel={meet ? () => setEditing(false) : null}
        />
      ) : (
        <MeetCountdown
          user={user}
          meet={meet}
          onEdit={() => setEditing(true)}
          onDeleted={() => setMeet(null)}
        />
      )}

      {meet !== null && !editing && (
        <MeetDay
          user={user}
          meet={meet}
          sessions={sessions}
          onSaved={(results) => setMeet({ ...meet, results })}
        />
      )}

      <AttemptPlan sessions={sessions} onPickWeight={(weight) => setPlateWeight(String(weight))} />
      <PlateCalculator weight={plateWeight} onWeightChange={setPlateWeight} />
    </div>
  )
}

export default MeetPlanner
