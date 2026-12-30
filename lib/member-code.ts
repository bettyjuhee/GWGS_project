import { randomInt, timingSafeEqual } from 'node:crypto'
import { connect } from './db'
import { sendCode, type CodePurpose } from './mail'
import { hashCode } from './secret-box'

const MAX_ATTEMPTS = 5
const MAX_PER_DAY = 10

const ownerOf = (memberId: string, purpose: CodePurpose) => `${memberId}:${purpose}`

/** 새 번호를 메일로 보낸다. 1분에 한 번, 하루 열 번까지다. 보내지 않았으면 false */
export async function issueCode(memberId: string, email: string, purpose: CodePurpose): Promise<boolean> {
  const code = String(randomInt(1_000_000)).padStart(6, '0')
  const [row] = await connect()`
    insert into member_code as c (member_id, purpose, code_hash, expires_at)
    values (${memberId}::bigint, ${purpose}, ${hashCode(code, ownerOf(memberId, purpose))}, now() + interval '10 minutes')
    on conflict (member_id, purpose) do update set
      code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0, sent_at = now(),
      day_start = case when c.day_start < now() - interval '1 day' then now() else c.day_start end,
      day_count = case when c.day_start < now() - interval '1 day' then 1 else c.day_count + 1 end
    where c.sent_at < now() - interval '1 minute'
      and (c.day_start < now() - interval '1 day' or c.day_count < ${MAX_PER_DAY}::int)
    returning member_id`
  if (!row) return false
  await sendCode(email, code, purpose)
  return true
}

/** 맞으면 번호를 못 쓰게 만들고 true. 다섯 번 틀리면 새 번호를 받아야 한다. */
export async function useCode(memberId: string, code: string, purpose: CodePurpose): Promise<boolean> {
  const sql = connect()
  const [row] = await sql`
    update member_code set attempts = attempts + 1
    where member_id = ${memberId}::bigint and purpose = ${purpose}
      and expires_at > now() and attempts < ${MAX_ATTEMPTS}::int
    returning code_hash`
  if (!row) return false
  const given = Buffer.from(hashCode(code, ownerOf(memberId, purpose)))
  const saved = Buffer.from(String(row.code_hash))
  if (given.length !== saved.length || !timingSafeEqual(given, saved)) return false
  // 하루에 보낸 횟수는 남겨 두고 번호만 끝낸다. 동시에 두 번 쓰지 못하게 한 번만 성공시킨다.
  const [used] = await sql`
    update member_code set expires_at = now()
    where member_id = ${memberId}::bigint and purpose = ${purpose}
      and code_hash = ${String(row.code_hash)} and expires_at > now()
    returning member_id`
  return Boolean(used)
}
