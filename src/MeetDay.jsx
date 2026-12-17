import { useState } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import { differenceInCalendarDays, parseISO } from 'date-fns'
import { db } from './firebase.js'
import { LIFTS, nextAttempt, recentBestE1rm, suggestAttempts } from './calc.js'

const FEELS = ['easy', 'good', 'hard']
const MAX_ATTEMPTS = 3

function plannedOpener(sessions, lift) {
  const recent = recentBestE1rm(sessions, lift)
  if (recent === null) {
    return ''
  }
  return suggestAttempts(recent.e1rm)[0]
}

function bestMade(attempts) {
  const made = attempts.filter((attempt) => attempt.made)
  if (made.length === 0) {
    return null
  }
  return Math.max(...made.map((attempt) => attempt.weight))
}

function MeetDay({ user, meet, sessions, onSaved }) {
  const [weights, setWeights] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  if (differenceInCalendarDays(parseISO(meet.date), new Date()) !== 0) {
    return null
  }

  const results = meet.results || {}
  const rows = LIFTS.map((lift) => {
    const attempts = results[lift.key] || []
    let weight = weights[lift.key]
    if (weight === undefined) {
      weight = nextAttempt(plannedOpener(sessions, lift.key), attempts)
    }
    return { ...lift, attempts, weight, best: bestMade(attempts) }
  })
  const hasAllLifts = rows.every((row) => row.best !== null)
  const total = hasAllLifts ? rows.reduce((sum, row) => sum + row.best, 0) : null

  async function handleAttempt(row, made, feel) {
    if (Number(row.weight) <= 0) {
      setError('Enter a weight above 0 for your ' + row.name.toLowerCase() + ' attempt.')
      return
    }
    const attempt = { weight: Number(row.weight), made, feel }
    const newResults = { ...results, [row.key]: row.attempts.concat(attempt) }

    setSaving(true)
    setError('')
    try {
      await updateDoc(doc(db, 'meets', user.uid), { results: newResults })
      onSaved(newResults)
      setWeights({ ...weights, [row.key]: undefined })
    } catch (err) {
      console.error(err)
      setError('Could not save your attempt. Check your connection and try again.')
    }
    setSaving(false)
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>Meet day</h2>
      </div>

      {rows.map((row) => (
        <div key={row.key} className="meet-day-lift">
          <p className="small-heading">{row.name}</p>
          {row.attempts.map((attempt, index) => (
            <p key={index} className="meet-day-attempt">
              Attempt {index + 1}: {attempt.weight} lb, {attempt.made ? 'made (' + attempt.feel + ')' : 'missed'}
            </p>
          ))}
          {row.attempts.length < MAX_ATTEMPTS && (
            <div>
              <div className="field">
                <label htmlFor={'meet-day-' + row.key}>Attempt {row.attempts.length + 1} (lb)</label>
                <input
                  id={'meet-day-' + row.key}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="5"
                  disabled={saving}
                  value={row.weight}
                  onChange={(e) => setWeights({ ...weights, [row.key]: e.target.value })}
                />
              </div>
              <div className="meet-day-buttons">
                {FEELS.map((feel) => (
                  <button key={feel} type="button" className="btn" disabled={saving} onClick={() => handleAttempt(row, true, feel)}>
                    Made ({feel})
                  </button>
                ))}
                <button type="button" className="btn btn-danger" disabled={saving} onClick={() => handleAttempt(row, false, null)}>
                  Missed
                </button>
              </div>
            </div>
          )}
        </div>
      ))}

      {error && <p className="error">{error}</p>}

      {total === null ? (
        <p className="muted">Make an attempt on all three lifts to get a total.</p>
      ) : (
        <p className="attempt-total">Meet total: <strong>{total.toLocaleString()} lb</strong></p>
      )}
    </section>
  )
}

export default MeetDay
