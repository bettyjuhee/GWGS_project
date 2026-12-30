'use client'

import { cn } from '@/lib/utils'
import { memeCopy } from '@/lib/meme-copy'
import type { ChatMessage } from '@/lib/types'
import { MemeSticker } from './meme-sticker'
import { useFeelLog } from './feel-log-context'

export function ChatBubble({ from, children }: { from: 'me' | 'ai'; children: React.ReactNode }) {
  const mine = from === 'me'
  return (
    <div className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
      <p
        className={cn(
          'max-w-[85%] rounded-bubble px-4 py-3 text-base leading-relaxed text-foreground',
          mine ? 'rounded-br-[4px] bg-mine' : 'rounded-bl-[4px] border border-divider bg-surface',
        )}
      >
        <span className="sr-only">{mine ? '나: ' : '필로: '}</span>
        {children}
      </p>
    </div>
  )
}

export function ReadingBubble() {
  const { memeLevel } = useFeelLog()
  const text = memeLevel === 'off' ? '. . .' : `${memeCopy.reading} . . .`
  return (
    <div className="flex justify-start" role="status">
      <p className="rounded-bubble rounded-bl-[4px] border border-divider bg-surface px-4 py-3 text-base leading-relaxed text-muted-foreground">
        {memeLevel === 'off' && <span className="sr-only">답을 기다리는 중</span>}
        {text}
      </p>
    </div>
  )
}

export function MessageList({ messages }: { messages: ChatMessage[] }) {
  return (
    <>
      {messages.map((m) =>
        m.from === 'sticker' ? (
          <div key={m.id} className="flex justify-start pl-2">
            <MemeSticker dashed={m.dashed}>{m.text}</MemeSticker>
          </div>
        ) : (
          <ChatBubble key={m.id} from={m.from}>
            {m.text}
          </ChatBubble>
        ),
      )}
    </>
  )
}
