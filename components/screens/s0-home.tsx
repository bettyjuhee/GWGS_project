'use client'

import { Plus, Trash2 } from 'lucide-react'
import { isHardTalk } from '@/lib/apply-reply'
import type { Conversation } from '@/lib/conversation'
import { longDate, shortDate } from '@/lib/dates'
import { memeCopy } from '@/lib/meme-copy'
import { cn } from '@/lib/utils'
import { useFeelLog } from '../feel-log-context'
import { MemeSticker } from '../meme-sticker'
import { Pillow } from '../pillow'

export type HomeTab = 'talks' | 'cards'

const tabs: { id: HomeTab; label: string }[] = [
  { id: 'talks', label: '대화 목록' },
  { id: 'cards', label: '오늘의 한 장' },
]

const textButton =
  'min-h-11 cursor-pointer rounded-button text-sm font-medium text-muted-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground'

function Welcome() {
  const { memeLevel } = useFeelLog()
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 py-6 text-center">
      <div className="pillow-breathe">
        <Pillow face="listening" size="lg" always />
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold leading-[1.35] tracking-[-0.3px] text-balance text-foreground">
          베개한테만 하는 얘기 있잖아요
        </h2>
        {memeLevel === 'full' && (
          <p className="text-base leading-relaxed text-muted-foreground">{memeCopy.home.playfulSub}</p>
        )}
      </div>
      <p className="text-base leading-relaxed text-foreground">
        아래 <b>+</b> 버튼을 눌러 이야기를 시작해 보세요.
      </p>
    </div>
  )
}

function Entry({
  record,
  tab,
  onOpen,
  onDelete,
}: {
  record: Conversation
  tab: HomeTab
  onOpen: () => void
  onDelete: () => void
}) {
  const { memeLevel } = useFeelLog()
  const { card, date, summary } = record
  // 밈이 꺼진 첫 화면에서는 예전 속보 제목도 숨긴다 (N3).
  const headline = memeLevel === 'full' && record.memeLevel === 'full' ? card?.headline : null
  const isCard = tab === 'cards'
  const title = isCard
    ? headline
      ? `${memeCopy.card.headlineTag} ${headline}`
      : `${longDate(date)}, 오늘의 한 장`
    : (summary ?? `${longDate(date)}에 나눈 이야기`)

  return (
    <li className="flex items-start rounded-card border border-divider bg-surface">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1 rounded-card py-4 pl-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        {(!isCard || headline) && <span className="text-sm font-medium text-muted-foreground">{shortDate(date)}</span>}
        <span className="text-base font-bold leading-relaxed text-foreground">{title}</span>
        {/* 힘든 이야기의 한 장은 날짜만 보여준다 (H8). */}
        {isCard && card && !isHardTalk(record) && (
          <span className="text-sm leading-normal text-muted-foreground">
            해볼 행동: {card.action.skipped ? '오늘은 쉬어요' : card.action.text}
          </span>
        )}
        {!isCard && !card && <span className="text-sm font-bold text-label">이어 쓸 수 있음</span>}
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`${title} 지우기`}
        className="m-1.5 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-soft focus-visible:outline-2 focus-visible:outline-foreground"
      >
        <Trash2 className="size-5" aria-hidden="true" />
      </button>
    </li>
  )
}

export function S0Home({
  records,
  tab,
  onTab,
  onStart,
  onOpen,
  onDelete,
  onDeleteAll,
  onGuestbook,
  onAccount,
}: {
  /** 최근 대화가 앞에 온다. */
  records: Conversation[]
  tab: HomeTab
  onTab: (tab: HomeTab) => void
  onStart: () => void
  onOpen: (record: Conversation) => void
  onDelete: (record: Conversation) => void
  onDeleteAll: () => void
  onGuestbook: () => void
  onAccount: () => void
}) {
  const shown = tab === 'cards' ? records.filter((r) => r.card) : records

  return (
    <>
      <div role="group" aria-label="보기" className="sticky top-14 z-10 flex gap-2 bg-band px-4 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => onTab(t.id)}
            className={cn(
              'min-h-11 flex-1 cursor-pointer rounded-button text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground',
              tab === t.id ? 'bg-action font-bold text-foreground' : 'bg-surface text-muted-foreground',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <main className="flex flex-1 flex-col gap-3 px-4 py-4">
        {records.length === 0 ? (
          <Welcome />
        ) : (
          <>
            {tab === 'cards' && <MemeSticker className="self-start">{memeCopy.home.cardsSticker}</MemeSticker>}
            {shown.length === 0 && (
              <p className="py-6 text-center text-base leading-relaxed text-muted-foreground">
                아직 받은 한 장이 없어요. 이야기를 마치면 여기에 쌓여요.
              </p>
            )}
            <ul className="flex flex-col gap-3">
              {shown.map((r) => (
                <Entry key={r.id} record={r} tab={tab} onOpen={() => onOpen(r)} onDelete={() => onDelete(r)} />
              ))}
            </ul>
          </>
        )}
      </main>

      <div className="sticky bottom-0 z-10 flex min-h-20 items-center justify-between bg-background px-4 pt-2 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="flex gap-5">
          <button type="button" onClick={onGuestbook} className={textButton}>
            방명록
          </button>
          <button type="button" onClick={onAccount} className={textButton}>
            내 계정
          </button>
          {records.length > 0 && (
            <button type="button" onClick={onDeleteAll} className={textButton}>
              전부 지우기
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onStart}
          aria-label="새 이야기 시작하기"
          className="flex size-14 cursor-pointer items-center justify-center rounded-full bg-label text-call-foreground hover:bg-label/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground active:brightness-95"
        >
          <Plus className="size-7" aria-hidden="true" />
        </button>
      </div>
    </>
  )
}
