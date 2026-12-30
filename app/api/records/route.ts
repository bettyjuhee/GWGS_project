import type { Conversation } from '@/lib/conversation'
import { requireMember } from '@/lib/member-auth'
import { fail, readJson } from '@/lib/member-http'
import { deleteRecords, listRecords, saveRecord } from '@/lib/record-db'
import type { Account } from '@/lib/member-db'

const MAX_SIZE = 1_000_000
const isId = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{32}$/.test(v)

function readRecord(value: unknown): Conversation | null {
  const v = (value ?? {}) as Partial<Conversation>
  if (!isId(v.id) || !/^\d{4}-\d{2}-\d{2}$/.test(String(v.date)) || !Array.isArray(v.turns)) return null
  return JSON.stringify(v).length <= MAX_SIZE ? (v as Conversation) : null
}

/** 로그인한 회원에게만 답한다. 상담 내용은 로그에 남기지 않는다 (T6). */
async function forMember(request: Request, run: (account: Account) => Promise<Response>): Promise<Response> {
  try {
    const account = await requireMember(request)
    return account ? await run(account) : fail('login')
  } catch {
    return fail('unavailable')
  }
}

const ok = (body: object) => Response.json(body, { headers: { 'Cache-Control': 'no-store' } })

export const GET = (request: Request) =>
  forMember(request, async ({ id }) => ok({ records: await listRecords(id) }))

export const PUT = (request: Request) =>
  forMember(request, async ({ id }) => {
    const record = readRecord(await readJson(request))
    if (!record) return fail('bad-request')
    await saveRecord(id, record)
    return ok({ saved: true })
  })

/** ?id=로 하나를, ?all=1로 전부를 지운다. */
export const DELETE = (request: Request) =>
  forMember(request, async (account) => {
    const query = new URL(request.url).searchParams
    const id = query.get('id')
    if (!isId(id) && query.get('all') !== '1') return fail('bad-request')
    await deleteRecords(account.id, isId(id) ? id : null)
    return ok({ deleted: true })
  })
