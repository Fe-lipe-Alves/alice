import React from 'react'
import { Box, Spacer, Text } from 'ink'
import { formatTime } from '../utils/formatTime.js'
import { Track } from '../models/Track.js'

export default function Remaining({ tracks }: { tracks: Track[] }) {
  const completedTracks = tracks.filter(
    (track) => track.status === 'done' && track.duration && track.elapsed
  )

  const totalDownloadTime = completedTracks.reduce(
    (sum, track) => sum + track.elapsed,
    0
  )
  const totalAudioDuration = completedTracks.reduce(
    (sum, track) => sum + (track.duration || 0),
    0
  )

  if (totalDownloadTime === 0 || totalAudioDuration === 0) {
    return (
      <Box flexDirection='row'>
        <Text>ETA global: </Text>
        <Text color='gray'>calculando...</Text>
      </Box>
    )
  }

  const audioSecondsPerRealSecond = totalAudioDuration / totalDownloadTime

  const remainingAudioDuration = tracks
    .filter(
      (track) =>
        track.status === 'waiting' || track.status === 'downloading'
    )
    .reduce((sum, track) => sum + (track.duration || 0), 0)
  const estimatedRemainingSeconds =
    remainingAudioDuration / audioSecondsPerRealSecond

  return (
    <Box flexDirection='row'>
      <Text>ETA global: </Text>
      <Spacer />
      <Text color='gray'>{formatTime(estimatedRemainingSeconds)}</Text>
    </Box>
  )
}
