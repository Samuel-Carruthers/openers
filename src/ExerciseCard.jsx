import SetField from './SetField.jsx'
import { estimateOneRepMax } from './calc.js'
import { isBlankSet, isCompleteSet, parseSet } from './sets.js'

function setE1rm(set) {
  if (!isCompleteSet(set)) {
    return null
  }
  const { weight, reps, rpe } = parseSet(set)
  return Math.round(estimateOneRepMax(weight, reps, rpe))
}

function ExerciseCard({ exercise, onSetChange, onAddSet, onRemoveSet, onRemove }) {
  const e1rms = exercise.sets.map((set) => (exercise.lift ? setE1rm(set) : null))
  const completed = e1rms.filter((e1rm) => e1rm !== null)

  function handleRemove() {
    if (exercise.sets.every(isBlankSet) || window.confirm('Remove ' + exercise.name + ' and its sets?')) {
      onRemove()
    }
  }

  return (
    <section className="card exercise-card">
      <div className="card-header">
        <h2>{exercise.name}</h2>
        <button type="button" className="btn btn-danger" onClick={handleRemove}>
          Remove exercise
        </button>
      </div>

      <table className="sets-table">
        <thead>
          <tr>
            <th>Set</th>
            <th>Weight (lb)</th>
            <th>Reps</th>
            <th>RPE</th>
            <th className="e1rm-heading">e1RM</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {exercise.sets.map((set, index) => (
            <SetField
              key={set.key}
              set={set}
              setNumber={index + 1}
              e1rm={e1rms[index]}
              onChange={(field, value) => onSetChange(set.key, field, value)}
              onRemove={() => onRemoveSet(set.key)}
            />
          ))}
        </tbody>
      </table>

      {exercise.sets.length === 0 && <p className="muted">No sets yet.</p>}

      <div className="exercise-footer">
        <button type="button" className="btn" onClick={onAddSet}>+ Add set</button>
        {exercise.lift && completed.length > 0 && (
          <p className="best-e1rm">Best e1RM: <strong>{Math.max(...completed)} lb</strong></p>
        )}
      </div>
    </section>
  )
}

export default ExerciseCard
