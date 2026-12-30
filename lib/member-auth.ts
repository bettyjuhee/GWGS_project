import { findAccount, type Account } from './member-db'
import { readToken } from './member-http'

/** 로그인하고 이메일까지 확인한 회원만 돌려준다 (M1). 아니면 null */
export async function requireMember(request: Request): Promise<Account | null> {
  const token = readToken(request)
  const account = token ? await findAccount(token) : null
  return account?.verified ? account : null
}
