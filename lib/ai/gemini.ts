/**
 * 제미나이 호출. 서버에서만 쓴다 (T5).
 * 형식: https://aistudio.google.com/docs/interactions-overview (2026-12-29 확인)
 */
const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'

/** 위기 시험 결과로 골랐다 (docs/ai-test-log.md). GEMINI_MODEL로 바꿀 수 있고, 바꾸면 위기 시험을 다시 돌린다 (T7). */
const DEFAULT_MODEL = 'gemini-3.5-flash-lite'

/** 값이 비어 한 번 더 요청해도 app/api/chat의 제한 시간 60초를 넘지 않는 길이 */
const TIMEOUT_MS = 25_000

/** 무료 모델은 붐비면 503을 자주 보낸다. 잠시 뒤 한 번만 다시 보낸다. */
const BUSY_RETRY_MS = 1_000

export type GeminiConfig = { apiKey: string; model: string }

/** 키가 없으면 null */
export function readGeminiConfig(env: Record<string, string | undefined> = process.env): GeminiConfig | null {
  const apiKey = env.GEMINI_API_KEY?.trim()
  return apiKey ? { apiKey, model: env.GEMINI_MODEL?.trim() || DEFAULT_MODEL } : null
}

/** 구글의 오류. 안내 문장에는 사용자의 글이 섞일 수 있어 상태와 이유 코드만 담는다 (T6). */
export class GeminiError extends Error {
  constructor(
    readonly status: number | null,
    readonly code: string | null,
  ) {
    super(`Gemini request failed (${status ?? 'no response'}, ${code ?? 'unknown'})`)
    this.name = 'GeminiError'
  }
}

type GeminiRequest = { system: string; input: string; schema: object }

type InteractionBody = {
  status?: string
  steps?: { type?: string; content?: { type?: string; text?: string }[] }[]
  error?: unknown
  errors?: unknown[]
}

/**
 * 이유 코드를 찾는다. 구글은 두 가지 모양으로 보낸다.
 * 막힌 답: { error: { code: "safety" } }, 틀린 키: [{ error: { code: 400, details: [{ reason: "API_KEY_INVALID" }] } }]
 */
function readErrorCode(body: unknown): string | null {
  const first = (Array.isArray(body) ? body[0] : body) as InteractionBody | null | undefined
  const error = (first?.error ?? first?.errors?.[0]) as
    | { code?: unknown; status?: unknown; details?: unknown }
    | null
    | undefined
  const details: { reason?: unknown }[] = Array.isArray(error?.details) ? error.details : []
  const found = [error?.code, ...details.map((d) => d?.reason), error?.status].find((v) => typeof v === 'string')
  return (found as string | undefined) ?? null
}

/** AI가 쓴 JSON 글자를 돌려준다. 내용이 맞는지는 parse-reply가 확인한다. */
export async function generateJson(config: GeminiConfig, request: GeminiRequest): Promise<string> {
  const signal = AbortSignal.timeout(TIMEOUT_MS)
  try {
    return await callGemini(config, request, signal)
  } catch (error) {
    if (!(error instanceof GeminiError) || error.status !== 503) throw error
    await new Promise((resolve) => setTimeout(resolve, BUSY_RETRY_MS))
    return callGemini(config, request, signal)
  }
}

async function callGemini(
  config: GeminiConfig,
  { system, input, schema }: GeminiRequest,
  signal: AbortSignal,
): Promise<string> {
  let status: number | null = null
  let body: InteractionBody | null = null
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.apiKey },
      body: JSON.stringify({
        model: config.model,
        // 기본값은 true라서 끄지 않으면 대화가 구글 서버에 보관된다.
        store: false,
        system_instruction: system,
        input,
        response_format: { type: 'text', mime_type: 'application/json', schema },
      }),
      signal,
    })
    status = response.status
    body = await response.json()
  } catch {
    if (status === null || status < 400) throw new GeminiError(status, 'network')
  }

  if (status !== 200 || body?.status === 'failed') {
    throw new GeminiError(status, readErrorCode(body))
  }

  return (body?.steps ?? [])
    .filter((step) => step.type === 'model_output')
    .flatMap((step) => step.content ?? [])
    .map((part) => (part.type === 'text' ? (part.text ?? '') : ''))
    .join('')
}
