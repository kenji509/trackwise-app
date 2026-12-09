// Calls to the Spring Boot backend (http://localhost:8080).
// Paths are relative: the Vite dev server forwards them (see vite.config.js).

// Shown to everyone (students too) when the server can't be reached or fails
const SERVER_DOWN = 'Can’t reach TrackWise right now.'

// Sends a request and returns the reply (JSON or text).
// Throws an Error with a readable message when something goes wrong.
async function request(path, options = {}) {
  let response
  try {
    response = await fetch(path, {
      ...options,
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    })
  } catch {
    throw new Error(SERVER_DOWN)
  }

  const isJson = (response.headers.get('Content-Type') || '').includes('application/json')
  const data = isJson ? await response.json() : await response.text()

  if (!response.ok) {
    // Backend errors look like { status, message }
    if (data.message) throw new Error(data.message)
    throw new Error(response.status >= 500 ? SERVER_DOWN : `Request failed (${response.status}).`)
  }
  return data
}

export function getQuizzes() {
  return request('/quiz/api/getAllQuizzes')
}

export function createQuiz(quiz) {
  return request('/quiz/api/postNewQuiz', { method: 'POST', body: JSON.stringify(quiz) })
}

export function updateQuiz(id, quiz) {
  return request(`/quiz/api/putQuiz?id=${id}`, { method: 'PUT', body: JSON.stringify(quiz) })
}

export function deleteQuiz(id) {
  return request(`/quiz/api/deleteQuiz/${id}`, { method: 'DELETE' })
}

// Only users with the TEACHER role can own a quiz
export async function getTeachers() {
  const users = await request('/user/api/getAllUsers')
  return users.filter((user) => user.role === 'TEACHER')
}

// Every question, each with its quiz and topic: { questionId, questionText, quiz, topic }.
// The Quizzes page uses it for question counts, topic chips and Draft/Published.
export function getQuestions() {
  return request('/question/api/getAllQuestions')
}

// All topics: { topicId, name }
export function getTopics() {
  return request('/topic/api/getAllTopics')
}

export function createTopic(name) {
  return request('/topic/api/postNewTopic', { method: 'POST', body: JSON.stringify({ name }) })
}

export function login(email, password) {
  return request('/user/api/login', {
    method: 'POST',
    body: JSON.stringify({ email, passwordHash: password }),
  })
}

export function register(user) {
  return request('/user/api/postNewUser', { method: 'POST', body: JSON.stringify(user) })
}

export function getSections() {
  return request('/section/api/getAllSections')
}

export function getQuizQuestions(quizId) {
  return request(`/quiz/api/getQuizQuestions/${quizId}`)
}

export function getQuestionsByQuiz(quizId) {
  return request(`/question/api/getQuestionsByQuiz/${quizId}`)
}

export function createQuestion(question) {
  return request('/question/api/postNewQuestion', { method: 'POST', body: JSON.stringify(question) })
}

export function updateQuestion(id, question) {
  return request(`/question/api/putQuestion?id=${id}`, { method: 'PUT', body: JSON.stringify(question) })
}

export function deleteQuestion(id) {
  return request(`/question/api/deleteQuestion/${id}`, { method: 'DELETE' })
}

export function createChoice(choice) {
  return request('/choice/api/postNewChoice', { method: 'POST', body: JSON.stringify(choice) })
}

export function updateChoice(id, choice) {
  return request(`/choice/api/putChoice?id=${id}`, { method: 'PUT', body: JSON.stringify(choice) })
}

export function submitAttempt(attempt) {
  return request('/attempt/api/submitAttempt', { method: 'POST', body: JSON.stringify(attempt) })
}

export function getAttempt(attemptId) {
  return request(`/attempt/api/getAttempt/${attemptId}`)
}

export function getAttemptsByStudent(studentId) {
  return request(`/attempt/api/getAttemptsByStudent/${studentId}`)
}

// Every attempt by every student, newest first, each with its answers (Class Progress)
export function getAllAttempts() {
  return request('/attempt/api/getAllAttempts')
}

// Only users with the STUDENT role take quizzes
export async function getStudents() {
  const users = await request('/user/api/getAllUsers')
  return users.filter((user) => user.role === 'STUDENT')
}
