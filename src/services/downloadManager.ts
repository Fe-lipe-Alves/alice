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
    let tracks = cloneTracks(trackList)

    function updateTrack(updatedTrack: Track) {
      tracks = tracks.map((track) =>
        track.index === updatedTrack.index ? { ...updatedTrack } : track
      )

      onUpdate(cloneTracks(tracks))
    }

    const limit = pLimit(PARALLEL_JOBS)

    await Promise.all(
      tracks.map((track) => limit(() => downloader.download(track, updateTrack)))
    )

    return cloneTracks(tracks)
  }
}
