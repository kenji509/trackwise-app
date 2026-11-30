import { filterAndSort, plural, topicAccent } from './quizData.js'

export function availableQuizViews(views) {
  const playable = views.filter((view) => view.questionCount > 0)
  return filterAndSort(playable, { search: '', teacherId: '', topicId: '', sort: 'newest' })
}

// The server rejects a submission that arrives more than this long after the
// time limit (AttemptService.GRACE_SECONDS), so a retry after it can't succeed
export const SUBMIT_GRACE_MS = 30 * 1000

export function pastSubmitGrace(attempt, now) {
  return now > attempt.deadline + SUBMIT_GRACE_MS
}

export function createAttempt(quiz, questions, startedAt = Date.now()) {
  const totalSeconds = quiz.timeLimitMin * 60
  return { quiz, questions, totalSeconds, startedAt, deadline: startedAt + totalSeconds * 1000 }
}

// Answers kept from before a reload (main.jsx saves them in sessionStorage)
// pick up where they left off: the same start time, so time away still counts,
// and only the answers and review marks that still fit this quiz's questions
// and choices. Null when there's nothing usable or its time already ran out,
// which means a fresh start.
export function restoreProgress(saved, quiz, questions, now) {
  if (!saved || !Number.isFinite(saved.startedAt) || saved.startedAt > now) return null
  if (saved.startedAt + quiz.timeLimitMin * 60 * 1000 <= now) return null

  const answers = {}
  const marked = {}
  for (const question of questions) {
    const choiceId = saved.answers?.[question.questionId]
    if (question.choices.some((choice) => choice.choiceId === choiceId)) answers[question.questionId] = choiceId
    if (saved.marked?.[question.questionId] === true) marked[question.questionId] = true
  }
  return { startedAt: saved.startedAt, answers, marked }
}

function localDateTime(time) {
  const date = new Date(time)
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function toAttemptBody(attempt, answers, studentId) {
  return {
    quiz: { quizId: attempt.quiz.quizId },
    student: { userId: studentId },
    startedAt: localDateTime(attempt.startedAt),
    answers: attempt.questions.map((question) => {
      const choiceId = answers[question.questionId]
      return {
        question: { questionId: question.questionId },
        choice: choiceId == null ? null : { choiceId },
      }
    }),
  }
}

export function answerStatus(answer) {
  if (answer.correct) return 'correct'
  return answer.choice ? 'wrong' : 'unanswered'
}

export function resultSummary(result) {
  const answers = result.answers || []
  const topics = new Map()
  let wrong = 0
  let unanswered = 0

  for (const answer of answers) {
    const status = answerStatus(answer)
    if (status === 'wrong') wrong += 1
    if (status === 'unanswered') unanswered += 1

    const topic = answer.question?.topic
    if (!topic) continue
    const current = topics.get(topic.topicId) || { topicId: topic.topicId, name: topic.name, correct: 0, total: 0 }
    topics.set(topic.topicId, {
      ...current,
      correct: current.correct + (status === 'correct' ? 1 : 0),
      total: current.total + 1,
    })
  }

  const total = answers.length
  return {
    score: result.score,
    total,
    percent: total > 0 ? Math.round((result.score / total) * 100) : 0,
    wrong,
    unanswered,
    topics: [...topics.values()]
      .map((topic) => ({
        ...topic,
        accent: topicAccent(topic.topicId),
        percent: Math.round((topic.correct / topic.total) * 100),
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  }
}

export function choiceLetter(index) {
  return String.fromCharCode(65 + index)
}

export function secondsUntil(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 1000))
}

function pad(value) {
  return String(value).padStart(2, '0')
}

export function formatClock(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`
}

export function spokenDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const parts = []
  if (minutes > 0) parts.push(plural(minutes, 'minute'))
  if (seconds > 0 || minutes === 0) parts.push(plural(seconds, 'second'))
  return parts.join(' ')
}

// The timer's last stretch, shown red and pulsing: the final minute, or the
// final quarter of a short quiz, so a 1-minute quiz doesn't start out red.
export function lowSeconds(totalSeconds) {
  return Math.min(60, Math.floor(totalSeconds / 4))
}

// ok = normal color; warn = the last 5 minutes of a quiz longer than that;
// low = the last stretch (lowSeconds). Auto-submit doesn't depend on this.
export function timerLevel(seconds, totalSeconds) {
  if (seconds <= lowSeconds(totalSeconds)) return 'low'
  if (seconds <= 300 && totalSeconds > 300) return 'warn'
  return 'ok'
}

export function timerWarning(level, totalSeconds) {
  if (level === 'low') {
    const low = lowSeconds(totalSeconds)
    return low >= 60 ? 'Less than 1 minute left.' : `${low} seconds or less left.`
  }
  if (level === 'warn') return '5 minutes or less left.'
  return ''
}

export function questionState(question, answers, marked) {
  return {
    answered: answers[question.questionId] != null,
    marked: Boolean(marked[question.questionId]),
  }
}

export function navigatorStatus(state) {
  if (state.marked) return 'marked'
  return state.answered ? 'answered' : 'unanswered'
}

export function navigatorLabel(number, state) {
  return [
    `Question ${number}`,
    state.answered ? 'answered' : 'not answered',
    state.marked ? 'marked for review' : '',
  ]
    .filter(Boolean)
    .join(', ')
}

export function attemptSummary(questions, answers, marked) {
  const unanswered = []
  let markedCount = 0

  questions.forEach((question, index) => {
    if (answers[question.questionId] == null) unanswered.push(index + 1)
    if (marked[question.questionId]) markedCount += 1
  })

  return {
    total: questions.length,
    answeredCount: questions.length - unanswered.length,
    unanswered,
    markedCount,
  }
}

const numberList = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' })

export function listNumbers(numbers) {
  return numberList.format(numbers.map(String))
}
