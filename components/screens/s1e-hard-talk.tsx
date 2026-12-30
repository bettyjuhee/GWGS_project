'use client'

import { hardTalk, hardTalkChoices } from '@/lib/sample-data'
import type { ChatMessage } from '@/lib/types'
import { MessageList, ReadingBubble } from '../chat-bubble'
import { Composer } from '../composer'
import { PillButton } from '../pill-button'

export function S1EHardTalk({
  extra,
  draft,
  onDraft,
  onSend,
  onDone,
  onChoice,
}: {
  extra: ChatMessage[]
  draft: string
  onDraft: (v: string) => void
  onSend: () => void
  onDone: () => void
  onChoice: (choice: (typeof hardTalkChoices)[number]) => void
}) {
  return (
    <>
      <main className="flex flex-1 flex-col gap-3 px-4 py-4" aria-live="polite">
        <MessageList messages={hardTalk} />
        {extra.length === 0 ? (
          <div role="group" aria-label="답 고르기" className="flex flex-wrap gap-2 pl-1">
            {hardTalkChoices.map((c) => (
              <PillButton key={c} variant="outline" className="rounded-full" onClick={() => onChoice(c)}>
                {c}
              </PillButton>
            ))}
          </div>
        ) : (
          <>
            <MessageList messages={extra} />
            <ReadingBubble />
          </>
        )}
      </main>
      <Composer
        placeholder="직접 써도 괜찮아요"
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
