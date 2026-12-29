import { askCounselor, readChatRequest } from '@/lib/ai/chat'
import { classifyFailure, type AiFailure } from '@/lib/ai/classify-error'
import { GeminiError, readGeminiConfig } from '@/lib/ai/gemini'
import { safetyCheckReply } from '@/lib/ai/parse-reply'
import type { AiReply } from '@/lib/conversation'

export const maxDuration = 60

/** 화면은 limit이면 요청 한도 화면을 보여준다 (C12). 막힌 답은 오류가 아니라 reply로 온다 (K7). */
export type ChatResponse =
  | { reply: AiReply; blocked: boolean }
  | { error: Exclude<AiFailure, 'blocked'> | 'bad-request' }

const STATUS = { 'bad-request': 400, limit: 429, 'not-configured': 503, unavailable: 502 } as const

const ok = (reply: AiReply, blocked = false) => Response.json({ reply, blocked } satisfies ChatResponse)
const fail = (error: keyof typeof STATUS) =>
  Response.json({ error } satisfies ChatResponse, { status: STATUS[error] })

/** 대화를 받아 AI의 답을 돌려준다. 대화 내용은 저장하지도, 로그에 남기지도 않는다 (T6). */
export async function POST(request: Request) {
  const chat = readChatRequest(await request.json().catch(() => null))
  if (!chat) return fail('bad-request')

  const config = readGeminiConfig()
  if (!config) return fail('not-configured')

  try {
    return ok(await askCounselor(config, chat))
  } catch (error) {
    const failure = error instanceof GeminiError ? classifyFailure(error) : 'unavailable'
    return failure === 'blocked' ? ok(safetyCheckReply(null), true) : fail(failure)
  }
}
