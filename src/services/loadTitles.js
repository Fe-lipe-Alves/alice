import pLimit from 'p-limit'
import { runYtDlp } from './ytDlp.js'
import { LOG_FILE } from '../utils/constants.js'
import fs from 'fs/promises'

const limit = pLimit(10)

export async function loadTitles(tracks, setIndexLoadTitle) {
  await Promise.all(
    tracks.map((track, index) =>
      limit(async () => {
        try {
          setIndexLoadTitle(index + 1)

          const result = await runYtDlp([
            '--get-title',
            '--no-playlist',
            track.url
          ])

          track.title = result.stdout.trim().split('\n')[0]
        } catch (error) {
          track.title = 'Vídeo indisponível'
          track.status = 'error'
          await fs.appendFile(
            LOG_FILE,
            `[Consulta de título][${track.title}]: ${JSON.stringify(error)}\n`
          )
        }
      })
    )
  )
}
