import React from 'react'
import { Text } from 'ink'

export function ProgressBar({ percent }) {

  const width = 20

  const filled =
    Math.round(
      (percent / 100) * width
    )

  const empty =
    width - filled

  return (
    <>
      <Text color="green">
        {'█'.repeat(filled)}
      </Text>

      <Text color="gray">
        {'░'.repeat(empty)}
      </Text>
    </>
  )
}
