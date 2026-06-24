export type TrackStatus =
  | 'waiting'
  | 'downloading'
  | 'done'
  | 'skipped'
  | 'error'

export class Track {
  url: string
  index: number
  folder: string | null
  duration: number | null
  title: string
  status: TrackStatus
  percent: number
  elapsed: number
  startedAt: number | null
  willDownload: boolean

  constructor(
    url: string,
    title: string | null | undefined,
    folder: string | null | undefined,
    duration: number | null | undefined,
    index: number
  ) {
    this.url = url
    this.index = index
    this.folder = folder || null
    this.duration = duration || null
    this.title = title || 'Carregando...'
    this.status = 'waiting'
    this.percent = 0
    this.elapsed = 0
    this.startedAt = null
    this.willDownload = true
  }
}
