'use client'

import type { ReactNode } from 'react'
import type { DayCard, Song } from '@/lib/conversation'
import { longDate } from '@/lib/dates'
import { memeCopy } from '@/lib/meme-copy'
import { songLinks } from '@/lib/song-links'
import { cn } from '@/lib/utils'
import { useFeelLog } from '../feel-log-context'
import { MemeSticker } from '../meme-sticker'
import { PillButton, PillLink } from '../pill-button'

/** 위로와 글귀는 색을 채워 먼저 읽히게 하고, 나머지는 흰 카드로 둔다. */
function Card({ title, tone, children }: { title: string; tone?: 'comfort' | 'quote'; children: ReactNode }) {
  return (
    <section
      className={cn(
        'flex flex-col gap-2 rounded-card px-4 py-4',
        tone === 'quote' && 'gap-3 bg-mine py-6',
        tone === 'comfort' && 'bg-band py-5',
        !tone && 'border border-divider bg-surface',
      )}
    >
      <h3 className="text-sm font-bold text-label">{title}</h3>
      {children}
    </section>
  )
}

function SongCard({ song }: { song: Song }) {
  const { notify } = useFeelLog()
  return (
    <Card title="노래">
      <p className="text-base font-bold leading-relaxed text-foreground">
        {song.title} - {song.artist}
      </p>
      <p className="text-base leading-relaxed text-muted-foreground">{song.reason}</p>
      <div className="flex flex-wrap gap-2 pt-1">
        {songLinks(song).map(({ name, url }) => (
          <PillLink
            key={name}
            variant="outline"
            href={url}
            target="_blank"
            rel="noreferrer"
            className="px-4"
            onClick={(e) => {
              if (song.videoId) return
              e.preventDefault()
              notify('예시라서 노래가 열리지 않아요.')
            }}
          >
            {name}
          </PillLink>
        ))}
      </div>
    </Card>
  )
}

export function S2DailyCard({
  card,
  date,
  onToggleSkip,
  onCopy,
  onRecords,
}: {
  card: DayCard
  date: string
  onToggleSkip: () => void
  onCopy: () => void
  onRecords: () => void
}) {
  const full = useFeelLog().memeLevel === 'full'
  const { skipped, text: action } = card.action

  return (
    <main className="flex flex-1 flex-col gap-3 pb-8">
      {full && card.headline ? (
        <div className="flex flex-col gap-2 bg-band px-4 pt-3 pb-6">
          <span className="self-start rounded-sticker bg-sticker px-2 py-0.5 text-sm font-bold text-foreground">
            {memeCopy.card.headlineTag}
          </span>
          <h2 className="text-3xl font-extrabold leading-[1.3] tracking-[-0.3px] text-balance text-foreground">
            {card.headline}
          </h2>
        </div>
      ) : (
        <div className="bg-band px-4 pt-3 pb-6">
          <h2 className="text-2xl font-bold leading-[1.35] tracking-[-0.3px] text-foreground">
            {longDate(date)}, 오늘의 한 장
          </h2>
        </div>
      )}

      <div className="flex flex-col gap-3 px-4">
        <Card title="오늘 있었던 일">
          <p className="text-base leading-relaxed text-foreground">{card.whatHappened}</p>
        </Card>
        <Card title="위로" tone="comfort">
          <p className="text-lg font-medium leading-relaxed text-pretty text-foreground">{card.comfort}</p>
        </Card>
        {card.advice && (
          <Card title="솔직한 조언">
            <p className="text-base leading-relaxed text-foreground">{card.advice}</p>
          </Card>
        )}
        <Card title="해볼 행동">
          <div aria-live="polite">
            <p className="text-base font-bold leading-relaxed text-foreground">{skipped ? '오늘은 쉬어요' : action}</p>
            {!skipped && <p className="text-sm leading-normal text-muted-foreground">안 해도 괜찮아요.</p>}
          </div>
          {full ? (
            <MemeSticker onClick={onToggleSkip} pressed={skipped} className="mt-1 self-start">
              {memeCopy.card.skipAction}
            </MemeSticker>
          ) : (
            <PillButton variant="outline" className="mt-1 self-start" onClick={onToggleSkip}>
              {skipped ? '다시 해볼게요' : '오늘은 쉴게요'}
            </PillButton>
          )}
        </Card>
        <Card title="글귀" tone="quote">
          <blockquote className="text-xl font-bold leading-relaxed text-pretty text-foreground">{card.quote}</blockquote>
          <MemeSticker className="self-end">{memeCopy.card.quoteReaction}</MemeSticker>
        </Card>
        {card.song && <SongCard song={card.song} />}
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
