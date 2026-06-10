import { useEffect, useState } from 'react'
import { Track } from '../models/Track.js'
import { DownloadManager } from '../services/downloadManager.js'
import { useApp } from 'ink'

export function useDownloads() {
  const { exit } = useApp()

  const [tracks, setTracks] = useState<Track[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [countVideos, setCountVideos] = useState(0)
  const [isEmpty, setIsEmpty] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
          exit()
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
              setTimeout(exit, 2000)
            }
          })
          .catch((error: unknown) => {
            if (isMounted) {
              setError(formatError(error))
              setIsLoading(false)
              setTimeout(exit, 4000)
            }
          })
      } catch (error) {
        if (isMounted) {
          setError(formatError(error))
          setIsLoading(false)
          setTimeout(exit, 4000)
        }
      }
    }

    bootstrap()

    return () => {
      isMounted = false
    }
  }, [exit])

  return {
    tracks,
    isLoading,
    countVideos,
    isEmpty,
    error
  }
}

function formatError(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  return 'Erro desconhecido.'
}
