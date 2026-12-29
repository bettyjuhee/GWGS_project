'use client'

import { memeCopy } from '@/lib/meme-copy'
import { Composer } from '../composer'
import { MemeSticker } from '../meme-sticker'
import { Pillow } from '../pillow'

export function S1DDrained({
  draft,
  onDraft,
  onRetry,
}: {
  draft: string
  onDraft: (v: string) => void
  onRetry: () => void
}) {
  return (
    <>
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-10 text-center">
        <Pillow face="drained" />
        <MemeSticker>{memeCopy.s1d.sticker}</MemeSticker>
        <p role="alert" className="text-pretty text-base leading-relaxed text-foreground">
          지금은 답할 수 없어요. 앱을 쓰는 사람이 함께 쓰는 요청 한도를 다 썼어요. 쓴 글은 그대로 두었어요.
        </p>
      </main>
      <Composer
        placeholder="오늘 무슨 일 있었어요?"
        value={draft}
        onChange={onDraft}
        actions={[{ label: '다시 보내기', onClick: onRetry, needsText: true }]}
      />
    </>
  )
}
