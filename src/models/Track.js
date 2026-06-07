export class Track {
  constructor(url, title, folder, index) {
    this.url = url
    this.index = index
    this.folder = folder || null

    this.title = title || 'Carregando...'

    this.status = 'waiting'

    this.percent = 0

    this.elapsed = 0

    this.startedAt = null
  }
}
