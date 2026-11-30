import SelectField from './SelectField.jsx'
import { plural } from '../../quizData.js'
import '../shared/TopicChips.css'
import './AllQuestions.css'

// No questions yet: a question card with a big question mark and a yellow plus.
// Decorative (aria-hidden), same size and style as the other empty states.
function NoQuestionsIllustration() {
  return (
    <svg className="empty__art" viewBox="0 0 220 140" aria-hidden="true">
      <circle cx="110" cy="74" r="60" fill="var(--color-primary-soft)" />
      <rect x="62" y="30" width="96" height="84" rx="12" fill="#fff" stroke="var(--color-border)" strokeWidth="2" />
      <circle cx="110" cy="64" r="20" fill="var(--grape-soft)" />
      <path d="M103 58a7 7 0 1 1 10 6.3c-1.8.8-3 2.3-3 4.2v1.5" fill="none" stroke="var(--grape)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="110" cy="77" r="2.6" fill="var(--grape)" />
      <rect x="80" y="94" width="60" height="6" rx="3" fill="var(--color-border)" />
      <circle cx="166" cy="36" r="14" fill="var(--color-sunny)" />
      <path d="M166 29v14M159 36h14" stroke="var(--color-on-sunny)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M44 38c1 5 2 6 7 7-5 1-6 2-7 7-1-5-2-6-7-7 5-1 6-2 7-7z" fill="var(--color-sunny)" />
      <circle cx="40" cy="110" r="4" fill="var(--mint-bright)" />
    </svg>
  )
}

// Every question with its quiz and topic, one card per quiz, and a Topic
// filter. groups: from questionGroups and topicOptions from questionTopicOptions
// (teachingData.js); totalCount: all questions, before the filter.
function AllQuestions({ loading, loadError, onRetry, groups, totalCount, topicId, topicOptions, onTopicChange }) {
  const isReady = !loading && !loadError
  const shownCount = groups.reduce((sum, group) => sum + group.questions.length, 0)
  const countText =
    shownCount === totalCount
      ? plural(totalCount, 'question')
      : `Showing ${shownCount} of ${plural(totalCount, 'question')}`

  return (
    <div className="all-questions" aria-busy={loading}>
      {loading && (
        <div className="all-questions__card" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <span key={n} className="skeleton all-questions__skeleton" />
          ))}
        </div>
      )}

      {loadError && (
        <div className="empty empty--error" role="alert">
          <h2 className="empty__title">Couldn’t load questions</h2>
          <p className="empty__text">{loadError}</p>
          <div className="empty__actions">
            <button type="button" className="btn btn-primary" onClick={onRetry}>
              Try again
            </button>
          </div>
        </div>
      )}

      {isReady && totalCount === 0 && (
        <div className="empty">
          <NoQuestionsIllustration />
          <h2 className="empty__title">No questions yet</h2>
          <div className="empty__actions">
            <a href="#quizzes" className="btn btn-primary">
              Go to Quizzes
            </a>
          </div>
        </div>
      )}

      {isReady && totalCount > 0 && (
        <>
          <div className="all-questions__toolbar">
            <SelectField label="Topic" value={topicId} onChange={onTopicChange} options={topicOptions} allLabel="All" />
            <p className="all-questions__count" role="status">
              {countText}
            </p>
          </div>

          {shownCount === 0 && (
            <div className="empty">
              <h2 className="empty__title">No questions on this topic</h2>
              <div className="empty__actions">
                <button type="button" className="btn btn-secondary" onClick={() => onTopicChange('')}>
                  Show all topics
                </button>
              </div>
            </div>
          )}

          {groups.map((group) => (
            <section
              key={group.quizId}
              className="all-questions__card"
              aria-labelledby={`questions-quiz-${group.quizId}`}
            >
              <div className="all-questions__head">
                <h2 id={`questions-quiz-${group.quizId}`} className="all-questions__quiz">
                  {group.title}
                </h2>
                <span className="all-questions__quiz-count">{plural(group.count, 'question')}</span>
              </div>
              <ol className="all-questions__list">
                {group.questions.map((question) => (
                  <li key={question.questionId} className="all-questions__item">
                    <span className="all-questions__number">
                      <span className="sr-only">Question </span>
                      {question.number}
                    </span>
                    <p className="all-questions__text">{question.text}</p>
                    {question.topic && (
                      <span className={`topic-chip accent-${question.topic.accent} all-questions__topic`}>
                        <span className="sr-only">Topic: </span>
                        {question.topic.name}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </>
      )}
    </div>
  )
}

export default AllQuestions
