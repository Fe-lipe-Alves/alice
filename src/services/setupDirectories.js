import fs from 'fs/promises'

import {
  OUTPUT_DIR
} from '../utils/constants.js'

export async function setupDirectories() {

  await fs.mkdir(
    OUTPUT_DIR,
    { recursive: true }
  )

  await fs.mkdir(
    'logs',
    { recursive: true }
  )

  try {

    await fs.access(
      'logs/downloaded.txt'
    )

  } catch {

    await fs.writeFile(
      'logs/downloaded.txt',
      ''
    )
  }

  try {

    await fs.access(
      'logs/download.log'
    )

  } catch {

    await fs.writeFile(
      'logs/download.log',
      ''
    )
  }
}
