import { useEffect, useState } from 'react'
import pLimit from 'p-limit'
import { Track } from '../models/Track.js'
import { Downloader } from '../services/downloader.js'
import { expandPlaylistUrls } from '../services/playlist.js'
import { LINKS_FILE, PARALLEL_JOBS } from '../utils/constants.js'
import { ensureLinksFileExists } from '../services/ensureLinksFileExists.js'
import { useApp } from 'ink'

export function useDownloads() {
  const { exit } = useApp()

  const [tracks, setTracks] = useState<Track[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [countVideos, setCountVideos] = useState(0)
  const [isEmpty, setIsEmpty] = useState(false)

  useEffect(() => {
    bootstrap()
  }, [])

  async function bootstrap() {
    ensureLinksFileExists()

    const tracks = await expandPlaylistUrls(LINKS_FILE)

    if (tracks.length === 0) {
      setIsLoading(false)
      setIsEmpty(true)
      exit()
      return
    }

    const trackList = tracks.map(
      ({ url, title, folder, duration }, index) =>
        new Track(url, title, folder, duration, index)
    )

    setTracks([...trackList])
    setCountVideos(trackList.length)
    startDownloads(trackList).then(() => setTimeout(exit, 2000))

    setIsLoading(false)
  }

  async function startDownloads(trackList: Track[]) {
    const downloader = new Downloader()

    downloader.on('update', () => {
      setTracks(
        trackList.map((track) => ({
          ...track
        }))
      )
    })

    const limit = pLimit(PARALLEL_JOBS)

    await Promise.all(
      trackList.map((track) => limit(() => downloader.download(track)))
    )
  }

  return {
    tracks,
    isLoading,
    countVideos,
    isEmpty
  }
}
