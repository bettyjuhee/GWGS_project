import { createHash, randomBytes } from 'node:crypto'
import { connect } from './db'
import type { GuestbookEntry } from './guestbook'

const LIST_SIZE = 50
const MAX_PER_MINUTE = 10

type Row = { id: string; content: string; created_at: Date | string; nickname: string | null; member_id: string | null }

const hashKey = (key: string) => createHash('sha256').update(key).digest('hex')

const toEntry = (row: Row, memberId: string | null): GuestbookEntry => ({
  id: String(row.id),
  content: row.content,
  createdAt: new Date(row.created_at).toISOString(),
  nickname: row.nickname,
  mine: memberId !== null && row.member_id !== null && String(row.member_id) === memberId,
})

/** 최근 글을 최신순으로 읽는다 (G3). */
export async function listEntries(memberId: string | null): Promise<GuestbookEntry[]> {
  const rows = await connect()`
    select g.id, g.content, g.created_at, g.member_id, m.nickname
    from guestbook g left join member m on m.id = g.member_id
    order by g.id desc limit ${LIST_SIZE}::int`
  return (rows as Row[]).map((row) => toEntry(row, memberId))
}

/** 글을 저장한다. 회원이 아니면 memberId가 null이다. 최근 1분에 받은 글이 너무 많으면 저장하지 않고 null (G5). */
export async function addEntry(
  content: string,
  memberId: string | null,
): Promise<{ entry: GuestbookEntry; deleteKey: string | null } | null> {
  // 익명 글만 열쇠를 만든다. 회원의 글은 회원 번호로 확인한다 (G11).
  const deleteKey = memberId === null ? randomBytes(24).toString('base64url') : null
  const rows = await connect()`
    with added as (
      insert into guestbook (content, member_id, delete_hash)
      select ${content}::text, ${memberId}::bigint, ${deleteKey && hashKey(deleteKey)}::text
      where (select count(*) from guestbook where created_at > now() - interval '1 minute') < ${MAX_PER_MINUTE}::int
      returning id, content, created_at, member_id
    )
    select a.id, a.content, a.created_at, a.member_id, m.nickname from added a left join member m on m.id = a.member_id`
  const [row] = rows as Row[]
  return row ? { entry: toEntry(row, memberId), deleteKey } : null
}

/** 쓴 사람만 지운다. 회원은 자기 글, 익명 글은 열쇠를 가진 브라우저다. 지우지 못했으면 false (G11). */
export async function deleteEntry(id: string, memberId: string | null, key: string | null): Promise<boolean> {
  const rows = await connect()`
    delete from guestbook
    where id = ${id}::bigint and (member_id = ${memberId}::bigint or delete_hash = ${key && hashKey(key)}::text)
    returning id`
  return rows.length > 0
}
