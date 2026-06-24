import { useEffect, useState } from 'react'
import { Track } from '../models/Track.js'
import { DownloadManager } from '../services/downloadManager.js'

export function useDownloads() {
  const [tracks, setTracks] = useState<Track[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [countVideos, setCountVideos] = useState(0)
  const [isEmpty, setIsEmpty] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isFinished, setIsFinished] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function bootstrap() {
      try {
        const manager = new DownloadManager()
        const trackList = await manager.loadTracks()

        if (!isMounted) return

        if (trackList.length === 0) {
          setIsLoading(false)
          setIsEmpty(true)
          return
        }

        setTracks([...trackList])
        setCountVideos(trackList.length)
        setIsLoading(false)

        manager
          .startDownloads(trackList, (updatedTracks) => {
            if (isMounted) {
              setTracks(updatedTracks)
            }
          })
          .then(() => {
            if (isMounted) {
              setIsFinished(true)
            }
          })
          .catch((error: unknown) => {
            if (isMounted) {
              setError(formatError(error))
              setIsLoading(false)
            }
          })
      } catch (error) {
        if (isMounted) {
          setError(formatError(error))
          setIsLoading(false)
        }
      }
    }

    bootstrap()

    return () => {
      isMounted = false
    }
  }, [])

  return {
    tracks,
    setTracks,
    isLoading,
    countVideos,
    isEmpty,
    error,
    isFinished
  }
}

function formatError(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  return 'Erro desconhecido.'
}
