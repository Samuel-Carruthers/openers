import { useState } from 'react'
import { searchExercises } from './wger.js'
import './ExerciseSearch.css'

function ExerciseSearch({ onAdd, addedIds }) {
  const [term, setTerm] = useState('')
  const [results, setResults] = useState([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function runSearch() {
    if (loading) {
      return
    }
    if (term.trim().length < 2) {
      setError('Type at least 2 letters to search.')
      return
    }
    setLoading(true)
    setError('')
    setMessage('')
    try {
      setResults(await searchExercises(term))
    } catch (err) {
      console.error(err)
      setResults([])
      setError('Could not reach the exercise library. Check your connection and try again.')
    }
    setSearched(true)
    setLoading(false)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault()
      runSearch()
    }
  }

  function handleAdd(result) {
    onAdd(result)
    setMessage('Added ' + result.name + '.')
    setTerm('')
    setResults([])
    setSearched(false)
  }

  return (
    <div>
      <label htmlFor="exercise-search-input">Search accessory exercises</label>
      <div className="search-row">
        <input
          id="exercise-search-input"
          type="search"
          placeholder="Row, curl, lunge…"
          autoComplete="off"
          value={term}
          onChange={(e) => {
            setTerm(e.target.value)
            setMessage('')
          }}
          onKeyDown={handleKeyDown}
        />
        <button type="button" className="btn" onClick={runSearch} disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>

      <p className="search-status muted">{message}</p>

      {error && <p className="error">{error}</p>}
      {searched && !error && results.length === 0 && <p className="muted">No exercises found.</p>}

      {results.length > 0 && (
        <ul className="search-results">
          {results.map((result) => {
            const alreadyAdded = addedIds.includes(result.id)
            return (
              <li key={result.id} className="search-result-item">
                <button
                  type="button"
                  className="search-result"
                  disabled={alreadyAdded}
                  onClick={() => handleAdd(result)}
                >
                  <span>{result.name}</span>
                  {alreadyAdded && <span className="muted search-result-added">Added</span>}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default ExerciseSearch
