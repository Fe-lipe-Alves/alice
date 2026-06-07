import React, { useEffect } from 'react'
import { Box, Spacer, Text } from 'ink'

import { useDownloads } from '../hooks/useDownloads.js'
import { Header } from '../components/Header.jsx'
import { TrackRow } from '../components/TrackRow.js'
import Timer from '../components/Timer.jsx'
import Remaining from '../components/Remaining.jsx'

export function App() {
  const { tracks, loading, countVideos } = useDownloads()

  const total = tracks.length
  const completed = tracks.filter((track) => track.status === 'done').length
  const skipped = tracks.filter((track) => track.status === 'skipped').length
  const waiting = tracks.filter((track) => track.status === 'waiting').length
  const error = tracks.filter((track) => track.status === 'error').length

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

      <Box flexDirection='row'>
        <Box flexDirection='row'>
          <Box>
            <Text>Faixas: </Text>
            <Text color='gray'>{String(total).padEnd(4)}</Text>
          </Box>
          <Box>
            <Text>Concluídas: </Text>
            <Text color='gray'>{String(completed).padEnd(4)}</Text>
          </Box>
          <Box>
            <Text>Aguardando: </Text>
            <Text color='gray'>{String(waiting).padEnd(4)}</Text>
          </Box>
          <Box>
            <Text>Existentes: </Text>
            <Text color='gray'>{String(skipped).padEnd(4)}</Text>
          </Box>
          <Box>
            <Text>Erros: </Text>
            <Text color='gray'>{String(error).padEnd(4)}</Text>
          </Box>
        </Box>

        <Spacer />

        <Box flexDirection='column'>
          <Timer />
          <Remaining />
        </Box>
      </Box>

      <Text></Text>

      {tracks.map((track) => (
        <TrackRow key={track.index} track={track} />
      ))}
    </Box>
  )
}
