import { useEffect, useState } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { differenceInCalendarDays, parseISO } from 'date-fns'
import { db, loadSessions } from './firebase.js'
import { LIFTS, RECENT_DAYS, dotsScore, dotsTopPercent, e1rmHistory } from './calc.js'
import StatCard from './StatCard.jsx'
import ProgressChart from './ProgressChart.jsx'
import RecentSessions from './RecentSessions.jsx'
import './Dashboard.css'

function liftStat(sessions, lift) {
  const rows = e1rmHistory(sessions, lift).map((row) => ({ date: row.date, e1rm: Math.round(row.e1rm) }))

  if (rows.length === 0) {
    return { current: null, sub: 'No data yet', tone: null }
  }

  const latest = rows[rows.length - 1]
  const daysBefore = (row) => differenceInCalendarDays(parseISO(latest.date), parseISO(row.date))
  const earlier = rows.filter((row) => daysBefore(row) >= RECENT_DAYS).pop()

  if (!earlier) {
    return { current: latest.e1rm, sub: 'No earlier data', tone: null }
  }

  const change = latest.e1rm - earlier.e1rm
  const weeks = Math.round(daysBefore(earlier) / 7)
  const sub = (change > 0 ? '+' : '') + change + ' lb in ' + weeks + ' wks'
  let tone = null
  if (change > 0) {
    tone = 'up'
  } else if (change < 0) {
    tone = 'down'
  }
  return { current: latest.e1rm, sub, tone }
}

function Dashboard({ user }) {
  const [sessions, setSessions] = useState([])
  const [sex, setSex] = useState('male')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [profileError, setProfileError] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        setSessions(await loadSessions(user.uid))

        const profile = await getDoc(doc(db, 'profiles', user.uid))
        if (profile.exists() && profile.data().sex === 'female') {
          setSex('female')
        }
      } catch (err) {
        console.error(err)
        setError('Could not load your training data. Please refresh to try again.')
      }
      setLoading(false)
    }
    loadData()
  }, [user])

  async function handleSexChange(e) {
    const newSex = e.target.value
    setSex(newSex)
    setProfileError('')
    try {
      await setDoc(doc(db, 'profiles', user.uid), { userId: user.uid, sex: newSex })
    } catch (err) {
      console.error(err)
      setProfileError('Could not save your DOTS category. Check your connection and try again.')
    }
  }

  if (loading) {
    return <p className="loading">Loading your dashboard…</p>
  }

  if (error) {
    return (
      <div className="card">
        <p className="error">{error}</p>
      </div>
    )
  }

  const stats = LIFTS.map((lift) => ({ ...lift, ...liftStat(sessions, lift.key) }))

  const bodyweight = sessions.filter((session) => session.bodyweight).map((session) => session.bodyweight).pop()
  const hasAllLifts = stats.every((stat) => stat.current !== null)
  const total = hasAllLifts ? stats.reduce((sum, stat) => sum + stat.current, 0) : null
  const dots = total && bodyweight ? dotsScore(total, bodyweight, sex) : null

  let dotsSub = 'Log all 3 lifts and bodyweight'
  if (dots !== null) {
    const group = sex === 'male' ? 'men' : 'women'
    dotsSub = total.toLocaleString() + ' lb total · top ' + dotsTopPercent(dots, sex) + '% of raw ' + group
  }

  return (
    <div>
      <div className="page-top">
        <h1>Dashboard</h1>
        <div className="dots-category">
          <label htmlFor="dots-sex">DOTS category</label>
          <select id="dots-sex" value={sex} onChange={handleSexChange}>
            <option value="male">Men</option>
            <option value="female">Women</option>
          </select>
        </div>
      </div>
      {profileError && <p className="error">{profileError}</p>}

      <div className="stat-grid">
        {stats.map((stat) => (
          <StatCard
            key={stat.key}
            label={stat.name}
            value={stat.current === null ? '--' : stat.current + ' lb'}
            sub={stat.sub}
            tone={stat.tone}
          />
        ))}
        <StatCard
          label="DOTS score"
          value={dots === null ? '--' : dots.toFixed(1)}
          sub={dotsSub}
          summary
        />
      </div>

      <ProgressChart sessions={sessions} />
      <RecentSessions sessions={sessions} />
    </div>
  )
}

export default Dashboard
