import { execa } from 'execa'

export async function checkDependencies() {

  for (const dep of ['yt-dlp', 'ffmpeg']) {

    try {

      await execa('which', [dep])

    } catch {

      throw new Error(
        `${dep} não encontrado`
      )
    }
  }
}
