import { readNewMember } from '@/lib/member'
import { findAccount, signUp, withdraw } from '@/lib/member-db'
import { fail, readJson, readToken, reply } from '@/lib/member-http'

/** 지금 로그인한 회원. 로그인하지 않았으면 null */
export async function GET(request: Request) {
  const token = readToken(request)
  try {
    return reply(token ? await findAccount(token) : null)
  } catch {
    return fail('unavailable')
  }
}

/** 회원가입. 이메일, 닉네임, 비밀번호는 로그에 남기지 않는다 (M3). */
export async function POST(request: Request) {
  const member = readNewMember(await readJson(request))
  if (!member) return fail('bad-request')
  try {
    const result = await signUp(member)
    return typeof result === 'string' ? fail(result) : reply(result.member, result.token, 201)
  } catch {
    return fail('unavailable')
  }
}

/** 회원 탈퇴 */
export async function DELETE(request: Request) {
  const token = readToken(request)
  try {
    if (token) await withdraw(token)
    return reply(null, null)
  } catch {
    return fail('unavailable')
  }
}
