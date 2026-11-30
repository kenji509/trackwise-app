import LevelBadge from '../shared/LevelBadge.jsx'
import { formatDateTime, formatShortDate } from '../../progressData.js'
import './StudentScores.css'

// Each student's newest attempt on any quiz (rows from buildClassProgress in
// classData.js): lowest score first, students with no attempts last.
function StudentScores({ students }) {
  return (
    <section className="student-scores" aria-labelledby="student-scores-title">
      <h2 id="student-scores-title" className="student-scores__title">
        Latest scores
      </h2>

      <ol className="student-scores__list">
        {students.map((student) => {
          const latest = student.latest
          return (
            <li key={student.studentId} className="student-scores__item">
              <div className="student-scores__student">
                <span className="student-scores__name">{student.name}</span>
                {student.section && (
                  <span className="student-scores__section">
                    <span className="sr-only">Section </span>
                    {student.section}
                  </span>
                )}
              </div>

              {latest ? (
                <>
                  <div className="student-scores__quiz">
                    <span className="student-scores__quiz-title">{latest.title}</span>
                    {latest.submittedAt && (
                      <time
                        className="student-scores__date"
                        dateTime={latest.submittedAt.toISOString()}
                        title={formatDateTime(latest.submittedAt)}
                      >
                        <span className="sr-only">Submitted </span>
                        {formatShortDate(latest.submittedAt)}
                      </time>
                    )}
                  </div>
                  <span className="student-scores__score">
                    <span aria-hidden="true">
                      <strong>{latest.score}</strong> / {latest.total}
                    </span>
                    <span className="sr-only">
                      {latest.score} out of {latest.total} correct
                    </span>
                  </span>
                  <span className="student-scores__percent">{latest.percent}%</span>
                  <LevelBadge level={latest.level} className="student-scores__level" />
                </>
              ) : (
                <span className="student-scores__none">Not taken yet</span>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default StudentScores
