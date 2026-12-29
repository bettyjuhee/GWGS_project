import type { GeminiError } from './gemini'

/**
 * blocked: AI가 답을 막았다. 안전 확인 질문으로 잇는다 (K7).
 * limit: 요청 한도를 다 썼다 (C12).
 * not-configured: API 키가 없거나 틀렸다.
 * unavailable: 인터넷이나 구글 서버의 문제.
 */
export type AiFailure = 'blocked' | 'limit' | 'not-configured' | 'unavailable'

/** https://aistudio.google.com/docs/api-errors 의 ‘생성이 막힌’ 코드 가운데 글에 해당하는 것 */
const BLOCKED_CODES = new Set([
  'safety',
  'jailbreak',
  'prohibited_content',
  'blocklist',
  'content_blocked',
  'recitation',
  'language',
  'spii',
])

const KEY_CODES = new Set(['api_key_invalid', 'authentication', 'unauthenticated', 'permission_denied'])

/** 틀린 키도 막힌 답과 같은 HTTP 400으로 오므로 이유 코드를 먼저 본다 (T8). */
export function classifyFailure({ status, code }: Pick<GeminiError, 'status' | 'code'>): AiFailure {
  const reason = code?.toLowerCase() ?? ''
  if (BLOCKED_CODES.has(reason)) return 'blocked'
  if (status === 429) return 'limit'
  if (KEY_CODES.has(reason) || status === 401 || status === 403) return 'not-configured'
  return 'unavailable'
}
