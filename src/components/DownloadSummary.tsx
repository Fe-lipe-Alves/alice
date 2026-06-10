import React from 'react'
import { Box, Text } from 'ink'
import { Track } from '../models/Track.js'

export function DownloadSummary({ tracks }: { tracks: Track[] }) {
  const errors = tracks.filter((track) => track.status === 'error').length

  return (
    <Box flexDirection='column' marginTop={1}>
      <Text color={errors > 0 ? 'yellow' : 'green'}>
        Downloads finalizados.
      </Text>
    </Box>
  )
}
