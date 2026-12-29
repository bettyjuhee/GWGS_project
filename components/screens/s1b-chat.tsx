'use client'

import { conversation } from '@/lib/sample-data'
import type { ChatMessage } from '@/lib/types'
import { MessageList, ReadingBubble } from '../chat-bubble'
import { Composer } from '../composer'
import { Pillow } from '../pillow'

export function S1BChat({
  extra,
  draft,
  onDraft,
  onSend,
  onDone,
}: {
  extra: ChatMessage[]
  draft: string
  onDraft: (v: string) => void
  onSend: () => void
  onDone: () => void
}) {
  const [first, ...rest] = conversation

  return (
    <>
      <main className="flex flex-1 flex-col gap-3 px-4 py-4" aria-live="polite">
        <MessageList messages={[first]} />
        <MessageList messages={rest.slice(0, 2)} />
        <Pillow face="neck" size="sm" className="self-start" />
        <MessageList messages={[...rest.slice(2), ...extra]} />
        <ReadingBubble />
      </main>
      <Composer
        placeholder="이어서 써 주세요"
        value={draft}
        onChange={onDraft}
        actions={[
          { label: '다 말했어요', onClick: onDone, variant: 'outline' },
          { label: '보내기', onClick: onSend, needsText: true },
        ]}
      />
    </>
  )
}
