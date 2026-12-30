import { readCardRequest, writeCard, type CardResult } from '@/lib/ai/card'
import { readGeminiConfig } from '@/lib/ai/gemini'
import { fail, toFailure } from '@/lib/ai/http'
import { requireMember } from '@/lib/member-auth'

export const maxDuration = 60

/** 끝난 대화를 받아 한 장과 마무리 인사를 돌려준다. 오류는 { error: ApiError }다. 내용은 로그에 남기지 않는다 (T6). */
export async function POST(request: Request) {
  const body = readCardRequest(await request.json().catch(() => null))
  if (!body) return fail('bad-request')

  const member = await requireMember(request).catch(() => 'down' as const)
  if (member === 'down') return fail('unavailable')
  if (!member) return fail('login')

  const config = readGeminiConfig()
  if (!config) return fail('not-configured')

  try {
    return Response.json((await writeCard(config, body)) satisfies CardResult)
  } catch (error) {
    return fail(toFailure(error))
  }
}
