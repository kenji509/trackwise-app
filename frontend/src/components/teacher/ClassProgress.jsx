import QuizAverages from './QuizAverages.jsx'
import StudentScores from './StudentScores.jsx'
import TopicAccuracy from '../shared/TopicAccuracy.jsx'
import './ClassProgress.css'

// Decorative drawings for the empty states (hidden from screen readers).
// Same size and style as the Quizzes empty states; see MASTER.md "Empty states".

// No quizzes yet: a chart card with dashed, empty bars and a yellow plus
function NoQuizzesIllustration() {
  return (
    <svg className="empty__art" viewBox="0 0 220 140" aria-hidden="true">
      <circle cx="110" cy="74" r="60" fill="var(--color-primary-soft)" />
      <rect x="62" y="30" width="96" height="84" rx="12" fill="#fff" stroke="var(--color-border)" strokeWidth="2" />
      <rect x="76" y="42" width="36" height="8" rx="4" fill="var(--color-primary)" />
      <g fill="none" stroke="var(--color-border-strong)" strokeWidth="2" strokeDasharray="4 3">
        <rect x="80" y="74" width="14" height="24" rx="3" />
        <rect x="103" y="62" width="14" height="36" rx="3" />
        <rect x="126" y="80" width="14" height="18" rx="3" />
      </g>
      <path d="M74 98h72" stroke="var(--color-border)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="166" cy="36" r="14" fill="var(--color-sunny)" />
      <path d="M166 29v14M159 36h14" stroke="var(--color-on-sunny)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M44 38c1 5 2 6 7 7-5 1-6 2-7 7-1-5-2-6-7-7 5-1 6-2 7-7z" fill="var(--color-sunny)" />
      <circle cx="40" cy="110" r="4" fill="var(--mint-bright)" />
    </svg>
  )
}

const AVATARS = [
  { cx: 80, fill: 'var(--color-sunny)' },
  { cx: 110, fill: 'var(--grape-bright)' },
  { cx: 140, fill: 'var(--mint-bright)' },
]

// No attempts yet: three students in front of a chart with flat bars
function NoAttemptsIllustration() {
  return (
    <svg className="empty__art" viewBox="0 0 220 140" aria-hidden="true">
      <circle cx="110" cy="72" r="60" fill="var(--color-primary-soft)" />
      <rect x="62" y="22" width="96" height="70" rx="12" fill="#fff" stroke="var(--color-border)" strokeWidth="2" />
      <rect x="76" y="34" width="34" height="8" rx="4" fill="var(--color-primary)" />
      <path d="M74 78h72" stroke="var(--color-border)" strokeWidth="2" strokeLinecap="round" />
      <rect x="80" y="72" width="14" height="6" rx="2" fill="var(--color-border)" />
      <rect x="103" y="72" width="14" height="6" rx="2" fill="var(--color-border)" />
      <rect x="126" y="72" width="14" height="6" rx="2" fill="var(--color-border)" />
      {AVATARS.map((avatar) => (
        <g key={avatar.cx}>
          <circle cx={avatar.cx} cy="108" r="15" fill={avatar.fill} stroke="#fff" strokeWidth="3" />
          <circle cx={avatar.cx} cy="104" r="5" fill="#fff" />
          <path d={`M${avatar.cx - 8} 117a8 7 0 0 1 16 0z`} fill="#fff" />
        </g>
      ))}
      <path d="M44 38c1 5 2 6 7 7-5 1-6 2-7 7-1-5-2-6-7-7 5-1 6-2 7-7z" fill="var(--color-sunny)" />
      <circle cx="182" cy="34" r="4" fill="#60a5fa" />
    </svg>
  )
}

// One of: loading, load error, no quizzes, no attempts, or the filters and
// then either the three cards or "No attempts from these students yet".
// progress: from buildClassProgress (classData.js), null until loaded.
// filters: the ClassFilters row, shown once the class has attempts.
function ClassProgress({ loading, loadError, onRetry, progress, filters, onClearFilters }) {
  const isReady = !loading && !loadError && progress !== null
  const hasAttempts = isReady && progress.attemptCount > 0

  return (
    <div className="class-progress" aria-busy={loading}>
      {loading && (
        <div className="class-progress__grid" aria-hidden="true">
          {['quizzes', 'topics', 'students'].map((name) => (
            <div key={name} className={`skeleton-card class-progress__skeleton class-progress__${name}`}>
              <span className="skeleton skeleton--title" />
              <span className="skeleton skeleton--short" />
              <span className="skeleton skeleton--chips" />
            </div>
          ))}
        </div>
      )}

      {loadError && (
        <div className="empty empty--error" role="alert">
          <h2 className="empty__title">Couldn’t load class progress</h2>
          <p className="empty__text">{loadError}</p>
          <div className="empty__actions">
            <button type="button" className="btn btn-primary" onClick={onRetry}>
              Try again
            </button>
          </div>
        </div>
      )}

      {isReady && progress.quizCount === 0 && (
        <div className="empty">
          <NoQuizzesIllustration />
          <h2 className="empty__title">No quizzes yet</h2>
          <div className="empty__actions">
            <a href="#quizzes" className="btn btn-primary">
              Go to Quizzes
            </a>
          </div>
        </div>
      )}

      {isReady && progress.quizCount > 0 && progress.attemptCount === 0 && (
        <div className="empty">
          <NoAttemptsIllustration />
          <h2 className="empty__title">No students have taken a quiz yet</h2>
          <div className="empty__actions">
            <a href="#quizzes" className="btn btn-primary">
              Go to Quizzes
            </a>
          </div>
        </div>
      )}

      {hasAttempts && filters}

      {hasAttempts && progress.shownAttemptCount === 0 && (
        <div className="empty">
          <NoAttemptsIllustration />
          <h2 className="empty__title">
            No attempts from {progress.shownStudentCount === 1 ? 'this student' : 'these students'} yet
          </h2>
          <div className="empty__actions">
            <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
              Clear filters
            </button>
          </div>
        </div>
      )}

      {hasAttempts && progress.shownAttemptCount > 0 && (
        <div className="class-progress__grid">
          <QuizAverages quizzes={progress.quizzes} />
          <TopicAccuracy topics={progress.topics} />
          <div className="class-progress__students">
            <StudentScores students={progress.students} />
          </div>
        </div>
      )}
    </div>
  )
}

export default ClassProgress
