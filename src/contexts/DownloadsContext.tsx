import React, { createContext, ReactNode, useContext } from 'react'
import { useDownloads } from '../hooks/useDownloads.js'

type DownloadsContextData = ReturnType<typeof useDownloads>

const DownloadsContext = createContext<DownloadsContextData | null>(null)

interface DownloadsProviderProps {
  children: ReactNode
}

export function DownloadsProvider({ children }: DownloadsProviderProps) {
  const downloads = useDownloads()

  return (
    <DownloadsContext.Provider value={downloads}>
      {children}
    </DownloadsContext.Provider>
  )
}

export function useDownloadsContext() {
  const context = useContext(DownloadsContext)

  if (!context) {
    throw new Error(
      'useDownloadsContext deve ser utilizado dentro de DownloadsProvider'
    )
  }

  return context
}
