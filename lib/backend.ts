/** 화면이 부르는 서버를 한곳에 모은다. 시안에서는 정해진 값으로 바꿔 쓴다. */
import { liveAi, type Ai } from './ai/ask'
import type { Conversation } from './conversation'
import type { Member, MemberError } from './member'

const TIMEOUT_MS = 20_000

async function request(url: string, method: string, body?: object): Promise<Response | null> {
  try {
    return await fetch(url, {
      method,
      headers: body && { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch {
    return null
  }
}

export type AccountResult = { member: Member | null } | { error: MemberError }

/** 회원 서버(/api/member 아래)를 부른다. */
export type CallAccount = (path: string, method: string, body?: object) => Promise<AccountResult>

const callAccount: CallAccount = async (path, method, body) => {
  const response = await request(`/api/member${path}`, method, body)
  const result = (await response?.json().catch(() => null)) as AccountResult | null | undefined
  return result && ('member' in result || 'error' in result) ? result : { error: 'unavailable' }
}

/** 계정에 쌓이는 상담 기록. 저장하거나 지우지 못하면 false */
export type RecordStore = {
  /** 불러오지 못하면 null */
  list: () => Promise<Conversation[] | null>
  save: (record: Conversation) => Promise<boolean>
  remove: (id: string) => Promise<boolean>
  clear: () => Promise<boolean>
}

const liveRecords: RecordStore = {
  async list() {
    const response = await request('/api/records', 'GET')
    if (!response?.ok) return null
    const body = (await response.json().catch(() => null)) as { records: Conversation[] } | null
    return body?.records ?? null
  },
  save: async (record) => Boolean((await request('/api/records', 'PUT', record))?.ok),
  remove: async (id) => Boolean((await request(`/api/records?id=${id}`, 'DELETE'))?.ok),
  clear: async () => Boolean((await request('/api/records?all=1', 'DELETE'))?.ok),
}

export type Backend = { ai: Ai; account: CallAccount; records: RecordStore }

export const liveBackend: Backend = { ai: liveAi, account: callAccount, records: liveRecords }
