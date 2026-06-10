import { execa } from 'execa'

import { OUTPUT_DIR, ARCHIVE_FILE, LOG_FILE } from '../utils/constants.js'

import fs from 'fs/promises'
import { Track } from '../models/Track.js'

export type DownloadProgressCallback = (track: Track) => void

type TrackDownloadState = Pick<
  Track,
  'status' | 'percent' | 'elapsed' | 'startedAt'
>

function updateTrack(
  track: Track,
  patch: Partial<TrackDownloadState>,
  onUpdate: DownloadProgressCallback
) {
  const updatedTrack = {
    ...track,
    ...patch
  }

  onUpdate(updatedTrack)

  return updatedTrack
}

function getElapsedSeconds(track: Track) {
  if (track.startedAt === null) {
    return 0
  }

  return (Date.now() - track.startedAt) / 1000
}

export class Downloader {
  async download(
    track: Track,
    onUpdate: DownloadProgressCallback = () => {}
  ) {
    let currentTrack = updateTrack(
      track,
      {
        status: 'downloading',
        percent: 0,
        startedAt: Date.now()
      },
      onUpdate
    )

    let skipped = false

    const outputDir = currentTrack.folder
      ? `${OUTPUT_DIR}/${currentTrack.folder}`
      : OUTPUT_DIR

    const process = execa('yt-dlp', [
      '-x',
      '--audio-format',
      'mp3',
      '--audio-quality',
      '0',

      '--restrict-filenames',
      '--ignore-errors',
      '--newline',
      '--progress',
      '--progress-template',
      'PROG:%(progress._percent_str)s',
      '--retries',
      '10',
      '--fragment-retries',
      '10',
      '--download-archive',
      ARCHIVE_FILE,
      '--no-playlist',
      '-o',
      `${outputDir}/%(title)s.%(ext)s`,
      currentTrack.url
    ])

    process.stdout.on('data', async (buffer) => {
      const line = buffer.toString().trim()

      if (
        line.includes('already been recorded') ||
        line.includes('already been downloaded')
      ) {
        skipped = true
        currentTrack = updateTrack(
          currentTrack,
          {
            status: 'skipped',
            percent: 100
          },
          onUpdate
        )
      }

      const match = line.match(/PROG:\s*([\d.]+)%/)

      if (match) {
        currentTrack = updateTrack(
          currentTrack,
          {
            percent: Math.floor(Number(match[1]))
          },
          onUpdate
        )
      }

      if (line.startsWith('ERROR')) {
        await fs.appendFile(LOG_FILE, `${currentTrack.title}: ${line}\n`)
      }
    })

    try {
      await process

      const elapsed = getElapsedSeconds(currentTrack)

      if (skipped) {
        currentTrack = updateTrack(
          currentTrack,
          {
            elapsed,
            status: 'skipped'
          },
          onUpdate
        )
      } else {
        currentTrack = updateTrack(
          currentTrack,
          {
            elapsed,
            status: 'done',
            percent: 100
          },
          onUpdate
        )
      }
    } catch (error) {
      const elapsed = getElapsedSeconds(currentTrack)

      currentTrack = updateTrack(
        currentTrack,
        {
          elapsed,
          status: 'error'
        },
        onUpdate
      )

      await fs.appendFile(
        LOG_FILE,
        `${currentTrack.title}: ${JSON.stringify(error)}\n`
      )
    }

    return currentTrack
  }
}
