/** 화면에서 중계 서버를 부른다. */
import type { AiReply, Conversation } from '../conversation'
import type { CardResult } from './card'
import { toCardRequest, toChatRequest } from './request'

/** limit: 요청 한도를 다 썼다 (C12). offline: 그 밖에 답을 받지 못한 모든 경우 (N4). login: 로그인이 풀렸다. */
export class AskError extends Error {
  constructor(readonly kind: 'limit' | 'offline' | 'login') {
    super(kind)
    this.name = 'AskError'
  }
}

/** 서버의 제한 시간 60초보다 조금 길게 기다린다. */
const TIMEOUT_MS = 65_000

async function post<T>(url: string, body: object): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (response.ok) return (await response.json()) as T
  } catch {
    throw new AskError('offline')
  }
  throw new AskError(response.status === 429 ? 'limit' : response.status === 401 ? 'login' : 'offline')
}

export type Ai = {
  reply: (c: Conversation) => Promise<AiReply>
  card: (c: Conversation) => Promise<CardResult>
}

export const liveAi: Ai = {
  reply: async (c) => (await post<{ reply: AiReply }>('/api/chat', toChatRequest(c))).reply,
  card: (c) => post<CardResult>('/api/card', toCardRequest(c)),
}
