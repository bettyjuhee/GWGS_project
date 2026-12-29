'use client'

import { memeCopy } from '@/lib/meme-copy'
import { nextDayMessage } from '@/lib/sample-data'
import type { ChatMessage } from '@/lib/types'
import { MessageList, ReadingBubble } from '../chat-bubble'
import { Composer } from '../composer'
import { MemeSticker } from '../meme-sticker'
import { useFeelLog } from '../feel-log-context'

export function S6NextDay({
  extra,
  draft,
  onDraft,
  onSend,
}: {
  extra: ChatMessage[]
  draft: string
  onDraft: (v: string) => void
  onSend: () => void
}) {
  const { memeLevel } = useFeelLog()

  return (
    <>
      <main className="flex flex-1 flex-col gap-3 pb-4" aria-live="polite">
        {memeLevel !== 'off' && (
          <div className="flex flex-col items-center gap-3 bg-sticker px-4 py-6">
            <pre aria-hidden="true" className="font-mono text-base leading-tight text-foreground">
              {memeCopy.s6.sun}
            </pre>
            <p className="text-lg font-bold text-foreground">{memeCopy.s6.nextDay}</p>
          </div>
        )}
        <div className="flex flex-col gap-3 px-4 pt-2">
          <MessageList messages={[nextDayMessage]} />
          <div className="pl-2">
            <MemeSticker>{memeCopy.s6.sticker}</MemeSticker>
          </div>
          {extra.length > 0 && (
            <>
              <MessageList messages={extra} />
              <ReadingBubble />
            </>
          )}
        </div>
      </main>
      <Composer
        placeholder="오늘 이야기를 써 주세요"
        value={draft}
        onChange={onDraft}
        actions={[{ label: '보내기', onClick: onSend, needsText: true }]}
      />
    </>
  )
}
