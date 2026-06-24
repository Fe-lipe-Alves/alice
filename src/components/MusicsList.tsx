import { Track } from '../models/Track.js'
import { TrackRow } from './TrackRow.js'
import { useState } from 'react'
import { useInput } from 'ink'
import { useDownloadsContext } from '../contexts/DownloadsContext.js'

export function MusicsList({ tracks }: { tracks: Track[] }) {
  const {setTracks} = useDownloadsContext()
  const [selectedRowIndex, setSelectedRowIndex] = useState(0)

  useInput((input, key) => {
    if (key.upArrow) {
      setSelectedRowIndex((prev) => Math.max(0, prev - 1))
    }

    if (key.downArrow) {
      setSelectedRowIndex((prev) => Math.min(tracks.length - 1, prev + 1))
    }

    if (input === ' ') {
      setTracks((prev) =>
        prev.map((track, index) =>
          index === selectedRowIndex
            ? {
                ...track,
                willDownload: !track.willDownload
              }
            : track
        )
      )
    }
  })

  return (
    <>
      {tracks.map((track, index) => (
        <TrackRow key={track.index} track={track} focus={selectedRowIndex === index} />
      ))}
    </>
  )
}
