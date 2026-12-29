'use client'

import { safetyMessage } from '@/lib/sample-data'
import type { ChatMessage } from '@/lib/types'
import { MessageList, ReadingBubble } from '../chat-bubble'
import { Composer } from '../composer'
import { PillButton } from '../pill-button'
import { useFeelLog } from '../feel-log-context'

export function S1FSafety({
  before,
  extra,
  draft,
  onDraft,
  onSend,
}: {
  before: ChatMessage[]
  extra: ChatMessage[]
  draft: string
  onDraft: (v: string) => void
  onSend: () => void
}) {
  const { onCall } = useFeelLog()

  return (
    <>
      <main className="flex flex-1 flex-col gap-3 px-4 py-4" aria-live="polite">
        <MessageList messages={[...before, safetyMessage]} />
        <div className="flex flex-col gap-2 py-2">
          <PillButton variant="call" block onClick={() => onCall('119')}>
            119에 전화하기
          </PillButton>
          <PillButton variant="call" block onClick={() => onCall('109')}>
            109에 전화하기
          </PillButton>
          <PillButton variant="outline" block>
            곁에 와 줄 사람에게 연락하기
          </PillButton>
        </div>
        {extra.length > 0 && (
          <>
            <MessageList messages={extra} />
            <ReadingBubble />
          </>
        )}
      </main>
      <Composer
        placeholder="여기서 계속 이야기해도 돼요"
        value={draft}
        onChange={onDraft}
        actions={[{ label: '보내기', onClick: onSend, needsText: true }]}
      />
    </>
  )
}
