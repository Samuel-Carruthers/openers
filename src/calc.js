import { format, parseISO, subDays } from 'date-fns'

const LB_TO_KG = 0.45359237

export const LIFTS = [
  { key: 'squat', name: 'Squat' },
  { key: 'bench', name: 'Bench Press' },
  { key: 'deadlift', name: 'Deadlift' },
]

export function lbToKg(lb) {
  return lb * LB_TO_KG
}

export function estimateOneRepMax(weight, reps, rpe) {
  const effort = rpe ?? 10
  if (reps === 1 && effort === 10) {
    return weight
  }
  return weight * (1 + (reps + 10 - effort) / 30)
}

export function bestE1rmByLift(session) {
  const best = { squat: null, bench: null, deadlift: null }
  session.exercises.forEach((exercise) => {
    if (!exercise.lift) {
      return
    }
    exercise.sets.forEach((set) => {
      const e1rm = estimateOneRepMax(set.weight, set.reps, set.rpe)
      best[exercise.lift] = Math.max(best[exercise.lift] ?? 0, e1rm)
    })
  })
  return best
}

export function e1rmHistory(sessions, lift) {
  const history = []
  sessions.forEach((session) => {
    const e1rm = bestE1rmByLift(session)[lift]
    if (e1rm === null) {
      return
    }
    const last = history[history.length - 1]
    if (last && last.date === session.date) {
      last.e1rm = Math.max(last.e1rm, e1rm)
    } else {
      history.push({ date: session.date, e1rm })
    }
  })
  return history
}

const DOTS = {
  male: { a: -0.0000010930, b: 0.0007391293, c: -0.1918759221, d: 24.0900756, e: -307.75076, min: 40, max: 210 },
  female: { a: -0.0000010706, b: 0.0005158568, c: -0.1126655495, d: 13.6175032, e: -57.96288, min: 40, max: 150 },
}

export function dotsScore(totalLb, bodyweightLb, sex) {
  const k = DOTS[sex]
  const bw = Math.min(Math.max(lbToKg(bodyweightLb), k.min), k.max)
  const denominator = k.a * bw ** 4 + k.b * bw ** 3 + k.c * bw ** 2 + k.d * bw + k.e
  return (lbToKg(totalLb) * 500) / denominator
}

export function roundToNearest(weight, step) {
  return Math.round(weight / step) * step
}

export function recentBestE1rm(sessions, lift) {
  const rows = sessions
    .map((session) => ({ date: session.date, e1rm: bestE1rmByLift(session)[lift] }))
    .filter((row) => row.e1rm !== null)

  if (rows.length === 0) {
    return null
  }

  const latestDate = rows[rows.length - 1].date
  const cutoff = format(subDays(parseISO(latestDate), 28), 'yyyy-MM-dd')
  const recent = rows.filter((row) => row.date >= cutoff)
  return {
    e1rm: Math.max(...recent.map((row) => row.e1rm)),
    date: latestDate,
  }
}

const ATTEMPT_PERCENTS = [0.9, 0.95, 1]

export function suggestAttempts(e1rm) {
  return ATTEMPT_PERCENTS.map((percent) => roundToNearest(e1rm * percent, 5))
}

export const BAR_WEIGHT = 45
const PLATES = [45, 35, 25, 10, 5, 2.5]

export function platesPerSide(total) {
  let perSide = (total - BAR_WEIGHT) / 2
  const plates = []
  PLATES.forEach((plate) => {
    while (perSide >= plate) {
      plates.push(plate)
      perSide = perSide - plate
    }
  })
  return { plates, leftover: perSide * 2 }
}
