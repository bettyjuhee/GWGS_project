'use client'

import { memeCopy } from '@/lib/meme-copy'
import { MemeSticker } from '../meme-sticker'
import { Pillow } from '../pillow'

export function S1CMaking() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-10 text-center" role="status">
      <Pillow face="reading" />
      <MemeSticker>{memeCopy.s1c.sticker}</MemeSticker>
      <p className="text-pretty text-lg font-bold leading-relaxed text-foreground">
        오늘 이야기를 처음부터 다시 읽고 한 장으로 적는 중이에요 . . .
      </p>
      <p className="text-base leading-relaxed text-muted-foreground">새로고침하면 쓴 글이 사라져요.</p>
    </main>
  )
}
