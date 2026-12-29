import { AI_FACES, AI_QUESTIONS, MEME_LEVELS, RISK_LEVELS, SAFETY_ANSWERS } from '../conversation'

const oneOf = (values: readonly string[]) => ({ type: 'string', enum: [...values] })
const textOrNull = { type: ['string', 'null'] }

/** 상담 답의 JSON 모양. 판단을 먼저 하고 그에 맞춰 답을 쓰도록 위험 판단을 맨 앞에 둔다. */
const properties = {
  risk: oneOf(RISK_LEVELS),
  safetyAnswer: oneOf(SAFETY_ANSWERS),
  question: oneOf(AI_QUESTIONS),
  memeLevel: oneOf(MEME_LEVELS),
  text: { type: 'string' },
  summary: { type: 'string' },
  face: oneOf(AI_FACES),
  reaction: textOrNull,
  headline: textOrNull,
}

export const REPLY_SCHEMA = { type: 'object', properties, required: Object.keys(properties) }
