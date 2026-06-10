import React, { useEffect, useState } from 'react'
import { Box, Spacer, Text } from 'ink'
import { formatTime } from '../utils/formatTime.js'

export default function Timer() {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const startedAt = Date.now()

    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000))
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <Box flexDirection='row'>
      <Text>Tempo decorrido: </Text>
      <Spacer />
      <Text color='gray'>{formatTime(elapsed)}</Text>
    </Box>
  )
}
