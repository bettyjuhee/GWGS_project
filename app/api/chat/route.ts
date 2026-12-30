import { askCounselor, readChatRequest } from '@/lib/ai/chat'
import { readGeminiConfig } from '@/lib/ai/gemini'
import { fail, toFailure } from '@/lib/ai/http'
import { requireMember } from '@/lib/member-auth'
import { safetyCheckReply } from '@/lib/ai/parse-reply'
import type { AiReply } from '@/lib/conversation'

export const maxDuration = 60

/** 막힌 답은 오류가 아니라 안전 확인 질문으로 온다 (K7). 오류는 { error: ApiError }다. */
export type ChatResponse = { reply: AiReply; blocked: boolean }

const ok = (reply: AiReply, blocked = false) => Response.json({ reply, blocked } satisfies ChatResponse)

/** 대화를 받아 AI의 답을 돌려준다. 대화 내용은 저장하지도, 로그에 남기지도 않는다 (T6). */
export async function POST(request: Request) {
  const chat = readChatRequest(await request.json().catch(() => null))
  if (!chat) return fail('bad-request')

  const member = await requireMember(request).catch(() => 'down' as const)
  if (member === 'down') return fail('unavailable')
  if (!member) return fail('login')

  const config = readGeminiConfig()
  if (!config) return fail('not-configured')

  try {
    return ok(await askCounselor(config, chat))
  } catch (error) {
    const failure = toFailure(error)
    return failure === 'blocked' ? ok(safetyCheckReply(null), true) : fail(failure)
  }
}
