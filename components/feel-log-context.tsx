'use client'

import { createContext, useContext } from 'react'
import type { MemeLevel } from '@/lib/types'

type FeelLogContextValue = {
  memeLevel: MemeLevel
  /** 화면 아래에 잠깐 보이는 안내 */
  notify: (text: string) => void
}

export const FeelLogContext = createContext<FeelLogContextValue>({
  memeLevel: 'off',
  notify: () => {},
})

export function useFeelLog() {
  return useContext(FeelLogContext)
}
