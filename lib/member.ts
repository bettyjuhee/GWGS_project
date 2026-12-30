/** 화면과 서버가 함께 쓰는 회원 규칙. DB에 닿는 코드는 member-db.ts에만 둔다. */
export const MIN_PASSWORD = 8
export const MAX_PASSWORD = 100
export const MAX_NICKNAME = 20
export const MAX_EMAIL = 254

/** 회원은 이메일로 구분한다. 닉네임은 겹쳐도 된다. verified가 false면 이메일을 먼저 확인해야 한다. */
export type Member = { email: string; nickname: string; verified: boolean }

/**
 * taken: 이미 가입한 이메일. wrong: 이메일이나 비밀번호가 틀림. limit: 너무 많이 시도함.
 * login: 로그인이 필요함. code: 번호가 틀리거나 지남. wait: 방금 보냈거나 하루 횟수를 다 씀. no-mail: 메일을 보낼 계정이 없음.
 */
export type MemberError =
  | 'bad-request'
  | 'taken'
  | 'wrong'
  | 'limit'
  | 'unavailable'
  | 'login'
  | 'code'
  | 'wait'
  | 'no-mail'

export type Credentials = { email: string; password: string }
export type NewMember = Credentials & { nickname: string }

export const cleanEmail = (value: string) => value.trim().toLowerCase()
/** 모양만 본다. 실제로 있는 주소인지는 확인하지 않는다. */
export const isEmail = (value: string) => value.length <= MAX_EMAIL && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value)

export const cleanNickname = (value: string) => value.replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, '').trim()
export const isNickname = (value: string) => value !== '' && [...value].length <= MAX_NICKNAME

export const isPassword = (value: string) => value.length >= MIN_PASSWORD && value.length <= MAX_PASSWORD

/** 모양이 틀리면 null */
export function readCredentials(body: unknown): Credentials | null {
  const { email, password } = (body ?? {}) as Record<string, unknown>
  if (typeof email !== 'string' || typeof password !== 'string') return null
  const address = cleanEmail(email)
  return isEmail(address) && isPassword(password) ? { email: address, password } : null
}

export function readCode(body: unknown): string | null {
  const { code } = (body ?? {}) as Record<string, unknown>
  return typeof code === 'string' && /^\d{6}$/.test(code.trim()) ? code.trim() : null
}

/** 가입할 때 받는 값. 만 18세 이상인지와 기록 저장에 모두 답하지 않았으면 null (M4) */
export function readNewMember(body: unknown): NewMember | null {
  const credentials = readCredentials(body)
  const { nickname, adult, agree } = (body ?? {}) as Record<string, unknown>
  if (!credentials || typeof nickname !== 'string' || adult !== true || agree !== true) return null
  const name = cleanNickname(nickname)
  return isNickname(name) ? { ...credentials, nickname: name } : null
}
