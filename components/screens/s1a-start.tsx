'use client'

import { useId, useState } from 'react'
import type { Greeting } from '@/lib/greeting'
import { memeCopy } from '@/lib/meme-copy'
import { notice } from '@/lib/screen-copy'
import { ChatBubble, ReadingBubble } from '../chat-bubble'
import { Composer } from '../composer'
import { useFeelLog } from '../feel-log-context'
import { MemeSticker } from '../meme-sticker'
import { PillButton } from '../pill-button'
import { Pillow } from '../pillow'

/** 처음 한 번 나오는 안내문 (C1) */
export function S1Notice({ onDone }: { onDone: () => void }) {
  const [first, ...rest] = notice.split(/(?<=\.) /)
  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6">
      <div className="flex flex-1 flex-col justify-center">
        <div className="flex flex-col gap-3 rounded-card border border-divider bg-surface px-5 py-6">
          <h2 className="text-2xl font-bold leading-[1.35] tracking-[-0.3px] text-foreground">{first}</h2>
          {rest.map((line) => (
            <p key={line} className="text-base leading-relaxed text-foreground">
              {line}
            </p>
          ))}
        </div>
      </div>
      <PillButton block onClick={onDone}>
        알겠어요
      </PillButton>
    </main>
  )
}

/** 마지막으로 대화한 날 (C2). 저장된 날짜를 미리 채운다. */
export function S1Date({ lastDate, onDone }: { lastDate: string; onDone: (date: string | null) => void }) {
  const id = useId()
  const [date, setDate] = useState(lastDate)
  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6">
      <div className="flex flex-1 flex-col justify-center">
        <div className="flex flex-col gap-3 rounded-card border border-divider bg-surface px-5 py-6">
          <label htmlFor={id} className="text-lg font-bold leading-relaxed text-foreground">
            마지막으로 대화한 날을 적어주세요.
          </label>
          <input
            id={id}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="min-h-13 w-full rounded-button border border-control bg-soft px-4 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          />
        </div>
      </div>
      <div className="flex gap-2">
        <PillButton variant="outline" className="min-h-13 flex-1" onClick={() => onDone(null)}>
          건너뛰기
        </PillButton>
        <PillButton className="min-h-13 flex-1" disabled={!date} onClick={() => onDone(date)}>
          확인
        </PillButton>
      </div>
    </main>
  )
}

/** 처음이면 베개가, 다시 왔으면 시작 인사가 맞는다 (C3, C4). */
export function S1Start({
  greeting,
  draft,
  onDraft,
  sentText,
  onSend,
}: {
  greeting: Greeting | null
  draft: string
  onDraft: (v: string) => void
  sentText: string | null
  onSend: () => void
}) {
  const full = useFeelLog().memeLevel === 'full'

  return (
    <>
      <main className="flex flex-1 flex-col gap-6 pb-4" aria-live="polite">
        {greeting ? (
          <>
            {full && (
              <div className="flex flex-col items-center gap-3 bg-band px-4 py-6">
                <img src="/next-day-sun.svg" alt="" width={220} height={140} className="h-auto w-44" />
                <p className="text-lg font-bold text-foreground">{memeCopy.greeting.nextDay}</p>
              </div>
            )}
            <div className="flex flex-col gap-3 px-4 first:pt-4">
              <ChatBubble from="ai">{greeting.text}</ChatBubble>
              {greeting.askedAction && (
                <MemeSticker className="ml-2 self-start">{memeCopy.greeting.sticker}</MemeSticker>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 pt-6 text-center">
            <Pillow face="listening" />
            <h2 className="text-2xl font-bold leading-[1.35] tracking-[-0.3px] text-balance text-foreground">
              오늘 하루, 베개한테 먼저 말해요
            </h2>
            <p className="text-sm leading-normal text-muted-foreground">
              지어낸 고민으로 써 주세요. 진단이나 치료를 대신하지 않아요.
            </p>
          </div>
        )}
        {sentText && (
          <div className="flex flex-col gap-3 px-4">
            <ChatBubble from="me">{sentText}</ChatBubble>
            <ReadingBubble />
          </div>
        )}
      </main>
      <Composer
        placeholder="오늘 무슨 일 있었어요?"
        value={draft}
        onChange={onDraft}
        actions={[{ label: '보내기', onClick: onSend, needsText: true, disabled: sentText !== null }]}
      />
    </>
  )
}
