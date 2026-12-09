import { useState } from 'react'
import FormField from '../shared/FormField.jsx'
import { plural } from '../../quizData.js'
import '../shared/TopicChips.css'
import './AllTopics.css'

// No topics yet: three stacked topic cards in the topic colors.
// Decorative (aria-hidden), same size and style as the other empty states.
function NoTopicsIllustration() {
  return (
    <svg className="empty__art" viewBox="0 0 220 140" aria-hidden="true">
      <circle cx="110" cy="74" r="60" fill="var(--color-primary-soft)" />
      <rect x="66" y="34" width="88" height="22" rx="8" fill="#fff" stroke="var(--color-border)" strokeWidth="2" />
      <rect x="76" y="42" width="7" height="7" rx="2" fill="var(--grape)" />
      <rect x="90" y="42" width="40" height="6" rx="3" fill="var(--color-border)" />
      <rect x="66" y="62" width="88" height="22" rx="8" fill="#fff" stroke="var(--color-border)" strokeWidth="2" />
      <rect x="76" y="70" width="7" height="7" rx="2" fill="var(--cyan)" />
      <rect x="90" y="70" width="32" height="6" rx="3" fill="var(--color-border)" />
      <rect x="66" y="90" width="88" height="22" rx="8" fill="#fff" stroke="var(--color-border-strong)" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="166" cy="36" r="14" fill="var(--color-sunny)" />
      <path d="M166 29v14M159 36h14" stroke="var(--color-on-sunny)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M44 38c1 5 2 6 7 7-5 1-6 2-7 7-1-5-2-6-7-7 5-1 6-2 7-7z" fill="var(--color-sunny)" />
      <circle cx="40" cy="110" r="4" fill="var(--mint-bright)" />
    </svg>
  )
}

// Every topic with how many questions use it, most used first.
// topics: from topicRows (teachingData.js). onCreate(name): saves a new topic
// and returns a promise that rejects with the server's message (like a duplicate name).
function AllTopics({ loading, loadError, onRetry, topics, onCreate }) {
  const isReady = !loading && !loadError
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function addTopic(event) {
    event.preventDefault()
    if (saving) return
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Enter a topic name.')
      document.getElementById('field-topicName').focus()
      return
    }
    setSaving(true)
    setError('')
    try {
      await onCreate(trimmed)
      setName('')
    } catch (reason) {
      setError(reason.message)
      document.getElementById('field-topicName').focus()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="all-topics" aria-busy={loading}>
      {loading && (
        <div className="all-topics__card" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <span key={n} className="skeleton all-topics__skeleton" />
          ))}
        </div>
      )}

      {loadError && (
        <div className="empty empty--error" role="alert">
          <h2 className="empty__title">Couldn’t load topics</h2>
          <p className="empty__text">{loadError}</p>
          <div className="empty__actions">
            <button type="button" className="btn btn-primary" onClick={onRetry}>
              Try again
            </button>
          </div>
        </div>
      )}

      {isReady && (
        <form className="all-topics__add" onSubmit={addTopic} noValidate>
          <FormField
            label="New topic"
            name="topicName"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={error}
            maxLength={100}
            autoComplete="off"
          />
          <button type="submit" className="btn btn-primary all-topics__add-button" disabled={saving}>
            {saving ? 'Adding…' : 'Add topic'}
          </button>
        </form>
      )}

      {isReady && topics.length === 0 && (
        <div className="empty">
          <NoTopicsIllustration />
          <h2 className="empty__title">No topics yet</h2>
          <div className="empty__actions">
            <a href="#quizzes" className="btn btn-primary">
              Go to Quizzes
            </a>
          </div>
        </div>
      )}

      {isReady && topics.length > 0 && (
        <div className="all-topics__card">
          <ul className="all-topics__list">
            {topics.map((topic) => (
              <li key={topic.topicId} className="all-topics__item">
                <span className={`topic-chip accent-${topic.accent} all-topics__name`}>{topic.name}</span>
                <span className={`all-topics__count${topic.count === 0 ? ' all-topics__count--none' : ''}`}>
                  {topic.count > 0 ? plural(topic.count, 'question') : 'No questions yet'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default AllTopics
