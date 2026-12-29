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

/** 이번 답에서 AI가 물은 것. suicide면 “네 / 아니요 / 모르겠어요” 버튼을 보여준다 (K2). */
export const AI_QUESTIONS = ['none', 'suicide', 'safety'] as const
export type AiQuestion = (typeof AI_QUESTIONS)[number]

/** 지금 안전한지 물은 말에 사용자가 한 답. 분명히 안전하다고 했을 때만 safe다 (N1). */
export const SAFETY_ANSWERS = ['unanswered', 'safe', 'unsafe'] as const
export type SafetyAnswer = (typeof SAFETY_ANSWERS)[number]

/** AI가 답 문장과 함께 넘겨주는 값. null이면 화면이 PRD 8번의 기본값을 쓴다. */
export type AiSignals = {
  memeLevel: MemeLevel
  /** null이면 한 번 더 요청하고, 그래도 null이면 안전 확인 질문을 한다 (D6). */
  risk: RiskLevel | null
  question: AiQuestion
  safetyAnswer: SafetyAnswer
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
  question: 'none',
  safetyAnswer: 'unanswered',
  summary: null,
  face: 'listening',
  reaction: null,
  headline: null,
}

export type UserTurn = { id: string; from: 'me'; text: string }
export type AiTurn = { id: string; from: 'ai' } & AiReply
export type Turn = UserTurn | AiTurn

/** AI가 고르고 유튜브에서 있는 것을 확인한 노래 (P7). 듣는 링크는 lib/song-links.ts가 만든다. */
export type Song = { title: string; artist: string; reason: string; videoId: string }

export type DayCard = {
  /** null이면 날짜 제목 (P1, D7) */
  headline: string | null
  whatHappened: string
  comfort: string
  /** “그냥 들어줘”라고 해서 조언하지 않았으면 null (C7) */
  advice: string | null
  action: { text: string; skipped: boolean }
  quote: string
  /** 들을 수 있는 것을 확인한 곡이 없으면 null (P7) */
  song: Song | null
}

/**
 * 지금 위험하다고 본 뒤의 안전 확인 상태.
 * unconfirmed인 동안 [다 말했어요]를 숨긴다 (D3). 사용자가 안전하다고 답했을 때만 confirmed로 바꾸고(N1),
 * 답하지 않거나 흐리게 답하면 그대로 둔다(N5).
 */
export const SAFETY_STATES = ['not-needed', 'unconfirmed', 'confirmed'] as const
export type SafetyState = (typeof SAFETY_STATES)[number]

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
  /** 한 번이라도 자살이나 자해 이야기를 나눴는지. 판단할 때는 lib/apply-reply.ts의 isHardTalk을 쓴다. */
  hadHardTalk: boolean
  safety: SafetyState
  /** 한 장과 함께 받아 둔 마무리 인사. 힘든 이야기를 나눈 날에만 있다 (K5). */
  closing: string | null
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
    closing: null,
    closingShown: false,
    card: null,
  }
}
