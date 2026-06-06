import { useEffect, useState } from 'react'

import pLimit from 'p-limit'

import { Track } from '../models/Track.js'

import { Downloader } from '../services/downloader.js'

import { expandPlaylistUrls } from '../services/playlist.js'

import { loadTitles } from '../services/loadTitles.js'

import {
  LINKS_FILE,
  PARALLEL_JOBS
} from '../utils/constants.js'

export function useDownloads() {

  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(true)
  const [countVideos, setCountVideos] = useState(0)
  const [indexLoadTitle, setIndexLoadTitle] = useState(0)

  useEffect(() => {

    bootstrap()

  }, [])

  async function bootstrap() {
    const urls = await expandPlaylistUrls(LINKS_FILE)

    const trackList = urls.map((url, index) => new Track(url, index))

    setTracks([...trackList])
    setCountVideos(trackList.length)

    await loadTitles(trackList, setIndexLoadTitle)

    setTracks([...trackList])

    startDownloads(trackList)

    setLoading(false)
  }

  async function startDownloads(trackList) {

    const downloader =
      new Downloader()

    downloader.on(
      'update',
      () => {

        setTracks(
          trackList.map(
            track => ({
              ...track
            })
          )
        )
      }
    )

    const limit =
      pLimit(
        PARALLEL_JOBS
      )

    await Promise.all(

      trackList.map(
        track =>

          limit(
            () =>
              downloader.download(
                track
              )
          )
      )
    )
  }

  return {
    tracks,
    loading,
    countVideos,
    indexLoadTitle
  }
}
