import React from 'react'
import { Box, Text } from 'ink'
import { useDownloads } from '../hooks/useDownloads.js'
import { Header } from '../components/Header.jsx'
import { TrackRow } from '../components/TrackRow.js'
import { Indicators } from '../components/Indicators.jsx'

export function App() {
  const { tracks, loading, countVideos } = useDownloads()

  if (loading) {
    return (
      <Box flexDirection='column' marginLeft={3} marginRight={3}>
        <Header />
        <Text color='gray'>Carregando playlist...</Text>
      </Box>
    )
  }

  return (
    <Box flexDirection='column' marginLeft={3} marginRight={3}>
      <Header />

      <Indicators />

      {tracks.map((track) => (
        <TrackRow key={track.index} track={track} />
      ))}
    </Box>
  )
}
