function StatCard({ label, value, sub, tone, summary }) {
  return (
    <div className={summary ? 'card stat-card stat-card-summary' : 'card stat-card'}>
      <p className="muted stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      <p className={tone ? 'stat-sub stat-' + tone : 'stat-sub muted'}>{sub}</p>
    </div>
  )
}

export default StatCard
