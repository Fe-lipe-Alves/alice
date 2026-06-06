import { execa } from 'execa'

export async function runYtDlp(args) {

  return execa(
    'yt-dlp',
    args
  )
}
