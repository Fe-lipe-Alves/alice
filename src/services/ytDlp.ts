import { execa } from 'execa'

export async function runYtDlp(args: string[]) {
  return execa<{}>('yt-dlp', args)
}
