import { useEffect, useState } from 'react'

const REST_MINUTES = [2, 3, 5]

function formatTime(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}

function RestTimer() {
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (secondsLeft === 0) {
      return
    }
    const timeoutId = setTimeout(() => {
      setSecondsLeft(secondsLeft - 1)
    }, 1000)
    return () => clearTimeout(timeoutId)
  }, [secondsLeft])

  function handleStart(minutes) {
    setSecondsLeft(minutes * 60)
    setStarted(true)
  }

  function handleStop() {
    setSecondsLeft(0)
    setStarted(false)
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>Rest timer</h2>
        {secondsLeft > 0 && (
          <button type="button" className="btn" onClick={handleStop}>Stop</button>
        )}
      </div>
      <p className="stat-value">{formatTime(secondsLeft)}</p>
      {started && secondsLeft === 0 && <p className="muted">Rest is over. Time for your next set.</p>}
      <div className="quick-add">
        {REST_MINUTES.map((minutes) => (
          <button key={minutes} type="button" className="btn" onClick={() => handleStart(minutes)}>
            {minutes} min
          </button>
        ))}
      </div>
    </section>
  )
}

export default RestTimer
