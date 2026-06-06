export function formatTime(seconds) {
  let times = ''

  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)

  if (mins > 0) {
    times += `${String(mins).padStart(2, '0')}m `
  }

  if (secs > 0) {
    times += `${String(secs).padStart(2, '0')}s`
  }

  return times;
}
