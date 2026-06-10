import React from 'react'
import { Box, Spacer, Text } from 'ink'
import Timer from './Timer.jsx'
import Remaining from './Remaining.jsx'
import { Track } from '../models/Track.js'

export function Indicators({ tracks }: { tracks: Track[] }) {
  const total = tracks.length
  const completed = tracks.filter((track) => track.status === 'done').length
  const skipped = tracks.filter((track) => track.status === 'skipped').length
  const downloading = tracks.filter(
    (track) => track.status === 'downloading'
  ).length
  const waiting = tracks.filter((track) => track.status === 'waiting').length
  const error = tracks.filter((track) => track.status === 'error').length
  const processed = completed + skipped + error
  const overallPercent = getOverallPercent(tracks)
  const averageSpeed = getAverageSpeed(tracks)

  return (
    <Box flexDirection='row' marginBottom={1}>
      <Box flexDirection='column'>
        <Box flexDirection='row'>
          <Box>
            <Text>Progresso: </Text>
            <Text color='gray'>{String(overallPercent).padStart(3)}%</Text>
          </Box>
          <Box marginLeft={2}>
            <Text>Processadas: </Text>
            <Text color='gray'>
              {String(processed).padStart(2)}/{String(total).padEnd(2)}
            </Text>
          </Box>
          <Box marginLeft={2}>
            <Text>Velocidade média: </Text>
            <Text color='gray'>
              {averageSpeed === null ? 'calculando...' : `${averageSpeed}x`}
            </Text>
          </Box>
        </Box>

        <Box flexDirection='row'>
          <Box>
            <Text>Ativas: </Text>
            <Text color='gray'>{String(downloading).padEnd(3)}</Text>
          </Box>
          <Box marginLeft={2}>
            <Text>Aguardando: </Text>
            <Text color='gray'>{String(waiting).padEnd(3)}</Text>
          </Box>
          <Box marginLeft={2}>
            <Text>Existentes: </Text>
            <Text color='gray'>{String(skipped).padEnd(3)}</Text>
          </Box>
          <Box marginLeft={2}>
            <Text>Erros: </Text>
            <Text color={error > 0 ? 'red' : 'gray'}>
              {String(error).padEnd(3)}
            </Text>
          </Box>
        </Box>
      </Box>

      <Spacer />

      <Box flexDirection='column'>
        <Timer />
        <Remaining tracks={tracks} />
      </Box>
    </Box>
  )
}

function getOverallPercent(tracks: Track[]) {
  if (tracks.length === 0) return 0

  const progress = tracks.reduce((sum, track) => {
    if (track.status === 'done' || track.status === 'skipped') {
      return sum + 100
    }

    return sum + track.percent
  }, 0)

  return Math.floor(progress / tracks.length)
}

function getAverageSpeed(tracks: Track[]) {
  const completedTracks = tracks.filter(
    (track) => track.status === 'done' && track.duration && track.elapsed
  )

  const totalAudioDuration = completedTracks.reduce(
    (sum, track) => sum + (track.duration || 0),
    0
  )
  const totalDownloadTime = completedTracks.reduce(
    (sum, track) => sum + track.elapsed,
    0
  )

  if (totalAudioDuration === 0 || totalDownloadTime === 0) {
    return null
  }

  return (totalAudioDuration / totalDownloadTime).toFixed(1)
}
