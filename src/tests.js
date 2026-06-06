import { Track } from './models/Track.js'
import { Downloader } from './services/downloader.js'
import { setupDirectories } from './services/setupDirectories.js'

await setupDirectories()

const downloader = new Downloader()

const track = new Track('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 0)

track.title = 'Teste'

await downloader.download(track)
