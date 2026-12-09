const RPE_OPTIONS = ['6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10']

function SetField({ set, setNumber, e1rm, onChange, onRemove }) {
  return (
    <tr>
      <td className="set-number">{setNumber}</td>
      <td className="set-weight">
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="2.5"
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
          value={set.reps}
          onChange={(e) => onChange('reps', e.target.value)}
        />
      </td>
      <td className="set-rpe">
        <select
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
          onClick={onRemove}
        >
          ×
        </button>
      </td>
    </tr>
  )
}

export default SetField
