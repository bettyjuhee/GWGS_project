'use client'

import { createContext, useContext } from 'react'
import type { MemeLevel } from '@/lib/types'

type FeelLogContextValue = {
  memeLevel: MemeLevel
  onCall: (number: string) => void
}

export const FeelLogContext = createContext<FeelLogContextValue>({
  memeLevel: 'full',
  onCall: () => {},
})

export function useFeelLog() {
  return useContext(FeelLogContext)
}
