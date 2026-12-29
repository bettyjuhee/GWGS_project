import { DEFAULT_CLOSING } from '../closing'
import type { Conversation, DayCard, Song } from '../conversation'
import { isHardTalk } from '../apply-reply'
import { buildCardPrompt } from './card-prompt'
import { readState, readTurns, toInput, toTurns, type ChatRequest } from './chat'
import { generateJson, GeminiError, type GeminiConfig } from './gemini'
import { line, toObject } from './parse-reply'

export type CardRequest = ChatRequest & { hardTalk: boolean }

/** closing은 자살이나 자해 이야기를 나눈 날에만 있다 (D1). */
export type CardResult = { card: DayCard; closing: string | null }

export function toCardRequest(c: Conversation): CardRequest {
  return { turns: toTurns(c), memeLevel: c.memeLevel, safety: c.safety, hardTalk: isHardTalk(c) }
}

/** 모양이 틀리거나, 아직 안전을 확인하지 못한 대화면 null (D3) */
export function readCardRequest(value: unknown): CardRequest | null {
  const turns = readTurns(value)
  const state = readState(value)
  const hardTalk = (value as { hardTalk?: unknown } | null)?.hardTalk
  if (!turns || !state || typeof hardTalk !== 'boolean' || state.safety === 'unconfirmed') return null
  return { turns, ...state, hardTalk }
}

const text = { type: 'string' }
const properties = {
  whatHappened: text,
  comfort: text,
  advice: { type: ['string', 'null'] },
  action: text,
  quote: text,
  song: {
    type: ['object', 'null'],
    properties: { title: text, artist: text, reason: text },
    required: ['title', 'artist', 'reason'],
  },
  headline: { type: ['string', 'null'] },
  closing: { type: ['string', 'null'] },
}
export const CARD_SCHEMA = { type: 'object', properties, required: Object.keys(properties) }

function readSong(value: unknown): Song | null {
  if (!value || typeof value !== 'object') return null
  const v = value as Record<string, unknown>
  const [title, artist, reason] = [line(v.title, 80), line(v.artist, 80), line(v.reason, 200)]
  return title && artist && reason ? { title, artist, reason } : null
}

/** 꼭 있어야 하는 칸이 비면 null. 노래와 제목은 비어도 된다. */
export function parseCard(raw: string, { memeLevel, hardTalk }: Pick<CardRequest, 'memeLevel' | 'hardTalk'>): CardResult | null {
  const v = toObject(raw)
  const whatHappened = line(v.whatHappened, 600)
  const comfort = line(v.comfort, 600)
  const advice = line(v.advice, 600)
  const action = line(v.action, 80)
  const quote = line(v.quote, 120)
  // 조언은 일부러 비울 수 있으므로(C7), null이라고 밝힌 때만 빈 칸으로 인정한다.
  if (!whatHappened || !comfort || !action || !quote || (!advice && v.advice !== null)) return null

  return {
    card: {
      headline: memeLevel === 'full' && !hardTalk ? line(v.headline, 28) : null,
      whatHappened,
      comfort,
      advice,
      action: { text: action, skipped: false },
      quote,
      song: readSong(v.song),
    },
    closing: hardTalk ? (line(v.closing, 800) ?? DEFAULT_CLOSING) : null,
  }
}

/** 한 장을 요청하고, 칸이 비면 한 번만 더 요청한다. 그래도 비면 지어내지 않고 오류로 알린다. */
export async function writeCard(config: GeminiConfig, request: CardRequest): Promise<CardResult> {
  const body = {
    system: buildCardPrompt(request),
    input: toInput('끝난 대화 전체다. 이 대화를 한 장으로 정리한다.', request.turns),
    schema: CARD_SCHEMA,
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = parseCard(await generateJson(config, body), request)
    if (result) return result
  }
  throw new GeminiError(200, 'empty')
}
