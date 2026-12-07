import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div className="card">
      <h1>Page not found</h1>
      <p>Unable to find the requested page. <Link to="/">Go to dashboard</Link></p>
    </div>
  )
}

export default NotFound
