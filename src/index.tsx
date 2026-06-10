import React from 'react'
import { render } from 'ink'
import { setupDirectories } from './services/setupDirectories.js'
import { checkDependencies } from './services/checkDependencies.js'
import { App } from './app/App.jsx'

await setupDirectories()

await checkDependencies()

render(<App />)
