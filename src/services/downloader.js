import { execa } from 'execa'
import EventEmitter from 'events'

import {
  OUTPUT_DIR,
  ARCHIVE_FILE,
  LOG_FILE
} from '../utils/constants.js'

import fs from 'fs/promises'

export class Downloader extends EventEmitter {

  async download(track) {

    track.status = 'downloading'
    track.percent = 0
    track.startedAt = Date.now()

    this.emit('update', track)

    let skipped = false

    const process = execa(
      'yt-dlp',
      [
        '-x',
        '--audio-format', 'mp3',
        '--audio-quality', '0',

        '--restrict-filenames',

        '--ignore-errors',

        '--newline',

        '--progress',

        '--progress-template',
        'PROG:%(progress._percent_str)s',

        '--retries', '10',

        '--fragment-retries', '10',

        '--download-archive',
        ARCHIVE_FILE,

        '--no-playlist',

        '-o',
        `${OUTPUT_DIR}/%(title)s.%(ext)s`,

        track.url
      ]
    )

    process.stdout.on(
      'data',
      async buffer => {

        const line =
          buffer.toString().trim()

        if (
          line.includes('already been recorded') ||
          line.includes('already been downloaded')
        )
        {
          skipped = true
          track.status = 'skipped'
          track.percent = 100
        }

        const match =
          line.match(
            /PROG:\s*([\d.]+)%/
          )

        if (match) {

          track.percent =
            Math.floor(
              Number(match[1])
            )

          this.emit(
            'update',
            track
          )
        }

        if (
          line.startsWith(
            'ERROR'
          )
        ) {

          await fs.appendFile(
            LOG_FILE,
            `${track.title}: ${line}\n`
          )
        }
      }
    )

    try {

      await process

      track.elapsed =
        (Date.now() - track.startedAt)
        / 1000

      if (skipped) {

        track.status =
          'skipped'

      } else {

        track.status =
          'done'

        track.percent = 100
      }

    }catch (error) {

      console.log(error)

      track.elapsed =
        (Date.now() - track.startedAt)
        / 1000

      track.status = 'error'
    }

    this.emit(
      'update',
      track
    )

    return track
  }
}
