'use client'

import type { ReactNode } from 'react'
import { ExternalLink } from 'lucide-react'
import { memeCopy } from '@/lib/meme-copy'
import { dailyCard, todayDate } from '@/lib/sample-data'
import { cn } from '@/lib/utils'
import { MemeSticker } from '../meme-sticker'
import { PillButton } from '../pill-button'
import { useFeelLog } from '../feel-log-context'

function Card({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn('flex flex-col gap-2 rounded-card border border-divider bg-surface px-4 py-4', className)}>
      <h3 className="text-sm font-bold text-label">{title}</h3>
      {children}
    </section>
  )
}

export function S2DailyCard({
  actionSkipped,
  onToggleSkip,
  onCopy,
  onRecords,
}: {
  actionSkipped: boolean
  onToggleSkip: () => void
  onCopy: () => void
  onRecords: () => void
}) {
  const { memeLevel } = useFeelLog()
  const card = dailyCard

  return (
    <main className="flex flex-1 flex-col gap-3 pb-8">
      {memeLevel === 'off' ? (
        <div className="bg-band px-4 py-6">
          <h2 className="text-2xl font-bold leading-snug text-foreground">{todayDate.long}, 오늘의 한 장</h2>
        </div>
      ) : (
        <div className="flex flex-col gap-2 bg-mine px-4 pt-5 pb-6">
          <span className="self-start rounded-sticker bg-sticker px-2 py-0.5 text-sm font-bold text-foreground">{card.headline.tag}</span>
          <h2 className="text-balance text-[30px] font-extrabold leading-[1.3] tracking-[-0.3px] text-foreground">
            {card.headline.title}
          </h2>
        </div>
      )}

      <div className="flex flex-col gap-3 px-4">
        <Card title="오늘 있었던 일">
          <p className="text-base leading-relaxed text-foreground">{card.summary}</p>
        </Card>
        <Card title="위로">
          <p className="text-base leading-relaxed text-foreground">{card.comfort}</p>
        </Card>
        <Card title="솔직한 조언">
          <p className="text-base leading-relaxed text-foreground">{card.advice}</p>
        </Card>
        <Card title="내일 해볼 행동">
          <div aria-live="polite">
            {actionSkipped ? (
              <p className="text-base font-bold leading-relaxed text-foreground">오늘은 쉬어요</p>
            ) : (
              <>
                <p className="text-base font-bold leading-relaxed text-foreground">{card.action.text}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">{card.action.note}</p>
              </>
            )}
          </div>
          <div className="pt-1">
            <MemeSticker onClick={onToggleSkip} pressed={actionSkipped}>
              {memeCopy.s2.skipAction}
            </MemeSticker>
          </div>
        </Card>
        <section className="relative flex flex-col gap-3 rounded-card bg-mine px-4 pt-4 pb-5">
          <h3 className="text-sm font-bold text-label">글귀</h3>
          <blockquote className="text-pretty text-xl font-bold leading-relaxed text-foreground">
            {card.quote}
          </blockquote>
          <div className="self-end">
            <MemeSticker>{card.reaction}</MemeSticker>
          </div>
        </section>
        <Card title="노래">
          <p className="text-base font-bold leading-relaxed text-foreground">
            {card.song.title} - {card.song.artist}
          </p>
          <p className="text-base leading-relaxed text-muted-foreground">{card.song.reason}</p>
          <span className="inline-flex items-center gap-1 self-start text-base font-medium text-foreground underline underline-offset-4">
            {card.song.linkLabel}
            <ExternalLink className="size-4" aria-hidden="true" />
          </span>
        </Card>
      </div>

      <div className="flex flex-col gap-2 px-4 pt-3">
        <PillButton block onClick={onCopy}>
          글귀 따라 쓰기
        </PillButton>
        <PillButton block variant="outline" onClick={onRecords}>
          기록으로
        </PillButton>
      </div>
    </main>
  )
}
