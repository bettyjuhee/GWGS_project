import { canSendMail } from '@/lib/mail'
import { issueCode } from '@/lib/member-code'
import { findAccount } from '@/lib/member-db'
import { fail, readToken, reply } from '@/lib/member-http'

/** 이메일 확인 번호를 다시 보낸다. */
export async function POST(request: Request) {
  if (!canSendMail()) return fail('no-mail')
  const token = readToken(request)
  try {
    const account = token ? await findAccount(token) : null
    if (!account) return fail('login')
    if (!account.verified && !(await issueCode(account.id, account.email, 'verify'))) return fail('wait')
    return reply(account)
  } catch {
    return fail('unavailable')
  }
}
