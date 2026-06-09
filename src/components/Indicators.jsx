import React from 'react'
import { Box, Spacer, Text } from 'ink'
import Timer from './Timer.jsx'
import Remaining from './Remaining.jsx'
import { useDownloads } from '../hooks/useDownloads.js'

export function Indicators() {
  const { tracks, isLoading, countVideos } = useDownloads()

  const total = tracks.length
  const completed = tracks.filter((track) => track.status === 'done').length
  const skipped = tracks.filter((track) => track.status === 'skipped').length
  const waiting = tracks.filter((track) => track.status === 'waiting').length
  const error = tracks.filter((track) => track.status === 'error').length

  return (
    <Box flexDirection='row'>
      <Box flexDirection='row'>
        <Box>
          <Text>Faixas: </Text>
          <Text color='gray'>{String(total).padEnd(5)}</Text>
        </Box>
        <Box>
          <Text>✔ Concluídas: </Text>
          <Text color='gray'>{String(completed).padEnd(5)}</Text>
        </Box>
        <Box>
          <Text>○ Aguardando: </Text>
          <Text color='gray'>{String(waiting).padEnd(5)}</Text>
        </Box>
        <Box>
          <Text>↺ Existentes: </Text>
          <Text color='gray'>{String(skipped).padEnd(5)}</Text>
        </Box>
        <Box>
          <Text>✖ Erros: </Text>
          <Text color='gray'>{String(error).padEnd(5)}</Text>
        </Box>
      </Box>

      <Spacer />

      <Box flexDirection='column'>
        <Timer />
        <Remaining />
      </Box>
    </Box>
  )
}
