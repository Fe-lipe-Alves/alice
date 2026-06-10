import React, { useEffect } from 'react'
import { Box, Text, useApp } from 'ink'
import { useDownloads } from '../hooks/useDownloads.js'
import { Header } from '../components/Header.jsx'
import { TrackRow } from '../components/TrackRow.js'
import { Indicators } from '../components/Indicators.jsx'
import { DownloadSummary } from '../components/DownloadSummary.js'
import { LINKS_FILE } from '../utils/constants.js'

const SUCCESS_EXIT_DELAY_MS = 5000
const MESSAGE_EXIT_DELAY_MS = 4000

export function App() {
  const { exit } = useApp()
  const { tracks, isLoading, isEmpty, error, isFinished } = useDownloads()

  useEffect(() => {
    if (!isEmpty && !error && !isFinished) return

    const delay = error || isEmpty
      ? MESSAGE_EXIT_DELAY_MS
      : SUCCESS_EXIT_DELAY_MS
    const timeout = setTimeout(exit, delay)

    return () => {
      clearTimeout(timeout)
    }
  }, [error, exit, isEmpty, isFinished])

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

      {isFinished && <DownloadSummary tracks={tracks} />}
    </Box>
  )
}
