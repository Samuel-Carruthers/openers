const RPE_OPTIONS = ['6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10']

function SetField({ set, setNumber, e1rm, onChange, onRemove }) {
  return (
    <tr>
      <td className="muted set-number">{setNumber}</td>
      <td className="set-weight">
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="2.5"
          aria-label={'Set ' + setNumber + ' weight in lb'}
          value={set.weight}
          onChange={(e) => onChange('weight', e.target.value)}
        />
      </td>
      <td className="set-reps">
        <input
          type="number"
          inputMode="numeric"
          min="1"
          step="1"
          aria-label={'Set ' + setNumber + ' reps'}
          value={set.reps}
          onChange={(e) => onChange('reps', e.target.value)}
        />
      </td>
      <td className="set-rpe">
        <select
          aria-label={'Set ' + setNumber + ' RPE'}
          value={set.rpe}
          onChange={(e) => onChange('rpe', e.target.value)}
        >
          <option value="">None</option>
          {RPE_OPTIONS.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </td>
      <td className="muted set-e1rm">{e1rm}</td>
      <td>
        <button
          type="button"
          className="btn btn-danger btn-remove-set"
          aria-label={'Remove set ' + setNumber}
          onClick={onRemove}
        >
          ×
        </button>
      </td>
    </tr>
  )
}

export default SetField
