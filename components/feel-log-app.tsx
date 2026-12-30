'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AskError } from '@/lib/ai/ask'
import { applyReply, isHardTalk } from '@/lib/apply-reply'
import { liveBackend, type Backend } from '@/lib/backend'
import { DEFAULT_CLOSING } from '@/lib/closing'
import { createConversation, DEFAULT_SIGNALS, type Conversation } from '@/lib/conversation'
import { longDate } from '@/lib/dates'
import { greet, type Greeting } from '@/lib/greeting'
import { screenInfo } from '@/lib/screen-copy'
import type { MemeLevel, ScreenId } from '@/lib/types'
import { ConfirmDialog } from './confirm-dialog'
import { FeelLogContext } from './feel-log-context'
import { Guestbook } from './guestbook'
import { HelpSheet } from './help-sheet'
import { PhoneShell } from './phone-shell'
import { Intro } from './screens/intro'
import { MemberScreen } from './screens/member'
import { S0Home, type HomeTab } from './screens/s0-home'
import { S1Date, S1Notice, S1Start } from './screens/s1a-start'
import { S1Chat } from './screens/s1b-chat'
import { S1CMaking } from './screens/s1c-making'
import { S1DTrouble, type Trouble } from './screens/s1d-trouble'
import { S2DailyCard } from './screens/s2-daily-card'
import { S3CopyQuote } from './screens/s3-copy-quote'
import { S4Closing } from './screens/s4-closing'
import { TopBar } from './top-bar'

/** 계정에 저장해도 겹치지 않는 번호. randomUUID는 https가 아닌 곳에서 쓸 수 없다. */
const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')

/** 앱이 건넨 시작 인사도 대화에 넣어, AI가 인사에 한 답을 알아듣게 한다. */
function newTalk(greeting: Greeting | null = null): Conversation {
  const talk = createConversation(newId(), new Date())
  if (!greeting) return talk
  return { ...talk, turns: [{ id: newId(), from: 'ai', text: greeting.text, signals: DEFAULT_SIGNALS }] }
}

/** 첫 답을 받기 전이라 밈 단계를 모르면 끈다. */
const levelOf = (c: Conversation): MemeLevel => c.memeLevel ?? 'off'

/** 첫 화면의 밈 단계는 가장 최근 대화를 이어받고, 모르면 끈다 (N2). */
const homeLevel = (records: Conversation[]): MemeLevel => (records[0] ? levelOf(records[0]) : 'full')

const troubles: Partial<Record<ScreenId, Trouble>> = { s1d: 'limit', 's1d-offline': 'offline', 's1d-card': 'card' }

/** 시안에서 원하는 화면부터 보여줄 때만 넘긴다. */
export type AppStart = {
  screen: ScreenId
  level?: MemeLevel
  records?: Conversation[]
  tab?: HomeTab
  talk?: Conversation
  greeting?: Greeting | null
  draft?: string
}

