// Turns server data into the teacher's Dashboard, Questions and Topics pages.
// Pure (same input, same output): no fetching, no React state.

import { buildQuizViews, plural, topicAccent } from './quizData.js'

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

function createdTime(quiz) {
  const time = new Date(quiz.createdAt).getTime()
  return Number.isNaN(time) ? 0 : time
}

// Questions page: every question grouped by its quiz, newest quiz first (like
// the Quizzes page), each quiz's questions in their own order. number is the
// question's place in its quiz, so it stays the same when a topic is chosen.
// topicId: '' for all topics, else only the questions on that topic.
export function questionGroups(questions, quizzes, topicId = '') {
  const quizById = new Map(quizzes.map((quiz) => [quiz.quizId, quiz]))
  const groups = new Map()

  for (const question of [...questions].sort((a, b) => a.questionId - b.questionId)) {
    const quiz = quizById.get(question.quiz?.quizId) || question.quiz
    if (!quiz) continue
    if (!groups.has(quiz.quizId)) {
      groups.set(quiz.quizId, { quizId: quiz.quizId, title: quiz.title, created: createdTime(quiz), questions: [], count: 0 })
    }
    const group = groups.get(quiz.quizId)
    group.count += 1

    const topic = question.topic
    if (topicId && String(topic?.topicId) !== topicId) continue
    group.questions.push({
      questionId: question.questionId,
      number: group.count,
      text: question.questionText,
      topic: topic ? { topicId: topic.topicId, name: topic.name, accent: topicAccent(topic.topicId) } : null,
    })
  }

  return [...groups.values()]
    .filter((group) => group.questions.length > 0)
    .sort((a, b) => b.created - a.created || b.quizId - a.quizId)
}

// Topic dropdown for the Questions page: the topics used by questions, A–Z,
// with how many questions each has
export function questionTopicOptions(questions) {
  const topics = new Map()
  for (const question of questions) {
    const topic = question.topic
    if (!topic) continue
    const current = topics.get(topic.topicId) || { value: String(topic.topicId), label: topic.name, count: 0 }
    current.count += 1
    topics.set(topic.topicId, current)
  }
  return [...topics.values()].sort((a, b) => a.label.localeCompare(b.label))
}

// Topics page: every topic with how many questions use it, most used first,
// then A–Z
export function topicRows(topics, questions) {
  const counts = new Map()
  for (const question of questions) {
    const topicId = question.topic?.topicId
    if (topicId != null) counts.set(topicId, (counts.get(topicId) || 0) + 1)
  }
  return topics
    .map((topic) => ({
      topicId: topic.topicId,
      name: topic.name,
      accent: topicAccent(topic.topicId),
      count: counts.get(topic.topicId) || 0,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}
