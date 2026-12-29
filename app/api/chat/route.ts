import { askCounselor, readChatRequest } from '@/lib/ai/chat'
import { readGeminiConfig } from '@/lib/ai/gemini'

export const maxDuration = 60

const fail = (error: string, status: number) => Response.json({ error }, { status })

/** 대화를 받아 AI의 답을 돌려준다. 대화 내용은 저장하지도, 로그에 남기지도 않는다 (T6). */
export async function POST(request: Request) {
  const chat = readChatRequest(await request.json().catch(() => null))
  if (!chat) return fail('bad-request', 400)

  const config = readGeminiConfig()
  if (!config) return fail('not-configured', 503)

  try {
    return Response.json({ reply: await askCounselor(config, chat) })
  } catch {
    // 막힌 답, 한도 소진, 그 밖의 오류를 나누는 일은 1-5에서 한다 (T8).
    return fail('ai-error', 502)
  }
}
