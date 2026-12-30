import type { Member, MemberError } from './member'
import { SESSION_DAYS } from './member-db'

const COOKIE = 'feel_log_session'
const STATUS: Record<MemberError, number> = {
  'bad-request': 400,
  wrong: 401,
  login: 401,
  taken: 409,
  code: 422,
  limit: 429,
  wait: 429,
  'no-mail': 503,
  unavailable: 503,
}

export const fail = (error: MemberError) => Response.json({ error }, { status: STATUS[error] })

export function readToken(request: Request): string | null {
  const found = request.headers.get('cookie')?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([\\w-]{43})(?:;|$)`))
  return found?.[1] ?? null
}

/** JSON이라고 밝힌 요청만 읽는다. 다른 사이트의 양식(form)이 대신 보내지 못하게 한다. */
export async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return null
  return request.json().catch(() => null)
}

/** token이 null이면 쿠키를 지운다. 쿠키는 화면 코드가 읽을 수 없다 (HttpOnly). */
export function reply(member: Member | null, token?: string | null, status = 200): Response {
  const headers = new Headers({ 'Cache-Control': 'no-store' })
  if (token !== undefined) {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
    const age = token ? SESSION_DAYS * 24 * 60 * 60 : 0
    headers.set('Set-Cookie', `${COOKIE}=${token ?? ''}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure}`)
  }
  // 서버에서만 쓰는 id가 섞여 나가지 않게 보낼 값만 고른다.
  const shown = member && { email: member.email, nickname: member.nickname, verified: member.verified }
  return Response.json({ member: shown }, { status, headers })
}
