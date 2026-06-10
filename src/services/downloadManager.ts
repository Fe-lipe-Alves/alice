import pLimit from 'p-limit'

import { Track } from '../models/Track.js'
import { LINKS_FILE, PARALLEL_JOBS } from '../utils/constants.js'
import { ensureLinksFileExists } from './ensureLinksFileExists.js'
import { expandPlaylistUrls } from './playlist.js'
import { Downloader } from './downloader.js'

type DownloadUpdateCallback = (tracks: Track[]) => void

function cloneTracks(tracks: Track[]): Track[] {
  return tracks.map((track) => ({
    ...track
  }))
}

export class DownloadManager {
  async loadTracks() {
    ensureLinksFileExists()

    const tracks = await expandPlaylistUrls(LINKS_FILE)

    return tracks.map(
      ({ url, title, folder, duration }, index) =>
        new Track(url, title, folder, duration, index)
    )
  }

  async startDownloads(
    trackList: Track[],
    onUpdate: DownloadUpdateCallback
  ) {
    const downloader = new Downloader()

    downloader.on('update', () => {
      onUpdate(cloneTracks(trackList))
    })

    const limit = pLimit(PARALLEL_JOBS)

    await Promise.all(
      trackList.map((track) => limit(() => downloader.download(track)))
    )

    return cloneTracks(trackList)
  }
}
