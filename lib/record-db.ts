import type { Conversation } from './conversation'
import { connect } from './db'
import { lock, unlock } from './secret-box'

const MAX_RECORDS = 200
/** 버셀은 한 번에 4.5MB까지만 보낼 수 있다. */
const MAX_TOTAL = 3_000_000

const ownerOf = (memberId: string, id: string) => `${memberId}:${id}`

/** 최근 상담부터. 이 회원의 것만 읽는다 (D13). */
export async function listRecords(memberId: string): Promise<Conversation[]> {
  const rows = await connect()`
    select id, data from talk_record where member_id = ${memberId}::bigint
    order by created_at desc limit ${MAX_RECORDS}::int`
  const records: Conversation[] = []
  let total = 0
  for (const row of rows) {
    const text = unlock(String(row.data), ownerOf(memberId, String(row.id)))
    total += Buffer.byteLength(text)
    if (total > MAX_TOTAL) break
    records.push(JSON.parse(text) as Conversation)
  }
  return records
}

export async function saveRecord(memberId: string, record: Conversation): Promise<void> {
  const data = lock(JSON.stringify(record), ownerOf(memberId, record.id))
  await connect()`
    insert into talk_record (member_id, id, data) values (${memberId}::bigint, ${record.id}, ${data})
    on conflict (member_id, id) do update set data = excluded.data, updated_at = now()`
}

/** id가 null이면 이 회원의 기록을 전부 지운다. */
export async function deleteRecords(memberId: string, id: string | null): Promise<void> {
  const sql = connect()
  if (id === null) await sql`delete from talk_record where member_id = ${memberId}::bigint`
  else await sql`delete from talk_record where member_id = ${memberId}::bigint and id = ${id}`
}