/** 답과 한 장은 AI가 쓰고, 기록은 회원의 계정에 저장한다. backend는 시안에서만 바꾼다. */
export function FeelLogApp({ start, backend = liveBackend }: { start?: AppStart; backend?: Backend }) {
  const { ai, account, records: store } = backend
  const [records, setRecords] = useState<Conversation[]>(start?.records ?? [])
  const [screen, setScreen] = useState<ScreenId>(start?.screen ?? 'intro')
  const [memeLevel, setMemeLevel] = useState<MemeLevel>(start?.level ?? homeLevel(start?.records ?? []))
  const [tab, setTab] = useState<HomeTab>(start?.tab ?? 'talks')
  const [noticeSeen, setNoticeSeen] = useState(false)
  const [greeting, setGreeting] = useState<Greeting | null>(start?.greeting ?? null)
  const [talk, setTalk] = useState<Conversation>(() => start?.talk ?? newTalk())
  const [openId, setOpenId] = useState<string | null>(start?.records?.[0]?.id ?? null)
  const [draft, setDraft] = useState(start?.draft ?? '')
  const [deleting, setDeleting] = useState<Conversation | 'all' | null>(null)
  const [helpOpen, setHelpOpen] = useState(false)
  const [guestbookOpen, setGuestbookOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current)
    },
    [],
  )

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

  /** 화면에 먼저 반영하고 계정에 저장한다. 늦게 보낸 것이 나중에 저장되게 차례로 보낸다. */
  const saving = useRef<Promise<unknown>>(Promise.resolve())
  const save = (record: Conversation) => {
    setRecords((prev) =>
      prev.some((r) => r.id === record.id) ? prev.map((r) => (r.id === record.id ? record : r)) : [record, ...prev],
    )
    saving.current = saving.current.then(async () => {
      if (!(await store.save(record))) notify('기록을 계정에 저장하지 못했어요. 인터넷 연결을 확인해 주세요.')
    })
  }

  /** 로그인한 회원의 기록을 불러온다. 앞 사람의 대화가 남지 않게 모두 바꾼다. */
  const enter = async () => {
    await saving.current
    const loaded = await store.list()
    if (!loaded) return false
    setRecords(loaded)
    setTalk(newTalk())
    setDraft('')
    setGreeting(null)
    setOpenId(null)
    setNoticeSeen(loaded.length > 0)
    setTab('talks')
    show('s0', homeLevel(loaded))
    return true
  }

  const goHome = (next: HomeTab = 'cards') => {
    setTab(next)
    show('s0', homeLevel(records))
  }

  const beginTalk = (next: Greeting | null) => {
    setTalk(newTalk(next))
    setGreeting(next)
    setDraft('')
    show('s1a', next?.memeLevel ?? 'full')
  }
  const askDate = () => (records.length > 0 ? show('s1-date', memeLevel) : beginTalk(null))

  const lastTurn = talk.turns.at(-1)
  const waiting = lastTurn?.from === 'me'

  /** 대화 전체를 AI에 보내고 답을 더한다. 답을 받지 못하면 쓴 글을 입력창에 되돌려 놓는다 (C12, N4). */
  const ask = async (text: string) => {
    if (waiting) return
    const asked: Conversation = { ...talk, turns: [...talk.turns, { id: newId(), from: 'me', text }] }
    setTalk(asked)
    try {
      const next = applyReply(asked, newId(), await ai.reply(asked))
      setTalk(next)
      save(next)
      show('s1b', levelOf(next))
    } catch (error) {
      setTalk(talk)
      setDraft((later) => (later.trim() ? `${text}\n${later}` : text))
      const kind = error instanceof AskError ? error.kind : 'offline'
      if (kind === 'login') {
        notify('로그인이 풀렸어요. 다시 로그인해 주세요.')
        show('member', 'full')
      } else show(kind === 'limit' ? 's1d' : 's1d-offline', levelOf(talk))
    }
  }

  const send = () => {
    const text = draft.trim()
    if (!text || waiting) return
    setDraft('')
    void ask(text)
  }

  const finishTalk = async () => {
    const level = levelOf(talk)
    show('s1c', level)
    try {
      const record: Conversation = { ...talk, ...(await ai.card(talk)) }
      setTalk(record)
      save(record)
      setOpenId(record.id)
      show('s2', level)
    } catch {
      show('s1d-card', level)
    }
  }

  const leaveCard = () => {
    if (open && isHardTalk(open) && !open.closingShown) {
      save({ ...open, closingShown: true })
      show('s4', 'off')
    } else goHome()
  }

  const openRecord = (record: Conversation) => {
    const level = levelOf(record)
    if (record.card) {
      setOpenId(record.id)
      show('s2', level)
      return
    }
    setTalk(record)
    setDraft('')
    show('s1b', level)
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setDeleting(null)
    await saving.current
    if (!(await (deleting === 'all' ? store.clear() : store.remove(deleting.id)))) {
      notify('기록을 지우지 못했어요. 잠시 뒤에 다시 해 주세요.')
      return
    }
    const left = deleting === 'all' ? [] : records.filter((r) => r.id !== deleting.id)
    setRecords(left)
    setMemeLevel(homeLevel(left))
  }

  const goBack =
    screen === 's3'
      ? () => show('s2', memeLevel)
      : screen === 'member'
        ? () => show('intro', memeLevel)
        : screen === 's1b' && !waiting
          ? () => goHome('talks')
          : troubles[screen] && talk.turns.length > 0
            ? () => show('s1b', levelOf(talk))
            : undefined

  const renderScreen = () => {
    const trouble = troubles[screen]
    if (trouble) {
      return (
        <S1DTrouble
          kind={trouble}
          hardTalk={isHardTalk(talk)}
          draft={draft}
          onDraft={setDraft}
          onRetry={() => {
            if (trouble === 'card') return finishTalk()
            show('s1b', levelOf(talk))
            send()
          }}
        />
      )
    }
    switch (screen) {
      case 'intro':
        return <Intro onStart={() => show('member', memeLevel)} />
      case 'member':
        return <MemberScreen account={account} onEnter={enter} onGuestbook={() => setGuestbookOpen(true)} />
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
            onGuestbook={() => setGuestbookOpen(true)}
            onAccount={() => show('member', 'full')}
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
            sentText={waiting ? (lastTurn?.text ?? null) : null}
            onSend={send}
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
              open.card &&
              save({
                ...open,
                card: { ...open.card, action: { ...open.card.action, skipped: !open.card.action.skipped } },
              })
            }
            onCopy={() => show('s3', memeLevel)}
            onRecords={leaveCard}
          />
        ) : null
      case 's3':
        return open?.card ? <S3CopyQuote quote={open.card.quote} onRecords={leaveCard} /> : null
      case 's4':
        return <S4Closing closing={open?.closing ?? DEFAULT_CLOSING} onRecords={() => goHome()} />
      default:
        return (
          <S1Chat
            turns={talk.turns}
            danger={talk.safety === 'unconfirmed'}
            draft={draft}
            onDraft={setDraft}
            onSend={send}
            onDone={finishTalk}
            onChoice={ask}
          />
        )
    }
  }

  // 페이지를 옮기면 상담 기록이 사라지므로, 앱 안에서는 이 상태를 둔 채 방명록만 띄운다.
  if (guestbookOpen) return <Guestbook memeLevel={memeLevel} onBack={() => setGuestbookOpen(false)} />

  return (
    <FeelLogContext.Provider value={ctx}>
      <PhoneShell memeLevel={memeLevel}>
        <div inert={helpOpen || deleting !== null} className="flex flex-1 flex-col">
          {screen !== 'intro' && (
            <TopBar
              title={screenInfo[screen].title}
              onMenu={() => setHelpOpen(true)}
              onBack={goBack}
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
