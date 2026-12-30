'use client'

import { memeCopy } from '@/lib/meme-copy'
import { notice } from '@/lib/sample-data'
import { ChatBubble, ReadingBubble } from '../chat-bubble'
import { Composer } from '../composer'
import { Pillow } from '../pillow'
import { useFeelLog } from '../feel-log-context'

export function S1AWelcome({
  draft,
  onDraft,
  sentText,
  onSend,
}: {
  draft: string
  onDraft: (v: string) => void
  sentText: string | null
  onSend: () => void
}) {
  const { memeLevel } = useFeelLog()

  return (
    <>
      <main className="flex flex-1 flex-col gap-6 px-4 py-4">
        <p className="rounded-card border border-divider bg-surface px-4 py-3 text-base leading-relaxed text-muted-foreground">{notice}</p>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-6 text-center">
          <Pillow face="listening" />
          <h2 className="text-balance text-2xl font-bold leading-snug tracking-[-0.3px] text-foreground">
            베개한테만 하는 얘기 있잖아요
          </h2>
          {memeLevel !== 'off' && (
            <p className="text-base leading-relaxed text-muted-foreground">{memeCopy.s1a.playfulSub}</p>
          )}
        </div>
        {sentText && (
          <div className="flex flex-col gap-3">
            <ChatBubble from="me">{sentText}</ChatBubble>
            <ReadingBubble />
          </div>
        )}
      </main>
      <Composer
        placeholder="오늘 무슨 일 있었어요?"
        value={draft}
        onChange={onDraft}
        actions={[{ label: '보내기', onClick: onSend, needsText: true }]}
      />
    </>
  )
}
