import React from 'react'
import { Box, Spacer, Text } from 'ink'

import { ProgressBar } from './ProgressBar.jsx'
import { formatTime } from '../utils/formatTime.js'
import { Track } from '../models/Track.js'

const STATUS_ICON = {
  waiting: '○',
  downloading: '↓',
  done: '✔',
  skipped: '↺',
  error: '✖'
}

const STATUS_COLOR = {
  waiting: 'gray',
  downloading: 'yellow',
  done: 'green',
  skipped: 'green',
  error: 'red'
}

export function TrackRow({ track, focus }: {track: Track, focus: boolean}) {
  const icon = STATUS_ICON[track.status] ?? '○'
  const color = STATUS_COLOR[track.status] ?? 'white'
  const isSkipped = track.status === 'skipped'
  const progress = track.status === 'done' ? 100 : track.percent

  const willDownloadSig = track.willDownload ? '*': '-'

  return (
    <Box>
      <Text color={track.willDownload ? 'green' : 'yellow'}>
        {focus ? `[${willDownloadSig}]` : ` ${willDownloadSig} `}
      </Text>
      <Text color={color}>{icon}</Text>
      <Text> </Text>
      <Text color={color}>{String(progress).padStart(3)}%</Text>
      <Text> </Text>
      {isSkipped ? (
        <Text color='green' inverse>
          &nbsp;&nbsp;&nbsp;&nbsp;já existente&nbsp;&nbsp;&nbsp;&nbsp;
        </Text>
      ) : (
        <ProgressBar percent={progress} />
      )}
      <Text> </Text>
      <Text color={color}>{track.title}</Text>
      <Spacer />
      <Text color='gray'>{formatTime(track.elapsed)}</Text>
    </Box>
  )
}
