'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { ChatMessage } from '@/lib/types'
import { useFeelLog } from './feel-log-context'
import { MemeSticker } from './meme-sticker'
import { Pillow } from './pillow'

export function ChatBubble({ from, children }: { from: 'me' | 'ai'; children: ReactNode }) {
  const mine = from === 'me'
  return (
    <div className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
      <p
        className={cn(
          'max-w-[85%] rounded-bubble px-4 py-3 text-base leading-relaxed whitespace-pre-wrap text-foreground [overflow-wrap:anywhere]',
          mine ? 'rounded-br-[4px] bg-mine' : 'rounded-bl-[4px] border border-divider bg-surface',
        )}
      >
        <span className="sr-only">{mine ? '나: ' : '필로: '}</span>
        {children}
      </p>
    </div>
  )
}

/** 답이 오기 전에는 밈 단계를 모르므로 그림과 유행어를 넣지 않는다 (C9). */
export function ReadingBubble() {
  return (
    <div className="flex justify-start" role="status">
      <p className="rounded-bubble rounded-bl-[4px] border border-divider bg-surface px-4 py-3 text-base leading-relaxed text-muted-foreground">
        필로가 읽고 있어요 . . .
      </p>
    </div>
  )
}

export function MessageList({ messages }: { messages: ChatMessage[] }) {
  const { memeLevel } = useFeelLog()
  return messages.map((m) => {
    switch (m.from) {
      case 'me':
      case 'ai':
        return (
          <ChatBubble key={m.id} from={m.from}>
            {m.text}
          </ChatBubble>
        )
      case 'note':
        return (
          <p key={m.id} className="self-center text-center text-sm font-medium text-muted-foreground">
            {m.text}
          </p>
        )
      // 밈이 꺼지면 빈 자리도 남기지 않는다.
      case 'sticker':
        return memeLevel === 'full' ? (
          <MemeSticker key={m.id} dashed={m.dashed} className="ml-2 self-start">
            {m.text}
          </MemeSticker>
        ) : null
      case 'pillow':
        return memeLevel === 'full' ? <Pillow key={m.id} face={m.face} size="sm" className="self-start" /> : null
    }
  })
}
