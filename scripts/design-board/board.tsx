import { useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { FeelLogContext } from '@/components/feel-log-context'
import { HelpSheet } from '@/components/help-sheet'
import { PillButton } from '@/components/pill-button'
import { MemeSticker } from '@/components/meme-sticker'
import { ChatBubble } from '@/components/chat-bubble'
import { Pillow } from '@/components/pillow'
import { TopBar } from '@/components/top-bar'
import { S0Splash } from '@/components/screens/s0-splash'
import { S1AWelcome } from '@/components/screens/s1a-welcome'
import { S1BChat } from '@/components/screens/s1b-chat'
import { S1CMaking } from '@/components/screens/s1c-making'
import { S1DDrained } from '@/components/screens/s1d-drained'
import { S1EHardTalk } from '@/components/screens/s1e-hard-talk'
import { S1FSafety } from '@/components/screens/s1f-safety'
import { S2DailyCard } from '@/components/screens/s2-daily-card'
import { S3CopyQuote } from '@/components/screens/s3-copy-quote'
import { S4Closing } from '@/components/screens/s4-closing'
import { S5Records } from '@/components/screens/s5-records'
import { S6NextDay } from '@/components/screens/s6-next-day'
import { drainedDraft, hardTalk, screenDefaults } from '@/lib/sample-data'
import type { MemeLevel, PillowFace, ScreenId } from '@/lib/types'

declare const __COLORS__: { name: string; hex: string; note: string }[]

const no = () => {}
const input = { draft: '', onDraft: no, onSend: no }

const screens: Record<ScreenId, ReactNode> = {
  s0: <S0Splash onStart={no} />,
  s1a: <S1AWelcome {...input} sentText={null} />,
  s1b: <S1BChat {...input} extra={[]} onDone={no} />,
  s1c: <S1CMaking />,
  s1d: <S1DDrained draft={drainedDraft} onDraft={no} onRetry={no} />,
  s1e: <S1EHardTalk {...input} extra={[]} onDone={no} onChoice={no} />,
  s1f: <S1FSafety {...input} before={[...hardTalk, { id: 'yes', from: 'me', text: '네' }]} extra={[]} />,
  s2: <S2DailyCard actionSkipped={false} onToggleSkip={no} onCopy={no} onRecords={no} />,
  s3: <S3CopyQuote onRecords={no} />,
  s4: <S4Closing onRecords={no} />,
  s5: <S5Records onNextDay={no} />,
  s6: <S6NextDay {...input} extra={[]} />,
}

function Level({ level, children }: { level: MemeLevel; children: ReactNode }) {
  return <FeelLogContext.Provider value={{ memeLevel: level, onCall: no }}>{children}</FeelLogContext.Provider>
}

function Phone({ id, level = 'full', name, done, help }: { id: ScreenId; level?: MemeLevel; name?: string; done?: boolean; help?: boolean }) {
  return (
    <figure className="b-figure">
      <figcaption>{name ?? screenDefaults[id].label}</figcaption>
      <Level level={level}>
        <div inert data-meme={level} data-done={done || undefined} className="b-phone bg-background text-foreground">
          {id !== 's0' && <TopBar title={screenDefaults[id].title} onMenu={no} />}
          <div className="b-screen">{screens[id]}</div>
          {help && <HelpSheet open onClose={no} />}
        </div>
      </Level>
    </figure>
  )
}

function Section({ id, title, desc, children }: { id: string; title: string; desc: string; children: ReactNode }) {
  return (
    <section id={id}>
      <h2>{title}</h2>
      <p className="b-desc">{desc}</p>
      {children}
    </section>
  )
}

const faces: [PillowFace, string][] = [
  ['listening', '듣는 중'], ['surprised', '놀람'], ['yar', '야르'], ['neck', '뒷목'], ['reading', '읽는 중'], ['drained', '방전'],
]
const type: [string, string, React.CSSProperties][] = [
  ['앱 이름 48 / 800', '필로그', { fontSize: 48, fontWeight: 800, lineHeight: 1.2, letterSpacing: -0.3 }],
  ['속보 제목 30 / 800', '조장, 혼자 발표 끝까지 완주', { fontSize: 30, fontWeight: 800, lineHeight: 1.3, letterSpacing: -0.3 }],
  ['화면 제목 24 / 700', '베개한테만 하는 얘기 있잖아요', { fontSize: 24, fontWeight: 700, lineHeight: 1.35, letterSpacing: -0.3 }],
  ['글귀 20 / 700', '이미 제 몫을 다한 사람이다.', { fontSize: 20, fontWeight: 700, lineHeight: 1.6 }],
  ['본문 16 / 400', '떨리는 목소리로도 넷이 할 일을 끝까지 해냈어요.', { fontSize: 16, lineHeight: 1.6 }],
  ['작은 제목 14 / 700', '내일 해볼 행동', { fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: 'var(--fl-label)' }],
]

function Parts({ level }: { level: MemeLevel }) {
  return (
    <Level level={level}>
      <div inert data-meme={level} className="b-parts bg-background text-foreground">
        <strong>{level === 'full' ? '보통 (full)' : '힘든 이야기 (off)'}</strong>
        <div className="b-row">
          <PillButton>주요 버튼</PillButton>
          <PillButton variant="outline">보조 버튼</PillButton>
          <PillButton variant="call">시작 · 전화</PillButton>
          <PillButton variant="outline" className="rounded-full">선택지</PillButton>
        </div>
        <ChatBubble from="ai">그 순간 제일 크게 든 마음은 뭐였어요?</ChatBubble>
        <ChatBubble from="me">억울함이요</ChatBubble>
        {level === 'full' ? <div><MemeSticker>난 여기서 글귀를 써버려</MemeSticker></div> : <span className="b-note">밈 스티커와 필로가 나오지 않아요</span>}
      </div>
    </Level>
  )
}

const sizes = { 작게: 0.55, 보통: 0.8, 실제: 1 }

function Board() {
  const [size, setSize] = useState<keyof typeof sizes>('보통')
  useEffect(() => {
    // ‘다 썼어요’를 누른 뒤의 화면은 버튼을 대신 눌러 만든다.
    document.querySelectorAll('[data-done]').forEach((p) =>
      [...p.querySelectorAll('button')].find((b) => b.textContent === '다 썼어요')?.click(),
    )
  }, [])

  return (
    <div className="b-board" style={{ '--zoom': sizes[size] } as React.CSSProperties}>
      <header className="b-top">
        <h1>필로그 디자인 전체 보기</h1>
        <nav aria-label="바로 가기">
          <a href="#base">디자인 기준</a><a href="#flow">기본 흐름</a><a href="#hard">힘든 이야기</a><a href="#off">OFF 모습</a>
        </nav>
        <div role="group" aria-label="화면 크기" className="b-size">
          {(Object.keys(sizes) as (keyof typeof sizes)[]).map((k) => (
            <button key={k} type="button" aria-pressed={size === k} onClick={() => setSize(k)}>{k}</button>
          ))}
        </div>
      </header>

      <Section id="base" title="1. 디자인 기준" desc="exdesign.md에 정한 색, 글자, 모양이에요.">
        <ul className="b-colors">
          {__COLORS__.map((c) => (
            <li key={c.name}><i style={{ background: c.hex }} /><b>{c.name}</b><code>{c.hex}</code><span>{c.note}</span></li>
          ))}
        </ul>
        <div className="b-base">
          <div className="b-type">
            {type.map(([label, text, style]) => <div key={label}><small>{label}</small><p style={style}>{text}</p></div>)}
          </div>
          <Parts level="full" />
          <Parts level="off" />
        </div>
        <Level level="full">
          <ul className="b-faces">
            {faces.map(([f, label]) => <li key={f}><Pillow face={f} /><span>{label}</span></li>)}
          </ul>
        </Level>
      </Section>

      <Section id="flow" title="2. 기본 흐름 (full)" desc="앱을 열고 이야기한 뒤 한 장을 받고, 다음 날 다시 오는 순서예요.">
        <div className="b-phones">
          <Phone id="s0" /><Phone id="s1a" /><Phone id="s1b" /><Phone id="s1c" /><Phone id="s2" />
          <Phone id="s3" /><Phone id="s3" done name="S3 따라 쓰기 완료" /><Phone id="s5" /><Phone id="s6" />
          <Phone id="s1d" />
        </div>
      </Section>

      <Section id="hard" title="3. 힘든 이야기 흐름 (off)" desc="자살이나 자해 이야기가 나왔을 때예요. 색과 밈을 빼고 도움받을 곳을 보여줘요.">
        <div className="b-phones">
          <Phone id="s1e" level="off" /><Phone id="s1f" level="off" /><Phone id="s4" level="off" />
          <Phone id="s1a" level="off" help name="메뉴 도움받을 곳" />
        </div>
      </Section>

      <Section id="off" title="4. 같은 화면의 OFF 모습" desc="진로, 관계, 외로움, 이별 같은 이야기에서는 기본 화면이 이렇게 바뀌어요.">
        <div className="b-phones">
          {(['s0', 's1a', 's1b', 's1c', 's2', 's3'] as const).map((id) => <Phone key={id} id={id} level="off" />)}
          <Phone id="s3" level="off" done name="S3 따라 쓰기 완료" />
          {(['s5', 's6', 's1d'] as const).map((id) => <Phone key={id} id={id} level="off" />)}
        </div>
      </Section>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Board />)
