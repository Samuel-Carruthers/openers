import { useState } from 'react'
import { deleteDoc, doc } from 'firebase/firestore'
import { differenceInCalendarDays, format, parseISO } from 'date-fns'
import { db } from './firebase.js'

function MeetCountdown({ user, meet, onEdit, onDeleted }) {
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const daysLeft = differenceInCalendarDays(parseISO(meet.date), new Date())

  let countdown = daysLeft + ' days to go'
  if (daysLeft === 1) {
    countdown = '1 day to go'
  } else if (daysLeft === 0) {
    countdown = 'Meet day!'
  } else if (daysLeft < 0) {
    countdown = 'This meet has passed'
  }

  async function handleDelete() {
    if (!window.confirm('Delete this meet? This cannot be undone.')) {
      return
    }
    setDeleting(true)
    try {
      await deleteDoc(doc(db, 'meets', user.uid))
      onDeleted()
    } catch (err) {
      console.error(err)
      setError('Could not delete the meet. Check your connection and try again.')
      setDeleting(false)
    }
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>{meet.name}</h2>
        <div className="button-row">
          <button type="button" className="btn" onClick={onEdit} disabled={deleting}>Edit meet</button>
          <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
      <p className="stat-value">{countdown}</p>
      <p className="muted meet-details">
        {format(parseISO(meet.date), 'EEEE, MMMM d, yyyy')} · {meet.weightClass}
      </p>
      {error && <p className="error">{error}</p>}
    </section>
  )
}

export default MeetCountdown
