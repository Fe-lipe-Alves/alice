export function calculateEta(tracks, parallelJobs) {

  const completed = tracks.filter(
    t =>
      t.status === 'done' ||
      t.status === 'error'
  )

  if (!completed.length) {
    return null
  }

  const avg =
    completed.reduce(
      (sum, t) => sum + t.elapsed,
      0
    ) / completed.length

  const pending =
    tracks.length - completed.length

  return Math.floor(
    (avg * pending) / parallelJobs
  )
}
