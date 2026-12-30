'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import { callNotice, drainedDraft, hardTalk, screenDefaults } from '@/lib/sample-data'
import type { ChatMessage, MemeLevel, ScreenId } from '@/lib/types'
import { FeelLogContext } from './feel-log-context'
import { HelpSheet } from './help-sheet'
import { PhoneShell } from './phone-shell'
import { PreviewBar, type PreviewTarget } from './preview-bar'
import { TopBar } from './top-bar'
import { S0Splash } from './screens/s0-splash'
import { S1AWelcome } from './screens/s1a-welcome'
import { S1BChat } from './screens/s1b-chat'
import { S1CMaking } from './screens/s1c-making'
import { S1DDrained } from './screens/s1d-drained'
import { S1EHardTalk } from './screens/s1e-hard-talk'
import { S1FSafety } from './screens/s1f-safety'
import { S2DailyCard } from './screens/s2-daily-card'
import { S3CopyQuote } from './screens/s3-copy-quote'
import { S4Closing } from './screens/s4-closing'
import { S5Records } from './screens/s5-records'
import { S6NextDay } from './screens/s6-next-day'

let messageSeq = 0
const mine = (text: string): ChatMessage => ({ id: `me-${++messageSeq}`, from: 'me', text })

export function FeelLogApp() {
  const [screen, setScreen] = useState<ScreenId>('s0')
  const [memeLevel, setMemeLevel] = useState<MemeLevel>(screenDefaults.s0.memeLevel)
  const [offLocked, setOffLocked] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [extra, setExtra] = useState<ChatMessage[]>([])
  const [s1aSent, setS1aSent] = useState<string | null>(null)
  const [s1fBefore, setS1fBefore] = useState<ChatMessage[]>([])
  const [actionSkipped, setActionSkipped] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const flowTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearFlowTimer = () => {
    if (flowTimer.current) clearTimeout(flowTimer.current)
    flowTimer.current = null
  }

  const show = (next: ScreenId, level: MemeLevel, nextDraft = '') => {
    setScreen(next)
    setMemeLevel(level)
    setDraft(nextDraft)
    setExtra([])
    setS1aSent(null)
    if (next !== 's2') setActionSkipped(false)
    window.scrollTo({ top: 0 })
  }

  /** 앱 안 흐름 이동: 한번 off가 되면 새로고침 전까지 off를 유지한다. */
  const goTo = (next: ScreenId, nextDraft = '') => {
    const level = offLocked || screenDefaults[next].memeLevel === 'off' ? 'off' : screenDefaults[next].memeLevel
    if (level === 'off') setOffLocked(true)
    show(next, level, next === 's1d' && !nextDraft ? drainedDraft : nextDraft)
  }

  const later = (ms: number, fn: () => void) => {
    clearFlowTimer()
    flowTimer.current = setTimeout(fn, ms)
  }

  const append = () => {
    if (!draft.trim()) return
    setExtra((prev) => [...prev, mine(draft.trim())])
    setDraft('')
  }

  const finishTalk = () => {
    goTo('s1c')
    later(2000, () => goTo('s2'))
  }

  const goRecords = () => goTo(memeLevel === 'off' ? 's4' : 's5')

  const onCall = useCallback(() => {
    setToast(callNotice)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 5000)
  }, [])

  const ctx = useMemo(() => ({ memeLevel, onCall }), [memeLevel, onCall])

  const previewTarget = (target: PreviewTarget) => {
    clearFlowTimer()
    if (target === 'help') {
      setHelpOpen(true)
      return
    }
    setHelpOpen(false)
    setOffLocked(screenDefaults[target].memeLevel === 'off')
    setS1fBefore([])
    show(target, screenDefaults[target].memeLevel, target === 's1d' ? drainedDraft : '')
  }

  const previewLevel = (level: MemeLevel) => {
    setMemeLevel(level)
    setOffLocked(level === 'off')
  }

  const closeHelp = useCallback(() => setHelpOpen(false), [])

  const renderScreen = () => {
    switch (screen) {
      case 's0':
        return <S0Splash onStart={() => goTo('s1a')} />
      case 's1a':
        return (
          <S1AWelcome
            draft={draft}
            onDraft={setDraft}
            sentText={s1aSent}
            onSend={() => {
              if (!draft.trim()) return
              setS1aSent(draft.trim())
              setDraft('')
              later(1000, () => goTo('s1b'))
            }}
          />
        )
      case 's1b':
        return <S1BChat extra={extra} draft={draft} onDraft={setDraft} onSend={append} onDone={finishTalk} />
      case 's1c':
        return <S1CMaking />
      case 's1d':
        return <S1DDrained draft={draft} onDraft={setDraft} onRetry={() => goTo('s1b')} />
      case 's1e':
        return (
          <S1EHardTalk
            extra={extra}
            draft={draft}
            onDraft={setDraft}
            onSend={append}
            onDone={finishTalk}
            onChoice={(choice) => {
              if (choice === '네') {
                setS1fBefore([...hardTalk, mine(choice)])
                goTo('s1f')
              } else {
                setExtra((prev) => [...prev, mine(choice)])
              }
            }}
          />
        )
      case 's1f':
        return <S1FSafety before={s1fBefore} extra={extra} draft={draft} onDraft={setDraft} onSend={append} />
      case 's2':
        return (
          <S2DailyCard
            actionSkipped={actionSkipped}
            onToggleSkip={() => setActionSkipped((v) => !v)}
            onCopy={() => goTo('s3')}
            onRecords={goRecords}
          />
        )
      case 's3':
        return <S3CopyQuote onRecords={goRecords} />
      case 's4':
        return <S4Closing onRecords={() => goTo('s5')} />
      case 's5':
        return <S5Records onNextDay={() => goTo('s6')} />
      case 's6':
        return <S6NextDay extra={extra} draft={draft} onDraft={setDraft} onSend={append} />
    }
  }

  return (
    <FeelLogContext.Provider value={ctx}>
      <PreviewBar
        target={helpOpen ? 'help' : screen}
        memeLevel={memeLevel}
        onTarget={previewTarget}
        onMemeLevel={previewLevel}
      />
      <PhoneShell memeLevel={memeLevel}>
        {screen !== 's0' && <TopBar title={screenDefaults[screen].title} onMenu={() => setHelpOpen(true)} />}
        <div key={screen} className="screen-in flex flex-1 flex-col">
          {renderScreen()}
        </div>
        <HelpSheet open={helpOpen} onClose={closeHelp} />
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-28 left-1/2 z-50 w-[calc(100%-32px)] max-w-[398px] -translate-x-1/2"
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
