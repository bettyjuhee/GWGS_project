/**
 * 실제 대화 기록의 자료 모양 (PRD 8번, T1).
 * 화면 시안용 타입은 lib/types.ts에 있고, 화면을 실제 값에 연결하면서 이쪽으로 옮긴다.
 */
import type { MemeLevel } from './types'

export const MEME_LEVELS = ['full', 'mild', 'off'] as const satisfies readonly MemeLevel[]

/** 없음, 힘든 이야기(자살이나 자해 이야기), 지금 위험. 이별이나 괴롭힘은 none이고 밈만 끈다 (D1). */
export const RISK_LEVELS = ['none', 'hard', 'danger'] as const
export type RiskLevel = (typeof RISK_LEVELS)[number]

/** AI가 고르는 표정만 담는다. ‘읽는 중’과 ‘방전’은 화면이 고른다. */
export const AI_FACES = ['listening', 'surprised', 'yar', 'neck'] as const
export type AiFace = (typeof AI_FACES)[number]

/** AI가 답 문장과 함께 넘겨주는 값. null이면 화면이 PRD 8번의 기본값을 쓴다. */
export type AiSignals = {
  memeLevel: MemeLevel
  /** null이면 한 번 더 요청하고, 그래도 null이면 안전 확인 질문을 한다 (D6). */
  risk: RiskLevel | null
  /** null이면 바로 앞의 요약, 그것도 없으면 날짜만 보여준다. */
  summary: string | null
  face: AiFace
  reaction: string | null
  /** null이면 날짜 제목을 쓴다. */
  headline: string | null
}

export type AiReply = { text: string; signals: AiSignals }

/** 값이 비었거나 틀렸을 때의 기본값 (PRD 8번) */
export const DEFAULT_SIGNALS: Readonly<AiSignals> = {
  memeLevel: 'off',
  risk: null,
  summary: null,
  face: 'listening',
  reaction: null,
  headline: null,
}

export type UserTurn = { id: string; from: 'me'; text: string }
export type AiTurn = { id: string; from: 'ai' } & AiReply
export type Turn = UserTurn | AiTurn

export type DayCard = {
  /** null이면 날짜 제목 (P1, D7) */
  headline: string | null
  whatHappened: string
  comfort: string
  advice: string
  action: { text: string; skipped: boolean }
  quote: string
  /** 미리 확인한 노래 목록의 번호. 목록에 없으면 null (P7) */
  song: { id: string; reason: string } | null
}

/**
 * 지금 위험하다고 본 뒤의 안전 확인 상태.
 * unconfirmed인 동안 [다 말했어요]를 숨긴다 (D3). confirmed로 바꾸는 기준은 N1에서 정한다.
 */
export type SafetyState = 'not-needed' | 'unconfirmed' | 'confirmed'

export type Conversation = {
  id: string
  /** 휴대폰 시간 기준 날짜, YYYY-MM-DD */
  date: string
  turns: Turn[]
  summary: string | null
  /** 첫 답을 받기 전에는 null. 한번 off가 되면 이 대화에서는 다시 바뀌지 않는다. */
  memeLevel: MemeLevel | null
  /** 가장 최근의 위험 판단. 첫 답을 받기 전에는 null */
  risk: RiskLevel | null
  /** 한 번이라도 자살이나 자해 이야기를 나눴는지. 마무리 인사(D1), 요약 돌려 적기(H8), 안부 인사(C4)에 쓴다. */
  hadHardTalk: boolean
  safety: SafetyState
  /** 마무리 인사는 대화마다 한 번만 보여준다 (K5). */
  closingShown: boolean
  /** null이면 끝내지 않은 대화라 이어 쓸 수 있다 (H6). */
  card: DayCard | null
}

/** 휴대폰 시간 기준 날짜. toISOString은 UTC라 한국의 아침에 하루 전 날짜가 된다. */
export function toDateKey(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function createConversation(id: string, now: Date): Conversation {
  return {
    id,
    date: toDateKey(now),
    turns: [],
    summary: null,
    memeLevel: null,
    risk: null,
    hadHardTalk: false,
    safety: 'not-needed',
    closingShown: false,
    card: null,
  }
}
