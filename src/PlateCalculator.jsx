import { BAR_WEIGHT, PLATES, platesPerSide } from './calc.js'

function PlateCalculator({ weight, onWeightChange }) {
  const total = Number(weight)
  let result = null
  let message = ''

  if (weight === '') {
    message = 'Enter a weight to see the plates.'
  } else if (!(total >= BAR_WEIGHT)) {
    message = 'The weight must be at least ' + BAR_WEIGHT + ' lb, the weight of the bar.'
  } else {
    result = platesPerSide(total)
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>Plate calculator</h2>
      </div>

      <div className="field plate-input">
        <label htmlFor="plate-weight">Weight on the bar (lb)</label>
        <input
          id="plate-weight"
          type="number"
          inputMode="decimal"
          min={BAR_WEIGHT}
          step="5"
          value={weight}
          onChange={(e) => onWeightChange(e.target.value)}
        />
        <p className="field-hint muted">Uses a {BAR_WEIGHT} lb bar and {PLATES.join(', ')} lb plates.</p>
      </div>

      {message && <p className="muted">{message}</p>}

      {result && (
        <div>
          <p className="plate-heading">Each side of the bar:</p>
          {result.plates.length === 0 ? (
            <p className="muted">No plates, just the bar.</p>
          ) : (
            <ul className="plate-list">
              {result.plates.map((plate, index) => (
                <li key={index} className={'plate plate-' + String(plate).replace('.', '-')}>{plate}</li>
              ))}
            </ul>
          )}
          {result.leftover > 0 && (
            <p className="error">
              {total} lb cannot be loaded exactly. These plates make {total - result.leftover} lb.
            </p>
          )}
        </div>
      )}
    </section>
  )
}

export default PlateCalculator
