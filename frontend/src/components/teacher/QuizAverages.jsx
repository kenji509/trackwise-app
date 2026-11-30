import LevelBadge from '../shared/LevelBadge.jsx'
import LevelBar, { LevelScale } from '../shared/LevelBar.jsx'
import { levelMarksText } from '../../progressData.js'
import { plural } from '../../quizData.js'
import './QuizAverages.css'

const TICK_TEXT = levelMarksText()

// Class average per quiz (rows from buildClassProgress in classData.js):
// lowest first, quizzes nobody has taken last.
function QuizAverages({ quizzes }) {
  const firstBar = quizzes.findIndex((quiz) => quiz.percent !== null)

  return (
    <section className="quiz-averages" aria-labelledby="quiz-averages-title">
      <h2 id="quiz-averages-title" className="quiz-averages__title">
        Quiz averages
      </h2>
      <p className="sr-only">Each bar has a mark where {TICK_TEXT}.</p>

      <ul className="quiz-averages__list">
        {quizzes.map((quiz, index) => (
          <li key={quiz.quizId} className="quiz-averages__item">
            <div className="quiz-averages__top">
              <span className="quiz-averages__name">{quiz.name}</span>
              {quiz.percent !== null && (
                <>
                  <span className="quiz-averages__value">{quiz.percent}%</span>
                  <LevelBadge level={quiz.level} />
                </>
              )}
            </div>
            {quiz.percent !== null ? (
              <>
                {index === firstBar && <LevelScale />}
                <LevelBar percent={quiz.percent} accent={quiz.level.accent} />
                <p className="quiz-averages__count">{plural(quiz.students, 'student')}</p>
              </>
            ) : (
              <p className="quiz-averages__count">No attempts yet</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default QuizAverages
