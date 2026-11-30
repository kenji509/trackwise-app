import { useState } from 'react'
import './QuestionList.css'

// On phones (QuestionList.css, 767px and below) the question rows fold away
// behind a "Show all" toggle, so the editor comes up sooner; picking or adding
// a question folds them again. Wider screens always show the rows.
function QuestionList({ items, current, loading, emptyText = 'No questions yet.', status, busy, onSelect, onAdd }) {
  const [expanded, setExpanded] = useState(false)
  const hasItems = !loading && items.length > 0

  function select(index) {
    setExpanded(false)
    onSelect(index)
  }

  function add() {
    setExpanded(false)
    onAdd()
  }

  return (
    <section className="question-list" data-expanded={expanded} aria-labelledby="question-list-title">
      <div className="question-list__head">
        <h2 id="question-list-title" className="question-list__title">
          Questions
        </h2>
        {!loading && <span className="question-list__count">{items.length}</span>}
        {hasItems && (
          <button
            type="button"
            className="btn btn-ghost question-list__toggle"
            aria-expanded={expanded}
            aria-controls="question-list-items"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Hide' : 'Show all'}
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        )}
      </div>

      {loading && <p className="question-list__empty">Loading questions…</p>}
      {!loading && items.length === 0 && <p className="question-list__empty">{emptyText}</p>}

      {hasItems && (
        <ol id="question-list-items" className="question-list__items">
          {items.map((item, index) => (
            <li key={item.key}>
              <button
                type="button"
                className="question-list__item"
                aria-current={index === current ? 'true' : undefined}
                onClick={() => select(index)}
              >
                <span className="question-list__number" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="question-list__body">
                  <span className="sr-only">Question {index + 1}: </span>
                  <span className={item.text ? 'question-list__text' : 'question-list__text is-empty'}>
                    {item.text || 'New question'}
                  </span>
                  <span className="question-list__meta">
                    {item.topic ? (
                      <span className={`topic-chip accent-${item.topic.accent}`}>{item.topic.name}</span>
                    ) : (
                      <span className="question-list__no-topic">No topic</span>
                    )}
                    {item.invalid && (
                      <span className="question-list__flag question-list__flag--invalid">
                        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" />
                          <path d="M12 8v4M12 16h.01" />
                        </svg>
                        Needs fixing
                      </span>
                    )}
                    {!item.invalid && item.unsaved && <span className="question-list__flag">Unsaved</span>}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}

      <p className="question-list__status" role="status">
        {status}
      </p>

      <button
        id="question-list-add"
        type="button"
        className="btn btn-secondary question-list__add"
        onClick={add}
        disabled={loading || busy}
      >
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Add question
      </button>
    </section>
  )
}

export default QuestionList
