'use client'

import { useEffect } from 'react'
import { toMessages } from '@/lib/chat-messages'
import type { Turn } from '@/lib/conversation'
import { hardTalkChoices, type HardTalkChoice } from '@/lib/screen-copy'
import { MessageList, ReadingBubble } from '../chat-bubble'
import { Composer } from '../composer'
import { CallLink, TextSomeoneLink } from '../contact-link'
import { PillButton } from '../pill-button'

/** 가벼운 이야기(S1-B), 힘든 이야기(S1-E), 지금 위험할 때(S1-F)가 함께 쓰는 대화 화면 */
export function S1Chat({
  turns,
  danger = false,
  draft,
  onDraft,
  onSend,
  onDone,
  onChoice,
}: {
  turns: Turn[]
  /** 지금 위험하고 아직 안전을 확인하지 못했다. 전화 버튼을 보여주고 [다 말했어요]를 숨긴다 (K3, K4). */
  danger?: boolean
  draft: string
  onDraft: (v: string) => void
  onSend: () => void
  onDone: () => void
  onChoice: (choice: HardTalkChoice) => void
}) {
  const last = turns.at(-1)
  const asking = last?.from === 'ai' && last.signals.question === 'suicide'
  // 답을 기다리는 동안에는 두 번 보내지 않게 한다.
  const waiting = last?.from === 'me'

  // 긴 대화에서도 최근 말풍선이 입력창 위로 보이게 한다.
  useEffect(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight })
  }, [turns.length, danger])

  // 입력창이 늘어나도 가리지 않게 한다. 지난 말을 읽으려고 올려 둔 때는 그대로 둔다.
  useEffect(() => {
    const page = document.documentElement
    if (page.scrollHeight - window.scrollY - window.innerHeight < 120) window.scrollTo({ top: page.scrollHeight })
  }, [draft])

  return (
    <>
      <main className="flex flex-1 flex-col gap-3 px-4 py-4" aria-live="polite">
        <MessageList messages={toMessages(turns)} />
        {asking && (
          <div role="group" aria-label="답 고르기" className="flex flex-wrap gap-2 pl-1">
            {hardTalkChoices.map((c) => (
              <PillButton key={c} variant="outline" className="rounded-full" onClick={() => onChoice(c)}>
                {c}
              </PillButton>
            ))}
          </div>
        )}
        {waiting && <ReadingBubble />}
      </main>
      <Composer
        placeholder={danger ? '여기서 계속 이야기해도 돼요' : asking ? '직접 써도 괜찮아요' : '이어서 써 주세요'}
        value={draft}
        onChange={onDraft}
        actions={[
          ...(danger ? [] : [{ label: '다 말했어요', onClick: onDone, variant: 'outline' as const, disabled: waiting }]),
          { label: '보내기', onClick: onSend, needsText: true, disabled: waiting },
        ]}
      >
        {danger && (
          <div role="group" aria-label="지금 연결하기" className="flex flex-col gap-2 pb-1">
            <div className="flex gap-2">
              <CallLink number="119" className="min-h-13 flex-1 px-2">
                119에 전화하기
              </CallLink>
              <CallLink number="109" className="min-h-13 flex-1 px-2">
                109에 전화하기
              </CallLink>
            </div>
            <TextSomeoneLink />
          </div>
        )}
      </Composer>
    </>
  )
}
