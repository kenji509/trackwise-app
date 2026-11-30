// Turns server data into the teacher's Dashboard, Questions and Topics pages.
// Pure (same input, same output): no fetching, no React state.

import { buildQuizViews, plural } from './quizData.js'

const DASHBOARD_TILES = [
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'questions', label: 'Questions' },
  { id: 'topics', label: 'Topics' },
  { id: 'attempts', label: 'Attempts' },
]

// The Dashboard strip (QuizStats items, no corner symbols). Before the data
// arrives (null) it returns the labels only, for the loading placeholders.
export function dashboardTiles(data) {
  if (!data) return DASHBOARD_TILES
  const { quizzes, questions, topics, attempts } = data

  const published = buildQuizViews(quizzes, questions).filter((view) => view.status === 'published').length
  const usedTopics = new Set(questions.map((question) => question.topic?.topicId).filter((id) => id != null))
  const students = new Set(attempts.map((attempt) => attempt.student?.userId).filter((id) => id != null))

  const values = {
    quizzes: { value: quizzes.length, helper: `${published} published, ${plural(quizzes.length - published, 'draft')}` },
    questions: { value: questions.length },
    topics: { value: topics.length, helper: `${usedTopics.size} used in questions` },
    attempts: { value: attempts.length, helper: students.size > 0 ? `by ${plural(students.size, 'student')}` : undefined },
  }
  return DASHBOARD_TILES.map((tile) => ({ ...tile, ...values[tile.id] }))
}
