'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { isHardTalk } from '@/lib/apply-reply'
import { DEFAULT_CLOSING } from '@/lib/closing'
import type { Conversation } from '@/lib/conversation'
import { longDate } from '@/lib/dates'
import { greet, type Greeting } from '@/lib/greeting'
import { conversation, screenInfo, toMessages, toRecord } from '@/lib/sample-data'
import { answerChoice, sampleReply, type SampleTalk } from '@/lib/sample-reply'
import type { ChatMessage, MemeLevel, ScreenId } from '@/lib/types'
import { ConfirmDialog } from './confirm-dialog'
import { FeelLogContext } from './feel-log-context'
import { HelpSheet } from './help-sheet'
import { PhoneShell } from './phone-shell'
import { Intro } from './screens/intro'
import { S0Home, type HomeTab } from './screens/s0-home'
import { S1Date, S1Notice, S1Start } from './screens/s1a-start'
import { S1Chat } from './screens/s1b-chat'
import { S1CMaking } from './screens/s1c-making'
import { S1DTrouble, type Trouble } from './screens/s1d-trouble'
import { S2DailyCard } from './screens/s2-daily-card'
import { S3CopyQuote } from './screens/s3-copy-quote'
import { S4Closing } from './screens/s4-closing'
import { TopBar } from './top-bar'

let seq = 0
const newId = (prefix: string) => `${prefix}-${++seq}`
const mine = (text: string): ChatMessage => ({ id: newId('me'), from: 'me', text })

/** 새 대화는 답을 받기 전까지 밈 단계를 모른다. 예시에서는 가벼운 이야기로 이어진다. */
const newTalk = (): SampleTalk => ({ id: newId('talk'), level: 'full', hard: false, danger: false, messages: [] })

/** 첫 화면의 밈 단계는 가장 최근 대화를 이어받고, 모르면 끈다 (N2). */
const homeLevel = (records: Conversation[]): MemeLevel => (records[0] ? (records[0].memeLevel ?? 'off') : 'full')

const troubles: Partial<Record<ScreenId, Trouble>> = { s1d: 'limit', 's1d-offline': 'offline', 's1d-card': 'card' }

/** 시안에서 원하는 화면부터 보여줄 때만 넘긴다. */
export type AppStart = {
  screen: ScreenId
  level?: MemeLevel
  records?: Conversation[]
  tab?: HomeTab
  talk?: SampleTalk
  greeting?: Greeting | null
  draft?: string
}

