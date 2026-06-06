export class Track {
  constructor(url, index) {
    this.url = url
    this.index = index

    this.title = 'Carregando...'

    this.status = 'waiting'

    this.percent = 0

    this.elapsed = 0

    this.startedAt = null
  }
}
