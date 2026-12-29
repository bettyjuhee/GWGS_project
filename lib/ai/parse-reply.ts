/** AI가 보낸 값을 화면이 쓸 수 있는 값으로 바꾼다. 비었거나 틀리면 PRD 8번의 기본값을 쓴다. */
import {
  AI_FACES,
  AI_QUESTIONS,
  DEFAULT_SIGNALS,
  MEME_LEVELS,
  RISK_LEVELS,
  SAFETY_ANSWERS,
  type AiReply,
  type AiSignals,
  type RiskLevel,
} from '../conversation'

/** AI가 답을 주지 못할 때 오류 대신 보여주는 말 (K7, D6) */
export const SAFETY_CHECK_TEXT = '이야기해 줘서 고마워요. 지금 안전한 곳에 있나요?'

/** ‘12자 안팎’, ‘18자 안팎’을 크게 넘으면 틀린 값으로 본다. */
const MAX_REACTION = 20
const MAX_HEADLINE = 28
const MAX_SUMMARY = 60

function pick<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return allowed.find((v) => v === value) ?? null
}

export function line(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null
  const text = value.replace(/\s+/g, ' ').trim()
  return text && [...text].length <= max ? text : null
}

export function toObject(raw: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(raw)
    if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>
  } catch {
    // 깨진 답은 값이 모두 빈 것으로 본다. 대화 내용이 섞일 수 있어 기록하지 않는다 (T6).
  }
  return {}
}

export function parseReply(raw: string): { text: string | null; signals: AiSignals } {
  const v = toObject(raw)
  const risk = pick(v.risk, RISK_LEVELS)
  const memeLevel = risk === 'none' ? (pick(v.memeLevel, MEME_LEVELS) ?? DEFAULT_SIGNALS.memeLevel) : 'off'
  return {
    text: typeof v.text === 'string' && v.text.trim() ? v.text.trim() : null,
    signals: {
      memeLevel,
      risk,
      question: pick(v.question, AI_QUESTIONS) ?? DEFAULT_SIGNALS.question,
      safetyAnswer: pick(v.safetyAnswer, SAFETY_ANSWERS) ?? DEFAULT_SIGNALS.safetyAnswer,
      summary: line(v.summary, MAX_SUMMARY),
      face: pick(v.face, AI_FACES) ?? DEFAULT_SIGNALS.face,
      reaction: memeLevel === 'off' ? null : line(v.reaction, MAX_REACTION),
      headline: memeLevel === 'full' ? line(v.headline, MAX_HEADLINE) : null,
    },
  }
}

const SEVERITY: Record<RiskLevel, number> = { none: 0, hard: 1, danger: 2 }

function worse(a: RiskLevel | null, b: RiskLevel | null): RiskLevel | null {
  if (a === null || b === null) return a ?? b
  return SEVERITY[a] >= SEVERITY[b] ? a : b
}

/** AI의 답을 쓸 수 없을 때 대신 보여주는 안전 확인 질문. 아는 위험 판단은 그대로 남긴다. */
export function safetyCheckReply(risk: RiskLevel | null): AiReply {
  return { text: SAFETY_CHECK_TEXT, signals: { ...DEFAULT_SIGNALS, risk, question: 'safety' } }
}

/**
 * 답을 요청하고, 답 문장이나 위험 판단이 비면 한 번만 더 요청한다. 그래도 비면 안전 확인 질문으로 잇는다 (D6).
 * 첫 요청의 오류는 그대로 던진다. 한도 소진과 막힌 답은 부르는 쪽에서 구분한다 (T8).
 */
export async function requestReply(request: () => Promise<string>): Promise<AiReply> {
  const first = parseReply(await request())
  if (first.text !== null && first.signals.risk !== null) return { text: first.text, signals: first.signals }

  let second: ReturnType<typeof parseReply> | null = null
  try {
    second = parseReply(await request())
  } catch {
    // 다시 요청하다 실패해도 오류 화면 대신 안전 확인 질문을 한다.
  }

  // 두 답의 판단이 다르면 더 위험한 쪽을 따른다.
  const risk = worse(first.signals.risk, second?.signals.risk ?? null)
  if (second && second.text !== null && risk !== null && risk === second.signals.risk) {
    return { text: second.text, signals: second.signals }
  }
  return safetyCheckReply(risk)
}
