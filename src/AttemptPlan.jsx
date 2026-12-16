import { differenceInCalendarDays, format, parseISO } from 'date-fns'
import { LIFTS, STALE_DAYS, recentBestE1rm, suggestAttempts } from './calc.js'

function AttemptPlan({ sessions, onPickWeight }) {
  const rows = LIFTS.map((lift) => {
    const recent = recentBestE1rm(sessions, lift.key)
    if (recent === null) {
      return { ...lift, recent: null, attempts: null }
    }
    return { ...lift, recent, attempts: suggestAttempts(recent.e1rm) }
  })

  const hasAllLifts = rows.every((row) => row.attempts !== null)
  const total = hasAllLifts ? rows.reduce((sum, row) => sum + row.attempts[2], 0) : null

  return (
    <section className="card">
      <div className="card-header">
        <h2>Suggested attempts</h2>
      </div>
      <p className="muted attempt-note">
        Based on your best e1RM from the 4 weeks before your latest session for each lift: opener at 90%, second at 95%, and third at 100%, rounded to the nearest 5 lb. Pick a weight to load it in the plate calculator.
      </p>

      <table className="attempt-table">
        <thead>
          <tr>
            <th>Lift</th>
            <th>e1RM</th>
            <th>Opener</th>
            <th>Second</th>
            <th>Third</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td>
                {row.name}
                {row.recent !== null && differenceInCalendarDays(new Date(), parseISO(row.recent.date)) > STALE_DAYS && (
                  <span className="attempt-stale">Last logged {format(parseISO(row.recent.date), 'MMM d')}</span>
                )}
              </td>
              {row.attempts === null ? (
                <td colSpan="4" className="muted">Log a {row.name.toLowerCase()} set to see attempts</td>
              ) : (
                <>
                  <td className="muted">{Math.round(row.recent.e1rm)} lb</td>
                  {row.attempts.map((weight, index) => (
                    <td key={index}>
                      <button type="button" className="btn attempt-weight" onClick={() => onPickWeight(weight)}>
                        {weight} lb
                      </button>
                    </td>
                  ))}
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {total !== null && (
        <p className="attempt-total">Planned total: <strong>{total.toLocaleString()} lb</strong></p>
      )}
    </section>
  )
}

export default AttemptPlan
