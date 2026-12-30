import { classifyFailure, type AiFailure } from './classify-error'
import { GeminiError } from './gemini'

/** login: 가입하고 로그인해야 쓸 수 있다 (M1). */
export type ApiError = AiFailure | 'bad-request' | 'login'

const STATUS: Record<ApiError, number> = {
  'bad-request': 400,
  login: 401,
  blocked: 422,
  limit: 429,
  unavailable: 502,
  'not-configured': 503,
}

export const fail = (error: ApiError) => Response.json({ error }, { status: STATUS[error] })

export const toFailure = (error: unknown): AiFailure =>
  error instanceof GeminiError ? classifyFailure(error) : 'unavailable'
