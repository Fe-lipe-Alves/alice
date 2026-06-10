import fs from 'fs/promises'
import { runYtDlp } from './ytDlp.js'

interface TrackJson {
  id: string
  title: string
  duration: number
}

function getUrlAndFolder(line: string) {
  let folder, url

  if (line.startsWith('https://www.youtube.com/')) {
    url = line
    folder = null
  } else {
    const idx = line.indexOf('=')

    if (idx === -1) {
      throw new Error(`Linha inválida: ${line}`)
    }

    folder = line.substring(0, idx).trim()
    url = line.substring(idx + 1).trim()
  }

  return { url, folder }
}

export async function expandPlaylistUrls(file: string) {
  const content = await fs.readFile(file, 'utf8')

  const tracks = []

  const lines = content.split('\n')

  for (const rawLine of lines) {
    const line = rawLine.trim()

    if (!line) continue
    if (line.startsWith('#')) continue

    let { url, folder } = getUrlAndFolder(line)

    if (url.includes('list=')) {
      const result = await runYtDlp([
        '--flat-playlist',
        '--lazy-playlist',
        '--dump-single-json',
        url
      ])

      const playlist = JSON.parse(result.stdout)

      playlist.entries.forEach((v: TrackJson) =>
        tracks.push({
          url: `https://www.youtube.com/watch?v=${v.id}`,
          title: v.title,
          duration: v.duration,
          folder
        })
      )
    } else {
      const result = await runYtDlp(['--dump-single-json', url])

      const track = JSON.parse(result.stdout)

      tracks.push({
        url: `https://www.youtube.com/watch?v=${track.id}`,
        title: track.title,
        duration: track.duration,
        folder
      })
    }
  }

  return tracks
}
