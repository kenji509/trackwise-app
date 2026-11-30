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

// Filter values come from the dropdowns as strings; '' means all.
// A student without a section belongs to NO_SECTION.
export const NO_SECTION = 'none'

function sectionKey(student) {
  return student.section ? String(student.section.sectionId) : NO_SECTION
}

function matchesFilter(student, { sectionId = '', studentId = '' }) {
  return (!sectionId || sectionKey(student) === sectionId) && (!studentId || String(student.userId) === studentId)
}

// Dropdown options for the Class Progress filters: the sections that have
// students (with how many, "No section" last), and the students in the chosen
// section, A–Z.
export function classFilterOptions(students, sectionId) {
  const sections = new Map()
  for (const student of students) {
    const value = sectionKey(student)
    const current = sections.get(value) || { value, label: student.section?.name || 'No section', count: 0 }
    current.count += 1
    sections.set(value, current)
  }

  return {
    sections: [...sections.values()].sort(
      (a, b) => (a.value === NO_SECTION) - (b.value === NO_SECTION) || a.label.localeCompare(b.label),
    ),
    students: students
      .filter((student) => matchesFilter(student, { sectionId }))
      .map((student) => ({ value: String(student.userId), label: student.fullName }))
      .sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' })),
  }
}

// quizzes: from /quiz/api, students: users with the STUDENT role,
// attempts: from /attempt/api/getAllAttempts (each with its answers),
// filter: { sectionId, studentId } from the dropdowns. Every card follows the
// filter; attemptCount stays the whole class's, for the page's own empty state.
export function buildClassProgress(quizzes, students, attempts, filter = {}) {
  const graded = attempts
    .map((attempt) => ({ ...attemptView(attempt), studentId: attempt.student?.userId ?? null, answers: attempt.answers || [] }))
    .filter((view) => view.total > 0 && view.studentId !== null && view.quizId !== null)
    .sort(newestFirst)

  const shownStudents = students.filter((student) => matchesFilter(student, filter))
  const shownIds = new Set(shownStudents.map((student) => student.userId))
  const shownGraded = graded.filter((view) => shownIds.has(view.studentId))

  // Newest first, so the first one seen for a student and quiz is the latest
  const latestPerQuiz = new Map()
  const latestOverall = new Map()
  for (const view of shownGraded) {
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

  const studentRows = shownStudents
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
    shownAttemptCount: shownGraded.length,
    studentCount: students.length,
    shownStudentCount: shownStudents.length,
    quizzes: quizRows,
    topics: topicRows,
    students: studentRows,
  }
}
