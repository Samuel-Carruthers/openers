import { useState } from 'react'
import { differenceInCalendarDays, format, parseISO } from 'date-fns'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { LIFTS, e1rmHistory } from './calc.js'

const LINES = LIFTS.map((lift) => ({ ...lift, dash: lift.key === 'deadlift' ? '6 3' : '' }))

// These match .lift-option-active and .lift-swatch in Dashboard.css
const FOCUS_COLOR = '#337ab7'
const MUTED_COLOR = '#b3b3b3'

function yTicks(points) {
  const values = points.flatMap((point) => LINES.map((line) => point[line.key])).filter((value) => value !== null)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const step = max - min > 300 ? 100 : 50
  const low = Math.floor((min - 10) / step) * step
  const high = Math.ceil((max + 10) / step) * step
  const ticks = []
  for (let t = low; t <= high; t += step) {
    ticks.push(t)
  }
  return ticks
}

function buildPoints(sessions) {
  const points = []
  LINES.forEach((line) => {
    e1rmHistory(sessions, line.key).forEach((row) => {
      let point = points.find((existing) => existing.date === row.date)
      if (!point) {
        point = { date: row.date, squat: null, bench: null, deadlift: null }
        points.push(point)
      }
      point[line.key] = Math.round(row.e1rm)
    })
  })
  return points.sort((a, b) => a.date.localeCompare(b.date))
}

function ProgressChart({ sessions }) {
  const [focus, setFocus] = useState('squat')

  const points = buildPoints(sessions)
  const ticks = points.length > 0 ? yTicks(points) : []
  const days = points.length > 0 ? differenceInCalendarDays(parseISO(points[points.length - 1].date), parseISO(points[0].date)) : 0
  const dateFormat = days > 365 ? 'MMM yyyy' : 'MMM d'
  const focusLine = LINES.find((line) => line.key === focus)
  const linesInDrawOrder = LINES.filter((line) => line.key !== focus).concat(focusLine)

  return (
    <section className="card">
      <div className="card-header">
        <h2>Estimated 1RM progress</h2>
      </div>

      <div className="lift-toggle">
        {LINES.map((line) => (
          <button
            key={line.key}
            type="button"
            className={focus === line.key ? 'btn lift-option lift-option-active' : 'btn lift-option'}
            aria-pressed={focus === line.key}
            onClick={() => setFocus(line.key)}
          >
            <span className={line.dash ? 'lift-swatch lift-swatch-dashed' : 'lift-swatch'}></span>
            {line.name}
          </button>
        ))}
      </div>

      {points.length === 0 ? (
        <p className="muted chart-empty">No main lifts logged yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={points} margin={{ top: 8, right: 16, bottom: 0, left: 8 }}>
            <CartesianGrid stroke="#eee" />
            <XAxis
              dataKey="date"
              tickFormatter={(d) => format(parseISO(d), dateFormat)}
              tick={{ fontSize: 12 }}
              minTickGap={16}
              padding={{ left: 12, right: 12 }}
            />
            <YAxis
              domain={[ticks[0], ticks[ticks.length - 1]]}
              ticks={ticks}
              tick={{ fontSize: 12 }}
              width={56}
              label={{ value: 'lb', angle: -90, position: 'insideLeft', fontSize: 12 }}
            />
            <Tooltip
              labelFormatter={(d) => format(parseISO(d), 'EEE, MMM d')}
              formatter={(value) => value + ' lb'}
            />
            {linesInDrawOrder.map((line) => (
              <Line
                key={line.key}
                type="monotone"
                dataKey={line.key}
                name={line.name}
                stroke={line.key === focus ? FOCUS_COLOR : MUTED_COLOR}
                strokeWidth={line.key === focus ? 2.5 : 1.5}
                strokeDasharray={line.dash}
                dot={line.key === focus ? { r: 3, strokeDasharray: '' } : false}
                activeDot={{ r: 4 }}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  )
}

export default ProgressChart
