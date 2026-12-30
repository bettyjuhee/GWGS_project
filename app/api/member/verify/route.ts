import { readCode } from '@/lib/member'
import { findAccount, verifyEmail } from '@/lib/member-db'
import { fail, readJson, readToken, reply } from '@/lib/member-http'

/** 메일로 받은 번호로 이메일을 확인한다 (M8). */
export async function POST(request: Request) {
  const code = readCode(await readJson(request))
  if (!code) return fail('code')
  const token = readToken(request)
  try {
    const account = token ? await findAccount(token) : null
    if (!account) return fail('login')
    if (!account.verified && !(await verifyEmail(account, code))) return fail('code')
    return reply({ ...account, verified: true })
  } catch {
    return fail('unavailable')
  }
}
