import fs from 'fs/promises'
import { runYtDlp } from './ytDlp.js'

export async function expandPlaylistUrls(file) {

  const content =
    await fs.readFile(file, 'utf8')

  const urls = []

  const lines =
    content.split('\n')

  for (const rawLine of lines) {

    const line = rawLine.trim()

    if (!line) continue

    if (line.startsWith('#')) continue

    if (line.includes('list=')) {

      const result =
        await runYtDlp([
          '--flat-playlist',
          '--lazy-playlist',
          '--print',
          'url',
          line
        ])

      urls.push(
        ...result.stdout
          .split('\n')
          .filter(Boolean)
      )

      continue
    }

    urls.push(line)
  }

  return urls
}
