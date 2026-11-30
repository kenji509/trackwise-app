import { useEffect, useState } from 'react'

// Server data for a teacher page that loads its own copy each time it opens
// (Dashboard, Class Progress, Questions, Topics), so the sample quizzes on the
// Quizzes page never show there.
// load: a function defined outside the component (so it never changes) that
// returns a promise. It runs when `active` turns true and again on retry; the
// previous data stays on screen while it reloads.
export function useServerData(active, load) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!active) return
    let ignore = false

    load()
      .then((result) => {
        if (ignore) return
        setData(result)
        setError('')
      })
      .catch((reason) => {
        if (!ignore) setError(reason.message)
      })

    return () => {
      ignore = true
    }
  }, [active, attempt, load])

  function retry() {
    setError('')
    setAttempt((current) => current + 1)
  }

  return { data, error, loading: data === null && error === '', retry }
}
