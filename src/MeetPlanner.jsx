import { useEffect, useState } from 'react'
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore'
import { db } from './firebase.js'
import MeetForm from './MeetForm.jsx'
import MeetCountdown from './MeetCountdown.jsx'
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
    async function loadMeet() {
      try {
        const meetDoc = await getDoc(doc(db, 'meets', user.uid))
        if (meetDoc.exists()) {
          setMeet(meetDoc.data())
        }

        const q = query(collection(db, 'sessions'), where('userId', '==', user.uid))
        const snapshot = await getDocs(q)
        const rows = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        rows.sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
        setSessions(rows)
      } catch (err) {
        console.error(err)
        setError('Could not load your meet and training data. Please refresh to try again.')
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

      <AttemptPlan sessions={sessions} onPickWeight={(weight) => setPlateWeight(String(weight))} />
      <PlateCalculator weight={plateWeight} onWeightChange={setPlateWeight} />
    </div>
  )
}

export default MeetPlanner
