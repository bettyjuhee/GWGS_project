'use client'

import { memeCopy } from '@/lib/meme-copy'
import { dailyCard, todayDate } from '@/lib/sample-data'
import { cn } from '@/lib/utils'
import { MemeSticker } from '../meme-sticker'
import { PillButton } from '../pill-button'
import { useFeelLog } from '../feel-log-context'

export function S5Records({ onNextDay }: { onNextDay: () => void }) {
  const { memeLevel } = useFeelLog()
  const off = memeLevel === 'off'

  const entries = [
    {
      date: `${todayDate.short} 방금`,
      title: off ? '오늘의 한 장' : `${dailyCard.headline.tag} ${dailyCard.headline.title}`,
      isNew: true,
    },
    ...memeCopy.s5.examples.map((e) => ({
      date: e.date,
      title: off ? '오늘의 한 장' : `${e.tag} ${e.title}`,
      isNew: false,
    })),
  ]

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 py-5">
      <div>
        <MemeSticker>{memeCopy.s5.sticker}</MemeSticker>
      </div>
      <ul className="flex flex-col gap-3">
        {entries.map((e) => (
          <li
            key={e.date}
            className={cn('flex flex-col gap-1 rounded-card border px-4 py-4', e.isNew ? 'border-transparent bg-mine' : 'border-divider bg-surface')}
          >
            <span className="text-sm font-medium text-muted-foreground">{e.date}</span>
            <span className="text-lg font-bold leading-snug text-foreground">{e.title}</span>
          </li>
        ))}
      </ul>
      <p className="text-base leading-relaxed text-muted-foreground">새로고침하면 방금 기록은 사라져요.</p>
      <div className="mt-auto">
        <PillButton block onClick={onNextDay}>
          다음 날 보기
        </PillButton>
      </div>
    </main>
  )
}
