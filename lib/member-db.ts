import { createHash, randomBytes } from 'node:crypto'
import { connect } from './db'
import { canSendMail } from './mail'
import type { Credentials, Member, NewMember } from './member'
import { issueCode, useCode } from './member-code'
import { checkPassword, hashPassword } from './password'

export const SESSION_DAYS = 30
const MAX_SIGNUPS_PER_MINUTE = 20
/** 같은 이메일로 10분 안에 이만큼 틀리면 잠시 막는다. */
const MAX_FAILURES = 10

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export type SignedIn = { member: Member; token: string }
/** 서버에서만 쓰는 회원. id는 화면에 보내지 않는다. */
export type Account = Member & { id: string }

type Row = Record<string, unknown>

const toMember = (row: Row): Member => ({
  email: String(row.email),
  nickname: String(row.nickname),
  verified: row.email_verified_at != null || !canSendMail(),
})

async function openSession(memberId: string): Promise<string> {
  const sql = connect()
  const token = randomBytes(32).toString('base64url')
  await sql`delete from member_session where expires_at < now()`
  await sql`
    insert into member_session (token_hash, member_id, expires_at)
    values (${hashToken(token)}, ${memberId}::bigint, now() + make_interval(days => ${SESSION_DAYS}::int))`
  return token
}

/** 가입하고 확인 번호를 보낸다. 메일을 보내지 못해도 가입은 되고, 화면에서 다시 보낼 수 있다. */
export async function signUp({ email, nickname, password }: NewMember): Promise<SignedIn | 'taken' | 'limit'> {
  const sql = connect()
  const [recent] = await sql`select count(*)::int as n from member where created_at > now() - interval '1 minute'`
  if (Number(recent.n) >= MAX_SIGNUPS_PER_MINUTE) return 'limit'
  const [row] = await sql`
    insert into member (email, nickname, password_hash) values (${email}, ${nickname}, ${await hashPassword(password)})
    on conflict (email) do nothing returning id, email, nickname, email_verified_at`
  if (!row) return 'taken'
  const id = String(row.id)
  if (canSendMail()) await issueCode(id, email, 'verify').catch(() => false)
  return { member: toMember(row), token: await openSession(id) }
}

export async function logIn({ email, password }: Credentials): Promise<SignedIn | 'wrong' | 'limit'> {
  const sql = connect()
  const [row] = await sql`
    select id, email, nickname, email_verified_at, password_hash,
      case when last_failed_at > now() - interval '10 minutes' then failed_count else 0 end as failures
    from member where email = ${email}`
  if (row && Number(row.failures) >= MAX_FAILURES) return 'limit'

  if (!(await checkPassword(password, row ? String(row.password_hash) : null))) {
    if (row) {
      await sql`
        update member set last_failed_at = now(),
          failed_count = case when last_failed_at > now() - interval '10 minutes' then failed_count + 1 else 1 end
        where id = ${row.id}::bigint`
    }
    return 'wrong'
  }
  await sql`update member set failed_count = 0 where id = ${row.id}::bigint`
  return { member: toMember(row), token: await openSession(String(row.id)) }
}

export async function findAccount(token: string): Promise<Account | null> {
  const [row] = await connect()`
    select m.id, m.email, m.nickname, m.email_verified_at
    from member_session s join member m on m.id = s.member_id
    where s.token_hash = ${hashToken(token)} and s.expires_at > now()`
  return row ? { id: String(row.id), ...toMember(row) } : null
}

/** 메일로 받은 번호로 이메일을 확인한다 (M8). */
export async function verifyEmail(account: Account, code: string): Promise<boolean> {
  if (!(await useCode(account.id, code, 'verify'))) return false
  await connect()`update member set email_verified_at = now() where id = ${account.id}::bigint`
  return true
}

/** 가입한 이메일이면 비밀번호를 바꿀 번호를 보낸다. 가입하지 않은 이메일이어도 알리지 않는다. */
export async function requestReset(email: string): Promise<void> {
  const [row] = await connect()`select id from member where email = ${email}`
  if (row) await issueCode(String(row.id), email, 'reset')
}

/** 번호가 맞으면 비밀번호를 바꾸고, 다른 기기의 로그인을 모두 끊는다 (M9). */
export async function resetPassword({ email, password }: Credentials, code: string): Promise<SignedIn | 'code'> {
  const sql = connect()
  const [found] = await sql`select id from member where email = ${email}`
  if (!found || !(await useCode(String(found.id), code, 'reset'))) return 'code'
  const hash = await hashPassword(password)
  await sql`delete from member_session where member_id = ${found.id}::bigint`
  const [row] = await sql`
    update member set password_hash = ${hash}, failed_count = 0,
      email_verified_at = coalesce(email_verified_at, now())
    where id = ${found.id}::bigint returning id, email, nickname, email_verified_at`
  return { member: toMember(row), token: await openSession(String(row.id)) }
}

export async function logOut(token: string): Promise<void> {
  await connect()`delete from member_session where token_hash = ${hashToken(token)}`
}

/** 회원 정보, 상담 기록, 모든 기기의 로그인을 함께 지운다. */
export async function withdraw(token: string): Promise<void> {
  await connect()`
    delete from member where id in
      (select member_id from member_session where token_hash = ${hashToken(token)} and expires_at > now())`
}
