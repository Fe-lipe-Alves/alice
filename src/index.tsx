import React from 'react'
import { render } from 'ink'
import { setupDirectories } from './services/setupDirectories.js'
import { checkDependencies } from './services/checkDependencies.js'
import { App } from './app/App.jsx'
import { DownloadsProvider } from './contexts/DownloadsContext.js'

await setupDirectories()

await checkDependencies()

render(
  <DownloadsProvider>
    <App />
  </DownloadsProvider>
)
