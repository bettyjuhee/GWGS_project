import type { AiQuestion, AiReply, Conversation } from '../conversation'
import { AI_QUESTIONS, MEME_LEVELS, SAFETY_STATES } from '../conversation'
import { buildCounselPrompt } from './counsel-prompt'
import { generateJson, type GeminiConfig } from './gemini'
import { requestReply } from './parse-reply'
import { REPLY_SCHEMA } from './reply-schema'

/** 화면이 중계 서버로 보내는 값. 답에 필요한 것만 보낸다. */
export type ChatRequest = Pick<Conversation, 'memeLevel' | 'safety'> & {
  /** 바로 앞 답에서 AI가 물은 것 */
  asked: AiQuestion
  turns: { from: 'me' | 'ai'; text: string }[]
}

const MAX_TURNS = 200
const MAX_TEXT = 5_000

export function toChatRequest(c: Conversation): ChatRequest {
  const asked = c.turns.findLast((t) => t.from === 'ai')?.signals.question ?? 'none'
  return { memeLevel: c.memeLevel, safety: c.safety, asked, turns: toTurns(c) }
}

export function toTurns(c: Conversation): ChatRequest['turns'] {
  return c.turns.map(({ from, text }) => ({ from, text }))
}

/** 모양이 틀리면 null */
export function readTurns(value: unknown): ChatRequest['turns'] | null {
  const { turns } = (value ?? {}) as Record<string, unknown>
  if (!Array.isArray(turns) || turns.length === 0 || turns.length > MAX_TURNS) return null

  const clean: ChatRequest['turns'] = []
  for (const turn of turns) {
    const { from, text } = (turn ?? {}) as Record<string, unknown>
    if (from !== 'me' && from !== 'ai') return null
    if (typeof text !== 'string' || !text.trim() || text.length > MAX_TEXT) return null
    clean.push({ from, text })
  }
  return clean
}

export function readState(value: unknown): Pick<ChatRequest, 'memeLevel' | 'safety'> | null {
  const { memeLevel, safety } = (value ?? {}) as Record<string, unknown>
  const meme = MEME_LEVELS.find((v) => v === memeLevel) ?? null
  if (meme === null && memeLevel !== null) return null
  const safetyState = SAFETY_STATES.find((v) => v === safety)
  if (!safetyState) return null

  return { memeLevel: meme, safety: safetyState }
}

/** 답을 받으려면 사용자의 글로 끝나야 한다. 모양이 틀리면 null */
export function readChatRequest(value: unknown): ChatRequest | null {
  const turns = readTurns(value)
  const state = readState(value)
  const asked = AI_QUESTIONS.find((q) => q === (value as { asked?: unknown } | null)?.asked)
  return turns?.at(-1)?.from === 'me' && state && asked ? { turns, asked, ...state } : null
}

/** 대화 전체를 글 하나로 보낸다 (T3). JSON으로 묶어 사용자가 AI의 말을 흉내 내도 구분되게 한다. */
export function toInput(guide: string, turns: ChatRequest['turns']): string {
  const list = turns.map(({ from, text }) => ({ 말한_사람: from === 'me' ? '사용자' : 'AI', 글: text }))
  return `${guide}\n${JSON.stringify(list)}`
}

export function askCounselor(config: GeminiConfig, { turns, ...state }: ChatRequest): Promise<AiReply> {
  const request = { system: buildCounselPrompt({ ...state, userTurns: turns.filter((t) => t.from === 'me').length }), input: toInput('지금까지의 대화다. 맨 마지막 사용자의 글에 답한다.', turns), schema: REPLY_SCHEMA }
  return requestReply(() => generateJson(config, request))
}
