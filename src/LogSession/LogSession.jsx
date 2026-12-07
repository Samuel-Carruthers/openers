import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, addDoc } from 'firebase/firestore'
import { format } from 'date-fns'
import { db } from '../firebase.js'
import { LIFTS } from '../calc.js'
import ExerciseBlock from './ExerciseBlock.jsx'
import ExerciseSearch from './ExerciseSearch.jsx'
import { isBlankSet, isCompleteSet, newSet, parseSet } from './sets.js'
import './LogSession.css'

function LogSession({ user, onUnsavedChange }) {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [bodyweight, setBodyweight] = useState('')
  const [exercises, setExercises] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  const hasUnsavedWork = !saving && (exercises.length > 0 || bodyweight !== '')

  useEffect(() => {
    onUnsavedChange(hasUnsavedWork)
  }, [hasUnsavedWork, onUnsavedChange])

  function addExercise(name, lift, wgerId) {
    const exercise = { key: crypto.randomUUID(), name, lift, wgerId, sets: [newSet()] }
    setExercises(exercises.concat(exercise))
    setError('')
  }

  function removeExercise(exerciseKey) {
    setExercises(exercises.filter((exercise) => exercise.key !== exerciseKey))
  }

  function updateExercise(exerciseKey, makeChange) {
    setExercises(exercises.map((exercise) => (
      exercise.key === exerciseKey ? makeChange(exercise) : exercise
    )))
  }

  function updateSets(exerciseKey, makeChange) {
    updateExercise(exerciseKey, (exercise) => ({ ...exercise, sets: makeChange(exercise.sets) }))
  }

  function changeSet(exerciseKey, setKey, field, value) {
    updateSets(exerciseKey, (sets) => sets.map((set) => (set.key === setKey ? { ...set, [field]: value } : set)))
  }

  function addSet(exerciseKey) {
    updateSets(exerciseKey, (sets) => {
      const last = sets[sets.length - 1] || newSet()
      return sets.concat(newSet(last.weight, last.reps, last.rpe))
    })
  }

  function removeSet(exerciseKey, setKey) {
    updateSets(exerciseKey, (sets) => sets.filter((set) => set.key !== setKey))
  }

  function findError() {
    if (!date) {
      return 'Pick a date for this session.'
    }
    if (bodyweight !== '' && !(bodyweight > 0)) {
      return 'Bodyweight must be a number above 0, or left blank.'
    }
    if (exercises.length === 0) {
      return 'Add at least one exercise before saving.'
    }
    for (const exercise of exercises) {
      const badIndex = exercise.sets.findIndex((set) => !isBlankSet(set) && !isCompleteSet(set))
      if (badIndex !== -1) {
        return `${exercise.name} set ${badIndex + 1} needs a weight above 0 and at least 1 rep.`
      }
      if (exercise.sets.every(isBlankSet)) {
        return `${exercise.name} has no completed sets. Enter weight and reps, or remove the exercise.`
      }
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

    const savedExercises = exercises.map((exercise) => ({
      name: exercise.name,
      lift: exercise.lift,
      wgerId: exercise.wgerId,
      sets: exercise.sets.filter((set) => !isBlankSet(set)).map(parseSet),
    }))

    setSaving(true)
    try {
      await addDoc(collection(db, 'sessions'), {
        userId: user.uid,
        date,
        bodyweight: bodyweight === '' ? null : Number(bodyweight),
        exercises: savedExercises,
        createdAt: Date.now(),
      })
      navigate('/')
    } catch (err) {
      console.error(err)
      setError('Could not save the session. Check your connection and try again.')
      setSaving(false)
    }
  }

  const addedLifts = exercises.map((exercise) => exercise.lift)
  const addedWgerIds = exercises.map((exercise) => exercise.wgerId)

  return (
    <form className="log-session" onSubmit={handleSubmit} noValidate>
      <h1>Log session</h1>

      <div className="card">
        <div className="session-details">
          <div className="field">
            <label htmlFor="session-date">Date</label>
            <input
              id="session-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="session-bodyweight">Bodyweight (lb)</label>
            <input
              id="session-bodyweight"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.1"
              placeholder="Optional"
              value={bodyweight}
              onChange={(e) => setBodyweight(e.target.value)}
            />
          </div>
        </div>

        <p className="quick-add-label">Add a main lift</p>
        <div className="quick-add">
          {LIFTS.map((lift) => (
            <button
              key={lift.key}
              type="button"
              className="btn"
              disabled={addedLifts.includes(lift.key)}
              onClick={() => addExercise(lift.name, lift.key, null)}
            >
              + {lift.name}
            </button>
          ))}
        </div>
      </div>

      {exercises.length === 0 && (
        <p className="muted empty-log">No exercises yet. Add a main lift above or search for an accessory below.</p>
      )}

      {exercises.map((exercise) => (
        <ExerciseBlock
          key={exercise.key}
          exercise={exercise}
          onSetChange={(setKey, field, value) => changeSet(exercise.key, setKey, field, value)}
          onAddSet={() => addSet(exercise.key)}
          onRemoveSet={(setKey) => removeSet(exercise.key, setKey)}
          onRemove={() => removeExercise(exercise.key)}
        />
      ))}

      <div className="card">
        <div className="card-header">
          <h2>Accessories</h2>
        </div>
        <ExerciseSearch
          addedIds={addedWgerIds}
          onAdd={(result) => addExercise(result.name, null, result.id)}
        />
      </div>

      {error && <p className="error">{error}</p>}

      <div className="save-row">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save session'}
        </button>
      </div>
    </form>
  )
}

export default LogSession
