// Turns quizzes, students and every attempt into the teacher's Class Progress page.
// Pure (same input, same output): no fetching, no React state.
//
// Only each student's latest attempt on each quiz counts, so a retake replaces
// the earlier score instead of being averaged with it. Attempts with no graded
// answers (their questions were deleted) are skipped.

import { attemptView, levelFor, newestFirst, percentOf } from './progressData.js'

function byName(a, b) {
  return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
}

// Rows that have a percent come first, lowest first; rows without one go last, A–Z
function lowestFirst(a, b) {
  if (a.percent === null || b.percent === null) {
    return (a.percent === null) - (b.percent === null) || byName(a, b)
  }
  return a.percent - b.percent || byName(a, b)
}

function averagePercent(views) {
  return Math.round(views.reduce((sum, view) => sum + (view.score / view.total) * 100, 0) / views.length)
}

// quizzes: from /quiz/api, students: users with the STUDENT role,
// attempts: from /attempt/api/getAllAttempts (each with its answers)
export function buildClassProgress(quizzes, students, attempts) {
  const graded = attempts
    .map((attempt) => ({ ...attemptView(attempt), studentId: attempt.student?.userId ?? null, answers: attempt.answers || [] }))
    .filter((view) => view.total > 0 && view.studentId !== null && view.quizId !== null)
    .sort(newestFirst)

  // Newest first, so the first one seen for a student and quiz is the latest
  const latestPerQuiz = new Map()
  const latestOverall = new Map()
  for (const view of graded) {
    const key = `${view.studentId}:${view.quizId}`
    if (!latestPerQuiz.has(key)) latestPerQuiz.set(key, view)
    if (!latestOverall.has(view.studentId)) latestOverall.set(view.studentId, view)
  }
  const latest = [...latestPerQuiz.values()]

  const quizRows = quizzes
    .map((quiz) => {
      const scores = latest.filter((view) => view.quizId === quiz.quizId)
      const percent = scores.length > 0 ? averagePercent(scores) : null
      return {
        quizId: quiz.quizId,
        name: quiz.title,
        students: scores.length,
        percent,
        level: percent === null ? null : levelFor(percent),
      }
    })
    .sort(lowestFirst)

  const topics = new Map()
  for (const view of latest) {
    for (const answer of view.answers) {
      const topic = answer.question?.topic
      if (!topic) continue
      const current = topics.get(topic.topicId) || { topicId: topic.topicId, name: topic.name, correct: 0, asked: 0 }
      current.asked += 1
      if (answer.correct) current.correct += 1
      topics.set(topic.topicId, current)
    }
  }
  const topicRows = [...topics.values()]
    .map((topic) => {
      const percent = percentOf(topic.correct, topic.asked)
      return { ...topic, percent, level: levelFor(percent) }
    })
    .sort((a, b) => a.percent - b.percent || b.asked - a.asked || byName(a, b))

  const studentRows = students
    .map((student) => {
      const view = latestOverall.get(student.userId) || null
      return {
        studentId: student.userId,
        name: student.fullName,
        section: student.section?.name || '',
        latest: view,
        percent: view ? view.percent : null,
      }
    })
    .sort(lowestFirst)

  return {
    quizCount: quizzes.length,
    attemptCount: graded.length,
    quizzes: quizRows,
    topics: topicRows,
    students: studentRows,
  }
}
