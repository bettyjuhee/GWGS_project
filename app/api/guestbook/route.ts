import { readContent, type GuestbookError } from '@/lib/guestbook'
import { addEntry, deleteEntry, listEntries } from '@/lib/guestbook-db'
import { requireMember } from '@/lib/member-auth'

const STATUS: Record<GuestbookError, number> = { 'bad-request': 400, 'not-yours': 403, limit: 429, unavailable: 503 }

const fail = (error: GuestbookError) => Response.json({ error }, { status: STATUS[error] })

/** 누구나 볼 수 있는 최근 글. me는 지금 보는 회원의 닉네임이고, 회원이 아니면 null이다. */
export async function GET(request: Request) {
  try {
    const member = await requireMember(request)
    const entries = await listEntries(member?.id ?? null)
    return Response.json({ entries, me: member?.nickname ?? null }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return fail('unavailable')
  }
}

/** 누구나 글을 남긴다. 회원이면 닉네임, 아니면 ‘익명’으로 보인다 (G1, G10). 글 내용은 로그에 남기지 않는다 (G8). */
export async function POST(request: Request) {
  const content = readContent(await request.json().catch(() => null))
  if (!content) return fail('bad-request')
  try {
    const member = await requireMember(request)
    const added = await addEntry(content, member?.id ?? null)
    return added ? Response.json(added, { status: 201 }) : fail('limit')
  } catch {
    return fail('unavailable')
  }
}

/** 쓴 사람이 자기 글을 지운다 (G11). */
export async function DELETE(request: Request) {
  const { id, key } = ((await request.json().catch(() => null)) ?? {}) as { id?: unknown; key?: unknown }
  if (typeof id !== 'string' || !/^\d{1,18}$/.test(id)) return fail('bad-request')
  try {
    const member = await requireMember(request)
    const deleted = await deleteEntry(id, member?.id ?? null, typeof key === 'string' && key ? key : null)
    return deleted ? Response.json({ deleted: true }) : fail('not-yours')
  } catch {
    return fail('unavailable')
  }
}
