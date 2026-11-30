import LevelBadge from '../shared/LevelBadge.jsx'
import LevelBar, { LevelScale } from '../shared/LevelBar.jsx'
import { levelFor, levelMarksText } from '../../progressData.js'
import './TopicBreakdown.css'

const TICK_TEXT = levelMarksText()

// Score by topic on the Results screen, laid out like Accuracy per topic on My
// Progress: the topic (square in its topic color), its percent and the level
// badge (icon and word), then the bar in the level color and the answer count.
function TopicBreakdown({ topics }) {
  if (topics.length === 0) {
    return <p className="topic-breakdown__empty">These questions have no topics yet.</p>
  }

  return (
    <>
      <p className="sr-only">Each bar has a mark where {TICK_TEXT}.</p>
      <ul className="topic-breakdown">
        {topics.map((topic, index) => {
          const level = levelFor(topic.percent)
          return (
            <li key={topic.topicId} className="topic-breakdown__item">
              <div className="topic-breakdown__top">
                <span className={`topic-breakdown__name accent-${topic.accent}`}>{topic.name}</span>
                <span className="topic-breakdown__value">{topic.percent}%</span>
                <LevelBadge level={level} />
              </div>
              {index === 0 && <LevelScale />}
              <LevelBar percent={topic.percent} accent={level.accent} />
              <p className="topic-breakdown__count">
                <strong>{topic.correct}</strong> of {topic.total} correct
              </p>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default TopicBreakdown
