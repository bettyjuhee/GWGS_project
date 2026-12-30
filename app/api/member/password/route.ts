import { canSendMail } from '@/lib/mail'
import { cleanEmail, isEmail, readCode, readCredentials } from '@/lib/member'
import { requestReset, resetPassword } from '@/lib/member-db'
import { fail, readJson, reply } from '@/lib/member-http'

/** 비밀번호를 바꿀 번호를 메일로 보낸다 (M9). 가입한 이메일인지는 답에 드러내지 않는다. */
export async function POST(request: Request) {
  const { email } = ((await readJson(request)) ?? {}) as { email?: unknown }
  if (typeof email !== 'string' || !isEmail(cleanEmail(email))) return fail('bad-request')
  if (!canSendMail()) return fail('no-mail')
  try {
    await requestReset(cleanEmail(email))
    return reply(null)
  } catch {
    return fail('unavailable')
  }
}

/** 번호를 확인하고 새 비밀번호로 바꾼 뒤 로그인한다. */
export async function PUT(request: Request) {
  const body = await readJson(request)
  const credentials = readCredentials(body)
  const code = readCode(body)
  if (!credentials) return fail('bad-request')
  if (!code) return fail('code')
  try {
    const result = await resetPassword(credentials, code)
    return result === 'code' ? fail('code') : reply(result.member, result.token)
  } catch {
    return fail('unavailable')
  }
}
