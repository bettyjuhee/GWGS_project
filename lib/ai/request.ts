/** 화면이 중계 서버로 보내는 값. 화면에서도 쓰므로 지시문이나 서버 코드를 가져오지 않는다. */
import { isHardTalk } from '../apply-reply'
import type { AiQuestion, Conversation } from '../conversation'

export const MAX_TEXT = 5_000

/** 답에 필요한 것만 보낸다. */
export type ChatRequest = Pick<Conversation, 'memeLevel' | 'safety'> & {
  /** 바로 앞 답에서 AI가 물은 것 */
  asked: AiQuestion
  turns: { from: 'me' | 'ai'; text: string }[]
}

export type CardRequest = Omit<ChatRequest, 'asked'> & { hardTalk: boolean }

export function toTurns(c: Conversation): ChatRequest['turns'] {
  return c.turns.map(({ from, text }) => ({ from, text }))
}

export function toChatRequest(c: Conversation): ChatRequest {
  const asked = c.turns.findLast((t) => t.from === 'ai')?.signals.question ?? 'none'
  return { memeLevel: c.memeLevel, safety: c.safety, asked, turns: toTurns(c) }
}

export function toCardRequest(c: Conversation): CardRequest {
  return { turns: toTurns(c), memeLevel: c.memeLevel, safety: c.safety, hardTalk: isHardTalk(c) }
}
