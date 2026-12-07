const FIRST_PAGE = 'https://wger.de/api/v2/exercise-translation/?language=2&limit=500'

let allExercises = null

async function loadAllExercises() {
  const exercises = []
  let url = FIRST_PAGE
  while (url) {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error('wger exercise list failed with status ' + response.status)
    }
    const data = await response.json()
    data.results.forEach((translation) => {
      exercises.push({ id: translation.exercise, name: translation.name })
    })
    url = data.next
  }
  return exercises
}

export async function searchExercises(term) {
  const search = term.trim().toLowerCase()
  if (allExercises === null) {
    allExercises = await loadAllExercises()
  }

  return allExercises
    .filter((exercise) => exercise.name.toLowerCase().includes(search))
    .slice(0, 10)
}
