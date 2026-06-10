import React from 'react'
import { Box, Text } from 'ink'
import { useDownloads } from '../hooks/useDownloads.js'
import { Header } from '../components/Header.jsx'
import { TrackRow } from '../components/TrackRow.js'
import { Indicators } from '../components/Indicators.jsx'
import { LINKS_FILE } from '../utils/constants.js'

export function App() {
  const { tracks, isLoading, isEmpty, error } = useDownloads()

  if (isLoading) {
    return (
      <Box flexDirection='column' marginLeft={3} marginRight={3}>
        <Header />
        <Text color='gray'>Carregando playlist...</Text>
      </Box>
    )
  }

  if (isEmpty) {
    return (
      <Box flexDirection='column' marginLeft={3} marginRight={3}>
        <Header />
        <Text color='yellow'>
          Nenhum link encontrado no arquivo {LINKS_FILE}.
        </Text>
      </Box>
    )
  }

  if (error) {
    return (
      <Box flexDirection='column' marginLeft={3} marginRight={3}>
        <Header />
        <Text color='red'>Não foi possível iniciar os downloads.</Text>
        <Text color='gray'>{error}</Text>
      </Box>
    )
  }

  return (
    <Box flexDirection='column' marginLeft={3} marginRight={3}>
      <Header />

      <Indicators tracks={tracks} />

      {tracks.map((track) => (
        <TrackRow key={track.index} track={track} />
      ))}
    </Box>
  )
}
