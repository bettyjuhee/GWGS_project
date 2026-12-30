import { readCredentials } from '@/lib/member'
import { logIn, logOut } from '@/lib/member-db'
import { fail, readJson, readToken, reply } from '@/lib/member-http'

/** 로그인 */
export async function POST(request: Request) {
  const credentials = readCredentials(await readJson(request))
  // 가입할 수 없는 모양이면 없는 회원이다.
  if (!credentials) return fail('wrong')
  try {
    const result = await logIn(credentials)
    return typeof result === 'string' ? fail(result) : reply(result.member, result.token)
  } catch {
    return fail('unavailable')
  }
}

/** 로그아웃 */
export async function DELETE(request: Request) {
  const token = readToken(request)
  try {
    if (token) await logOut(token)
    return reply(null, null)
  } catch {
    return fail('unavailable')
  }
}
