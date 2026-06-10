import { LINKS_FILE } from '../utils/constants.js'
import fs from 'fs'

export function ensureLinksFileExists() {
  if (!fs.existsSync(LINKS_FILE)) {
    fs.writeFileSync(LINKS_FILE, '')
  }
}
