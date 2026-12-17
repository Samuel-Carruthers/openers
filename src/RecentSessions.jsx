import { useState } from 'react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'

const RECENT_COUNT = 5

function RecentSessions({ sessions }) {
  const [showAll, setShowAll] = useState(false)
  const shown = showAll ? sessions : sessions.slice(-RECENT_COUNT)
  const recent = shown.slice().reverse()

  return (
    <section className="card">
      <div className="card-header">
        <h2>Recent sessions</h2>
        {recent.length > 0 && (
          <p className="recent-count muted">
            {sessions.length} logged · last {format(parseISO(recent[0].date), 'MMM d')}
          </p>
        )}
      </div>

      {recent.length === 0 ? (
        <div className="empty-state">
          <p>No sessions yet.</p>
          <Link to="/log" className="btn btn-primary">Log your first session</Link>
        </div>
      ) : (
        <ul className="recent-list">
          {recent.map((session) => (
            <li key={session.id} className="recent-item">
              <Link to={'/sessions/' + session.id} className="recent-date">{format(parseISO(session.date), 'EEE, MMM d')}</Link>
              <span className="recent-exercises">
                {session.exercises.map((exercise) => exercise.name).join(', ')}
              </span>
              <span className="muted">
                {session.bodyweight ? 'BW ' + session.bodyweight + ' lb' : 'BW not logged'}
              </span>
            </li>
          ))}
        </ul>
      )}

      {sessions.length > RECENT_COUNT && (
        <button type="button" className="btn recent-toggle" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Show recent only' : 'Show all ' + sessions.length + ' sessions'}
        </button>
      )}
    </section>
  )
}

export default RecentSessions
