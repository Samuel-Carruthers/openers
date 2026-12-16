import { differenceInCalendarDays, format, parseISO } from 'date-fns'

function MeetCountdown({ meet, onEdit }) {
  const daysLeft = differenceInCalendarDays(parseISO(meet.date), new Date())

  let countdown = daysLeft + ' days to go'
  if (daysLeft === 1) {
    countdown = '1 day to go'
  } else if (daysLeft === 0) {
    countdown = 'Meet day!'
  } else if (daysLeft < 0) {
    countdown = 'This meet has passed'
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2>{meet.name}</h2>
        <button type="button" className="btn" onClick={onEdit}>Edit meet</button>
      </div>
      <p className="meet-countdown">{countdown}</p>
      <p className="muted meet-details">
        {format(parseISO(meet.date), 'EEEE, MMMM d, yyyy')} · {meet.weightClass}
      </p>
    </section>
  )
}

export default MeetCountdown
