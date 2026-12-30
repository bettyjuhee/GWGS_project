import { useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { FeelLogApp, type AppStart } from '@/components/feel-log-app'
import { FeelLogContext } from '@/components/feel-log-context'
import { PillButton } from '@/components/pill-button'
import { MemeSticker } from '@/components/meme-sticker'
import { ChatBubble } from '@/components/chat-bubble'
import { Pillow } from '@/components/pillow'
import { screenInfo } from '@/lib/screen-copy'
import type { MemeLevel, PillowFace, ScreenId } from '@/lib/types'
import { greetingStart, hardGreetingStart, hardTrouble, longCard, manyRecords, startOf } from './starts'

declare const __COLORS__: { name: string; hex: string; note: string }[]

function Level({ level, children }: { level: MemeLevel; children: ReactNode }) {
  return <FeelLogContext.Provider value={{ memeLevel: level, notify: () => {} }}>{children}</FeelLogContext.Provider>
}

/** press: 그려진 뒤 대신 누를 버튼의 이름. 창을 연 모습이나 다 쓴 모습을 만든다. */
function Phone({ id, start, level = 'full', name, press }: { id: ScreenId; start?: AppStart; level?: MemeLevel; name?: string; press?: string }) {
  return (
    <figure className="b-figure">
      <figcaption>{name ?? screenInfo[id].label}</figcaption>
      <div inert data-press={press} className="b-phone">
        <FeelLogApp start={start ?? startOf(id, level)} />
      </div>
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
  ['속보 제목 30 / 800', '조장, 혼자 발표 끝까지 완주', { fontSize: 30, fontWeight: 800, lineHeight: 1.3, letterSpacing: -0.3 }],
  ['화면 제목 24 / 700', '베개한테만 하는 얘기 있잖아요', { fontSize: 24, fontWeight: 700, lineHeight: 1.35, letterSpacing: -0.3 }],
  ['글귀 20 / 700', '이미 제 몫을 다한 사람이다.', { fontSize: 20, fontWeight: 700, lineHeight: 1.6 }],
  ['위로 18 / 500', '억울했던 마음까지 말해 줘서 고마워요.', { fontSize: 18, fontWeight: 500, lineHeight: 1.6 }],
  ['본문 16 / 400', '떨리는 목소리로도 넷이 할 일을 끝까지 해냈어요.', { fontSize: 16, lineHeight: 1.6 }],
  ['작은 제목 14 / 700', '해볼 행동', { fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: 'var(--fl-label)' }],
]

function Parts({ level }: { level: MemeLevel }) {
  return (
    <Level level={level}>
      <div inert data-meme={level} className="b-parts bg-background text-foreground">
        <strong>{level === 'full' ? '보통 (full)' : '힘든 이야기 (off)'}</strong>
        <div className="b-row">
          <PillButton>주요 버튼</PillButton>
          <PillButton variant="outline">보조 버튼</PillButton>
          <PillButton variant="call">전화</PillButton>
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
    document.querySelectorAll<HTMLElement>('[data-press]').forEach((p) =>
      [...p.querySelectorAll('button')]
        .find((b) => (b.getAttribute('aria-label') ?? b.textContent)?.startsWith(p.dataset.press!))
        ?.click(),
    )
    window.scrollTo(0, 0)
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

      <Section id="flow" title="2. 기본 흐름 (full)" desc="처음 여는 때부터 한 장을 받고, 다음에 다시 오는 순서예요.">
        <div className="b-phones">
          <Phone id="intro" /><Phone id="member" />
          <Phone id="s0" start={{ screen: 's0' }} name="S0 기록이 없을 때" />
          <Phone id="s1-notice" /><Phone id="s1a" /><Phone id="s1b" /><Phone id="s1c" /><Phone id="s2" />
          <Phone id="s2" start={longCard} name="S2 긴 제목, 조언과 노래가 없을 때" />
          <Phone id="s3" /><Phone id="s3" press="다 썼어요" name="S3 따라 쓰기 완료" />
          <Phone id="s0" name="S0 대화 목록" /><Phone id="s0" start={{ ...startOf('s0', 'full'), tab: 'cards' }} name="S0 오늘의 한 장" />
          <Phone id="s0" press="전부 지우기" name="S0 지우기 전에 묻는 창" />
          <Phone id="s0" start={manyRecords} name="S0 기록이 20개일 때" />
          <Phone id="s1-date" /><Phone id="s1a" start={greetingStart('full')} name="S1-A3 시작 인사" />
          <Phone id="s1d" /><Phone id="s1d-offline" /><Phone id="s1d-card" />
        </div>
      </Section>

      <Section id="hard" title="3. 힘든 이야기 흐름 (off)" desc="자살이나 자해 이야기가 나왔을 때예요. 색과 밈을 빼고 도움받을 곳을 보여줘요.">
        <div className="b-phones">
          <Phone id="s1e" level="off" />
          <Phone id="s1f" level="off" /><Phone id="s1f-safe" level="off" /><Phone id="s4" level="off" />
          <Phone id="s1a" start={hardGreetingStart} name="S1-A3 다시 왔을 때 인사" />
          <Phone id="s1d" start={hardTrouble('s1d')} name="S1-D 힘든 이야기 중 한도 소진" />
          <Phone id="s1d-card" start={hardTrouble('s1d-card')} name="S1-D 힘든 이야기의 한 장을 못 만듦" />
          <Phone id="s1a" level="off" press="메뉴 열기" name="메뉴 도움받을 곳" />
        </div>
      </Section>

      <Section id="off" title="4. 같은 화면의 OFF 모습" desc="진로, 관계, 외로움, 이별 같은 이야기에서는 기본 화면이 이렇게 바뀌어요.">
        <div className="b-phones">
          <Phone id="s0" level="off" name="S0 대화 목록" />
          <Phone id="s0" start={{ ...startOf('s0', 'off'), tab: 'cards' }} name="S0 오늘의 한 장" />
          <Phone id="s1a" start={greetingStart('off')} name="S1-A3 시작 인사" />
          {(['s1b', 's1c', 's2', 's3'] as const).map((id) => <Phone key={id} id={id} level="off" />)}
          <Phone id="s3" level="off" press="다 썼어요" name="S3 따라 쓰기 완료" />
          {(['s1d', 's1d-offline', 's1d-card'] as const).map((id) => <Phone key={id} id={id} level="off" />)}
        </div>
      </Section>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Board />)
