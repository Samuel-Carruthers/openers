import { useEffect, useState } from 'react'
import { collection, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore'
import { differenceInDays, parseISO } from 'date-fns'
import { db } from '../firebase.js'
import { LIFTS, bestE1rmByLift, dotsScore } from '../calc.js'
import StatCard from './StatCard.jsx'
import ProgressChart from './ProgressChart.jsx'
import RecentSessions from './RecentSessions.jsx'
import './Dashboard.css'

function liftStat(sessions, lift) {
  const rows = sessions
    .map((session) => ({ date: session.date, e1rm: bestE1rmByLift(session)[lift] }))
    .filter((row) => row.e1rm !== null)
    .map((row) => ({ date: row.date, e1rm: Math.round(row.e1rm) }))

  if (rows.length === 0) {
    return { current: null, sub: 'No data yet', tone: null }
  }

  const latest = rows[rows.length - 1]
  const daysBefore = (row) => differenceInDays(parseISO(latest.date), parseISO(row.date))
  const earlier = rows.filter((row) => daysBefore(row) >= 28).pop()

  if (!earlier) {
    return { current: latest.e1rm, sub: 'No earlier data', tone: null }
  }

  const change = latest.e1rm - earlier.e1rm
  const weeks = Math.round(daysBefore(earlier) / 7)
  const sub = (change > 0 ? '+' : '') + change + ' lb in ' + weeks + ' wks'
  if (change > 0) {
    return { current: latest.e1rm, sub, tone: 'up' }
  }
  if (change < 0) {
    return { current: latest.e1rm, sub, tone: 'down' }
  }
  return { current: latest.e1rm, sub, tone: null }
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
        const q = query(collection(db, 'sessions'), where('userId', '==', user.uid))
        const snapshot = await getDocs(q)
        const rows = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        rows.sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
        setSessions(rows)

        const profile = await getDoc(doc(db, 'profiles', user.uid))
        if (profile.exists()) {
          setSex(profile.data().sex)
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
      setProfileError('Could not save your DOTS category.')
    }
  }

  if (loading) {
    return <p className="loading">Loading your dashboard…</p>
  }

  if (error) {
    return <p className="error">{error}</p>
  }

  const stats = LIFTS.map((lift) => ({ ...lift, ...liftStat(sessions, lift.key) }))

  const bodyweight = sessions.filter((s) => s.bodyweight).map((s) => s.bodyweight).pop()
  const hasAllLifts = stats.every((s) => s.current !== null)
  const total = hasAllLifts ? stats.reduce((sum, s) => sum + s.current, 0) : null
  const dots = total && bodyweight ? dotsScore(total, bodyweight, sex) : null

  return (
    <div className="dashboard">
      <div className="dashboard-top">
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
          sub={dots === null ? 'Log all 3 lifts and bodyweight' : total.toLocaleString() + ' lb total at ' + bodyweight + ' lb'}
          summary
        />
      </div>

      <ProgressChart sessions={sessions} />
      <RecentSessions sessions={sessions} />
    </div>
  )
}

export default Dashboard