/** AI와 저장을 연결하기 전이라 답은 예시이고, 새로고침하면 기록이 사라진다. */
export function FeelLogApp({ start }: { start?: AppStart }) {
  const [records, setRecords] = useState<Conversation[]>(start?.records ?? [])
  const [screen, setScreen] = useState<ScreenId>(start?.screen ?? 'intro')
  const [memeLevel, setMemeLevel] = useState<MemeLevel>(start?.level ?? homeLevel(start?.records ?? []))
  const [tab, setTab] = useState<HomeTab>(start?.tab ?? 'talks')
  const [noticeSeen, setNoticeSeen] = useState(false)
  const [greeting, setGreeting] = useState<Greeting | null>(start?.greeting ?? null)
  const [talk, setTalk] = useState<SampleTalk>(() => start?.talk ?? newTalk())
  const [openId, setOpenId] = useState<string | null>(start?.records?.[0]?.id ?? null)
  const [draft, setDraft] = useState(start?.draft ?? '')
  const [sentText, setSentText] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Conversation | 'all' | null>(null)
  const [helpOpen, setHelpOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const flowTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (flowTimer.current) clearTimeout(flowTimer.current)
      if (toastTimer.current) clearTimeout(toastTimer.current)
    },
    [],
  )

  const later = (ms: number, fn: () => void) => {
    if (flowTimer.current) clearTimeout(flowTimer.current)
    flowTimer.current = setTimeout(fn, ms)
  }

  const show = (next: ScreenId, level: MemeLevel) => {
    setScreen(next)
    setMemeLevel(level)
    window.scrollTo({ top: 0 })
  }

  const notify = useCallback((text: string) => {
    setToast(text)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 5000)
  }, [])
  const closeHelp = useCallback(() => setHelpOpen(false), [])
  const closeConfirm = useCallback(() => setDeleting(null), [])
  const ctx = useMemo(() => ({ memeLevel, notify }), [memeLevel, notify])

  const open = records.find((r) => r.id === openId)
  const patch = (id: string, change: (r: Conversation) => Conversation) =>
    setRecords((prev) => prev.map((r) => (r.id === id ? change(r) : r)))

  const goHome = () => {
    setTab('cards')
    show('s0', homeLevel(records))
  }

  const beginTalk = (next: Greeting | null) => {
    setTalk(newTalk())
    setGreeting(next)
    setSentText(null)
    setDraft('')
    show('s1a', next?.memeLevel ?? 'full')
  }
  const askDate = () => (records.length > 0 ? show('s1-date', memeLevel) : beginTalk(null))

  /** 답을 기다렸다가 예시 답을 붙인다. 한번 꺼진 밈은 이 대화에서 다시 켜지지 않는다. */
  const replyTo = (asked: SampleTalk, reply: (t: SampleTalk) => SampleTalk) => {
    setTalk(asked)
    later(1000, () => {
      const next = reply(asked)
      setTalk(next)
      setMemeLevel(next.level)
    })
  }

  const send = () => {
    const text = draft.trim()
    if (!text) return
    setDraft('')
    replyTo({ ...talk, messages: [...talk.messages, mine(text)] }, (t) => sampleReply(t, text, newId))
  }

  const finishTalk = () => {
    show('s1c', talk.level)
    later(2000, () => {
      const before = records.find((r) => r.id === talk.id)
      const made = toRecord({ ...talk, now: new Date() }, true)
      const record = before ? { ...made, date: before.date, summary: before.summary } : made
      setRecords((prev) => (before ? prev.map((r) => (r.id === record.id ? record : r)) : [record, ...prev]))
      setOpenId(record.id)
      show('s2', talk.level)
    })
  }

  const leaveCard = () => {
    if (open && isHardTalk(open) && !open.closingShown) {
      patch(open.id, (r) => ({ ...r, closingShown: true }))
      show('s4', 'off')
    } else goHome()
  }

  const openRecord = (record: Conversation) => {
    const level = record.memeLevel ?? 'off'
    if (record.card) {
      setOpenId(record.id)
      show('s2', level)
      return
    }
    setTalk({
      id: record.id,
      level,
      hard: isHardTalk(record),
      danger: record.safety === 'unconfirmed',
      messages: toMessages(record.turns),
    })
    setDraft('')
    show('s1b', level)
  }

  const confirmDelete = () => {
    const left = deleting === 'all' ? [] : records.filter((r) => r !== deleting)
    setRecords(left)
    setMemeLevel(homeLevel(left))
    setDeleting(null)
  }

  const renderScreen = () => {
    const trouble = troubles[screen]
    if (trouble) {
      return (
        <S1DTrouble
          kind={trouble}
          hardTalk={talk.hard}
          draft={draft}
          onDraft={setDraft}
          onRetry={() => {
            if (trouble === 'card') return finishTalk()
            show('s1b', talk.level)
            send()
          }}
        />
      )
    }
    switch (screen) {
      case 'intro':
        return <Intro onStart={() => show('s0', memeLevel)} />
      case 's0':
        return (
          <S0Home
            records={records}
            tab={tab}
            onTab={setTab}
            onStart={() => (noticeSeen ? askDate() : show('s1-notice', memeLevel))}
            onOpen={openRecord}
            onDelete={setDeleting}
            onDeleteAll={() => setDeleting('all')}
          />
        )
      case 's1-notice':
        return (
          <S1Notice
            onDone={() => {
              setNoticeSeen(true)
              askDate()
            }}
          />
        )
      case 's1-date':
        return <S1Date lastDate={records[0]?.date ?? ''} onDone={(date) => beginTalk(greet(records, date))} />
      case 's1a':
        return (
          <S1Start
            greeting={greeting}
            draft={draft}
            onDraft={setDraft}
            sentText={sentText}
            onSend={() => {
              const text = draft.trim()
              if (!text || sentText) return
              setSentText(text)
              setDraft('')
              later(1000, () => {
                setTalk({ ...talk, messages: [mine(text), ...conversation.slice(1, -1)] })
                show('s1b', talk.level)
              })
            }}
          />
        )
      case 's1c':
        return <S1CMaking />
      case 's2':
        return open?.card ? (
          <S2DailyCard
            card={open.card}
            date={open.date}
            onToggleSkip={() =>
              patch(open.id, (r) =>
                r.card ? { ...r, card: { ...r.card, action: { ...r.card.action, skipped: !r.card.action.skipped } } } : r,
              )
            }
            onCopy={() => show('s3', memeLevel)}
            onRecords={leaveCard}
          />
        ) : null
      case 's3':
        return open?.card ? <S3CopyQuote quote={open.card.quote} onRecords={leaveCard} /> : null
      case 's4':
        return <S4Closing closing={open?.closing ?? DEFAULT_CLOSING} onRecords={goHome} />
      default:
        return (
          <S1Chat
            messages={talk.messages}
            danger={talk.danger}
            draft={draft}
            onDraft={setDraft}
            onSend={send}
            onDone={finishTalk}
            onChoice={(choice) =>
              replyTo({ ...talk, messages: [...talk.messages, mine(choice)] }, (t) => answerChoice(t, choice, newId))
            }
          />
        )
    }
  }

  return (
    <FeelLogContext.Provider value={ctx}>
      <PhoneShell memeLevel={memeLevel}>
        <div inert={helpOpen || deleting !== null} className="flex flex-1 flex-col">
          {screen !== 'intro' && (
            <TopBar
              title={screenInfo[screen].title}
              onMenu={() => setHelpOpen(true)}
              onBack={screen === 's3' ? () => show('s2', memeLevel) : undefined}
            />
          )}
          <div key={screen} className="screen-in flex flex-1 flex-col">
            {renderScreen()}
          </div>
        </div>
        <HelpSheet open={helpOpen} onClose={closeHelp} />
        {deleting && (
          <ConfirmDialog
            title={
              deleting === 'all'
                ? '모든 기록을 지울까요?'
                : `${longDate(deleting.date)}의 대화와 한 장을 지울까요?`
            }
            confirmLabel={deleting === 'all' ? '전부 지우기' : '지우기'}
            onConfirm={confirmDelete}
            onClose={closeConfirm}
          />
        )}
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed top-16 left-1/2 z-50 w-[calc(100%-32px)] max-w-[398px] -translate-x-1/2"
        >
          {toast && (
            <p className="screen-in rounded-button bg-call px-4 py-3 text-base leading-relaxed text-call-foreground">
              {toast}
            </p>
          )}
        </div>
      </PhoneShell>
    </FeelLogContext.Provider>
  )
}
