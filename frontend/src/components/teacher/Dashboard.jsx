import QuizStats from './QuizStats.jsx'
import './Dashboard.css'

// The class at a glance: quizzes, questions, topics and attempts in the stats
// strip (without corner symbols; those stay on the Quizzes page), then links to
// the two working pages. tiles: from dashboardTiles (teachingData.js).
function Dashboard({ loading, loadError, onRetry, tiles }) {
  return (
    <div className="dashboard" aria-busy={loading}>
      {loadError ? (
        <div className="empty empty--error" role="alert">
          <h2 className="empty__title">Couldn’t load the dashboard</h2>
          <p className="empty__text">{loadError}</p>
          <div className="empty__actions">
            <button type="button" className="btn btn-primary" onClick={onRetry}>
              Try again
            </button>
          </div>
        </div>
      ) : (
        <QuizStats items={tiles} loading={loading} />
      )}

      <div className="dashboard__links">
        <a href="#quizzes" className="btn btn-secondary">
          Go to Quizzes
        </a>
        <a href="#class" className="btn btn-secondary">
          Go to Class Progress
        </a>
      </div>
    </div>
  )
}

export default Dashboard
