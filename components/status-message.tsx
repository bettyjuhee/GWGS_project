'use client'

import type { ReactNode } from 'react'
import type { PillowFace } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useFeelLog } from './feel-log-context'
import { MemeSticker } from './meme-sticker'
import { Pillow } from './pillow'

/**
 * 기다림, 오류, 완료처럼 한마디를 전하는 화면.
 * 밈 OFF에서는 그림이 빠지므로 흰 카드에 담아 글만 떠 있지 않게 한다.
 */
export function StatusMessage({
  face,
  sticker,
  title,
  role,
  children,
}: {
  face: PillowFace
  sticker?: string
  title: string
  role?: 'status' | 'alert'
  children?: ReactNode
}) {
  const off = useFeelLog().memeLevel === 'off'
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <Pillow face={face} />
      {sticker && <MemeSticker>{sticker}</MemeSticker>}
      <div
        className={cn(
          'flex w-full flex-col items-center gap-3',
          off && 'rounded-card border border-divider bg-surface px-5 py-6',
        )}
      >
        <p role={role} className="text-lg font-bold leading-relaxed text-balance text-foreground">
          {title}
        </p>
        {children}
      </div>
    </main>
  )
}
