import { useState } from 'react'
import { doc, setDoc } from 'firebase/firestore'
import { format } from 'date-fns'
import { db } from './firebase.js'

function MeetForm({ user, meet, onSaved, onCancel }) {
  const [name, setName] = useState(meet ? meet.name : '')
  const [date, setDate] = useState(meet ? meet.date : '')
  const [weightClass, setWeightClass] = useState(meet ? meet.weightClass : '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function findError() {
    if (name.trim() === '') {
      return 'Enter the name of your meet.'
    }
    if (!date) {
      return 'Pick the date of your meet.'
    }
    if (date < format(new Date(), 'yyyy-MM-dd') && !(meet && date === meet.date)) {
      return 'The meet date cannot be in the past.'
    }
    if (weightClass.trim() === '') {
      return 'Enter your weight class, like 183 lb.'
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

    const newMeet = {
      userId: user.uid,
      name: name.trim(),
      date,
      weightClass: weightClass.trim(),
    }
    if (meet && meet.results && date === meet.date) {
      newMeet.results = meet.results
    }

    setSaving(true)
    try {
      await setDoc(doc(db, 'meets', user.uid), newMeet)
      onSaved(newMeet)
    } catch (err) {
      console.error(err)
      setError('Could not save your meet. Check your connection and try again.')
      setSaving(false)
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <div className="card-header">
        <h2>{meet ? 'Edit meet' : 'Add your next meet'}</h2>
      </div>

      <div className="field">
        <label htmlFor="meet-name">Meet name</label>
        <input
          id="meet-name"
          type="text"
          placeholder="Washington State Open"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="meet-date">Date</label>
          <input
            id="meet-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="meet-weight-class">Weight class</label>
          <input
            id="meet-weight-class"
            type="text"
            placeholder="183 lb"
            value={weightClass}
            onChange={(e) => setWeightClass(e.target.value)}
          />
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="button-row">
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save meet'}
        </button>
      </div>
    </form>
  )
}

export default MeetForm
