import React, { useEffect, useState } from 'react'
import { Box, Text } from 'ink'

export default function Timer() {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const start = Date.now()

    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000))
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const hours = Math.floor(elapsed / 3600)
  const minutes = Math.floor((elapsed % 3600) / 60)
  const seconds = elapsed % 60

  return (
    <Box flexDirection='row'>
      <Text>Tempo decorrido: </Text>
      <Text color='gray'>
        {hours}h {minutes}m {seconds}s
      </Text>
    </Box>
  )
}
