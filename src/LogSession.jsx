import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { addDoc, collection, doc, updateDoc } from 'firebase/firestore'
import { format } from 'date-fns'
import { db, getOwnSession } from './firebase.js'
import { LIFTS } from './calc.js'
import ExerciseCard from './ExerciseCard.jsx'
import ExerciseSearch from './ExerciseSearch.jsx'
import { isBlankSet, isCompleteSet, newSet, parseSet } from './sets.js'
import './LogSession.css'

function LogSession({ user, onUnsavedChange }) {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [bodyweight, setBodyweight] = useState('')
  const [exercises, setExercises] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [original, setOriginal] = useState('')
  const navigate = useNavigate()
  const { sessionId } = useParams()
  const editing = sessionId !== undefined
  const [loading, setLoading] = useState(editing)

  let hasUnsavedWork = exercises.length > 0 || bodyweight !== ''
  if (editing) {
    hasUnsavedWork = original !== '' && JSON.stringify({ date, bodyweight, exercises }) !== original
  }
  if (saving) {
    hasUnsavedWork = false
  }

  useEffect(() => {
    if (!editing) {
      return
    }
    async function loadSession() {
      try {
        const session = await getOwnSession(sessionId, user.uid)
        if (session === null) {
          setError('Could not find this session.')
        } else {
          const loadedBodyweight = session.bodyweight === null ? '' : String(session.bodyweight)
          const loadedExercises = session.exercises.map((exercise) => ({
            key: crypto.randomUUID(),
            name: exercise.name,
            lift: exercise.lift,
            wgerId: exercise.wgerId,
            sets: exercise.sets.map((set) => (
              newSet(String(set.weight), String(set.reps), set.rpe === null ? '' : String(set.rpe))
            )),
          }))
          setDate(session.date)
          setBodyweight(loadedBodyweight)
          setExercises(loadedExercises)
          setOriginal(JSON.stringify({ date: session.date, bodyweight: loadedBodyweight, exercises: loadedExercises }))
        }
      } catch (err) {
        console.error(err)
        setError('Could not load this session. Please refresh to try again.')
      }
      setLoading(false)
    }
    loadSession()
  }, [editing, sessionId, user])

  useEffect(() => {
    onUnsavedChange(hasUnsavedWork)

    function handleBeforeUnload(e) {
      e.preventDefault()
    }
    if (hasUnsavedWork) {
      window.addEventListener('beforeunload', handleBeforeUnload)
    }

    return () => {
      onUnsavedChange(false)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [hasUnsavedWork, onUnsavedChange])

  function handleCancel() {
    if (hasUnsavedWork && !window.confirm('Discard your changes to this session?')) {
      return
    }
    navigate('/sessions/' + sessionId, { replace: true })
  }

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
        return exercise.name + ' set ' + (badIndex + 1) + ' needs a weight above 0 and a whole number of reps.'
      }
      if (exercise.sets.every(isBlankSet)) {
        return exercise.name + ' has no completed sets. Enter weight and reps, or remove the exercise.'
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

    const sessionData = {
      date,
      bodyweight: bodyweight === '' ? null : Number(bodyweight),
      exercises: savedExercises,
    }

    setSaving(true)
    try {
      if (editing) {
        await updateDoc(doc(db, 'sessions', sessionId), sessionData)
        navigate('/sessions/' + sessionId, { replace: true })
      } else {
        await addDoc(collection(db, 'sessions'), {
          ...sessionData,
          userId: user.uid,
          createdAt: Date.now(),
        })
        navigate('/', { replace: true })
      }
    } catch (err) {
      console.error(err)
      setError('Could not save the session. Check your connection and try again.')
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="loading">Loading your session…</p>
  }

  if (editing && original === '') {
    return (
      <div className="card">
        <p className="error">{error}</p>
        <Link to="/">Go to dashboard</Link>
      </div>
    )
  }

  let saveLabel = 'Save session'
  if (saving) {
    saveLabel = 'Saving…'
  } else if (editing) {
    saveLabel = 'Save changes'
  }

  const addedLifts = exercises.map((exercise) => exercise.lift)
  const addedWgerIds = exercises.map((exercise) => exercise.wgerId)

  return (
    <form className="narrow-page" onSubmit={handleSubmit} noValidate>
      <h1>{editing ? 'Edit session' : 'Log session'}</h1>

      <div className="card">
        <div className="field-row">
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
        <ExerciseCard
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

      <div className="button-row save-row">
        {editing && (
          <button type="button" className="btn" onClick={handleCancel} disabled={saving}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saveLabel}
        </button>
      </div>
    </form>
  )
}

export default LogSession
