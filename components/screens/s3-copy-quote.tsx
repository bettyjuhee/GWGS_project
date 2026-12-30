'use client'

import { useState } from 'react'
import { memeCopy } from '@/lib/meme-copy'
import { useFeelLog } from '../feel-log-context'
import { MemeSticker } from '../meme-sticker'
import { PillButton } from '../pill-button'
import { StatusMessage } from '../status-message'

const textStyle =
  'col-start-1 row-start-1 px-4 py-4 text-xl font-bold leading-relaxed whitespace-pre-wrap [overflow-wrap:break-word] [word-break:keep-all]'

export function S3CopyQuote({ quote, onRecords }: { quote: string; onRecords: () => void }) {
  const full = useFeelLog().memeLevel === 'full'
  const [typed, setTyped] = useState('')
  const [done, setDone] = useState(false)

  if (done) {
    return (
      <StatusMessage
        role="status"
        face="yar"
        title={full ? `${memeCopy.copyQuote.done} 한 글자씩 다 썼어요` : '한 글자씩 다 썼어요'}
      >
        {!full && <p className="text-xl font-bold leading-relaxed text-pretty text-foreground">{quote}</p>}
        <PillButton block className="mt-3" onClick={onRecords}>
          기록으로
        </PillButton>
      </StatusMessage>
    )
  }

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 py-5">
      <MemeSticker className="self-start">{memeCopy.copyQuote.sticker}</MemeSticker>

      <div className="grid rounded-card border border-control bg-surface">
        <p aria-hidden="true" className={textStyle}>
          <span className="text-foreground">{quote.slice(0, typed.length)}</span>
          <span className="text-foreground/50">{quote.slice(typed.length)}</span>
        </p>
        <label htmlFor="copy-quote" className="sr-only">
          글귀 따라 쓰기: {quote}
        </label>
        <textarea
          id="copy-quote"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          className={`${textStyle} h-full min-h-32 w-full resize-none rounded-card bg-transparent text-transparent caret-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground focus-visible:outline-solid`}
        />
      </div>

      <p className="text-base leading-relaxed text-muted-foreground">
        너무 잘 쓰지 않아도 돼요.{full && ` ${memeCopy.copyQuote.typoNote}`}
      </p>

      <div className="mt-auto flex gap-2">
        <PillButton variant="outline" className="min-h-13 flex-1" onClick={onRecords}>
          건너뛰기
        </PillButton>
        <PillButton className="min-h-13 flex-1" onClick={() => setDone(true)}>
          다 썼어요
        </PillButton>
      </div>
    </main>
  )
}
