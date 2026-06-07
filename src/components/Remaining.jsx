import React, { useEffect, useState } from 'react'
import { Box, Spacer, Text } from 'ink'
import { useDownloads } from '../hooks/useDownloads.js'
import { formatTime } from '../utils/formatTime.js'

export default function Remaining() {
  const { tracks, loading, countVideos } = useDownloads()

  const completedTracks = tracks.filter((track) => track.status === 'done')

  const totalDownloadTime = completedTracks.reduce(
    (sum, track) => sum + (track.elapsed || 0),
    0
  )

  if (totalDownloadTime === 0) {
    return (
      <Box flexDirection='row'>
        <Text>Tempo estimado: </Text>
        <Text color='gray'>calculando...</Text>
      </Box>
    )
  }

  const totalAudioDuration = completedTracks.reduce(
    (sum, track) => sum + (track.duration || 0),
    0
  )

  const audioSecondsPerRealSecond = totalAudioDuration / totalDownloadTime

  const remainingAudioDuration = tracks
    .filter((track) => track.status !== 'done')
    .reduce((sum, track) => sum + (track.duration || 0), 0)
  const estimatedRemainingSeconds =
    remainingAudioDuration / audioSecondsPerRealSecond

  return (
    <Box flexDirection='row'>
      <Text>Tempo estimado: </Text>
      <Spacer />
      <Text color='gray'>{formatTime(estimatedRemainingSeconds)}</Text>
    </Box>
  )
}
