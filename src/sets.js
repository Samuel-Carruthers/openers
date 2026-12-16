export function newSet(weight = '', reps = '', rpe = '') {
  return { key: crypto.randomUUID(), weight, reps, rpe }
}

export function isBlankSet(set) {
  return set.weight === '' && set.reps === '' && set.rpe === ''
}

export function isCompleteSet(set) {
  return set.weight > 0 && Number.isInteger(Number(set.reps)) && set.reps >= 1
}

export function parseSet(set) {
  return {
    weight: Number(set.weight),
    reps: Number(set.reps),
    rpe: set.rpe === '' ? null : Number(set.rpe),
  }
}
