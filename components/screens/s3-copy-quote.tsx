'use client'

import { useState } from 'react'
import { memeCopy } from '@/lib/meme-copy'
import { dailyCard } from '@/lib/sample-data'
import { MemeSticker } from '../meme-sticker'
import { PillButton } from '../pill-button'
import { Pillow } from '../pillow'
import { useFeelLog } from '../feel-log-context'

const textStyle = 'px-4 py-4 text-xl font-bold leading-relaxed whitespace-pre-wrap [word-break:keep-all]'

export function S3CopyQuote({ onRecords }: { onRecords: () => void }) {
  const { memeLevel } = useFeelLog()
  const [typed, setTyped] = useState('')
  const [done, setDone] = useState(false)
  const quote = dailyCard.quote

  if (done) {
    return (
      <main className="screen-in flex flex-1 flex-col items-center justify-center gap-6 px-6 py-10 text-center">
        <Pillow face="yar" />
        <p className="text-xl font-bold leading-relaxed text-foreground" role="status">
          {memeLevel === 'off' ? '한 글자씩 다 썼어요' : `${memeCopy.s3.done} 한 글자씩 다 썼어요`}
        </p>
        <PillButton block onClick={onRecords}>
          기록으로
        </PillButton>
      </main>
    )
  }

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 py-5">
      <div>
        <MemeSticker>{memeCopy.s3.sticker}</MemeSticker>
      </div>

      <div className="grid rounded-card border border-divider bg-surface">
        <p aria-hidden="true" className={`${textStyle} col-start-1 row-start-1`}>
          <span className="text-foreground">{quote.slice(0, typed.length)}</span>
          <span className="text-foreground/30">{quote.slice(typed.length)}</span>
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
          className={`${textStyle} col-start-1 row-start-1 h-full min-h-32 w-full resize-none bg-transparent text-transparent caret-foreground outline-none focus-visible:ring-2 focus-visible:ring-btn-line rounded-card`}
        />
      </div>

      <p className="text-base leading-relaxed text-muted-foreground">
        너무 잘 쓰지 않아도 돼요.{memeLevel !== 'off' && ` ${memeCopy.s3.typoNote}`}
      </p>

      <div className="mt-auto flex gap-2">
        <PillButton variant="outline" className="flex-1" onClick={onRecords}>
          건너뛰기
        </PillButton>
        <PillButton className="flex-1" onClick={() => setDone(true)}>
          다 썼어요
        </PillButton>
      </div>
    </main>
  )
}
