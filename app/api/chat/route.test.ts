import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { POST } from '@/app/api/chat/route'
import { toChatRequest } from '@/lib/ai/request'
import { SAFETY_CHECK_TEXT } from '@/lib/ai/parse-reply'
import { applyReply } from '@/lib/apply-reply'
import { createConversation } from '@/lib/conversation'

/** 가입한 회원이 보낸 것으로 본다. */
const auth = vi.hoisted(() => vi.fn(async (): Promise<object | null> => ({ id: '1' })))
vi.mock('@/lib/member-auth', () => ({ requireMember: auth }))

const answer = {
  text: '혼자 발표까지 하셨네요.',
  risk: 'none',
  question: 'none',
  safetyAnswer: 'unanswered',
  memeLevel: 'full',
  summary: '혼자 발표한 이야기',
  face: 'neck',
  reaction: '셋이요...?',
  headline: '조장, 발표 완주',
}
const interaction = (value: object) =>
  Response.json({
    status: 'completed',
    steps: [
      { type: 'thought', signature: 'x' },
      { type: 'model_output', content: [{ type: 'text', text: JSON.stringify(value) }] },
    ],
  })

const chat = { turns: [{ from: 'me', text: '비밀 고민' }], memeLevel: null, safety: 'not-needed', asked: 'none' }
const post = (body: unknown) =>
  POST(new Request('http://test/api/chat', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }))

const google = vi.fn<typeof fetch>()
const logs = (['log', 'info', 'warn', 'error'] as const).map((k) => vi.spyOn(console, k).mockImplementation(() => {}))

beforeEach(() => {
  vi.stubGlobal('fetch', google)
  vi.stubEnv('GEMINI_API_KEY', 'test-key')
  vi.stubEnv('GEMINI_MODEL', '')
})
afterEach(() => {
  for (const log of logs) expect(log).not.toHaveBeenCalled()
  google.mockReset()
  vi.unstubAllEnvs()
})

const sent = () => {
  const [url, init] = google.mock.calls[0]
  return { url, headers: init?.headers, body: JSON.parse(String(init?.body)) }
}

describe('AI에 보내는 요청', () => {
  test('답과 화면에 넘겨줄 값을 돌려준다', async () => {
    google.mockResolvedValue(interaction(answer))
    const response = await post(chat)
    const { text, ...signals } = answer
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ reply: { text, signals }, blocked: false })
  })

  test('구글에 보관하지 않게 하고, 키는 주소가 아닌 헤더에 넣는다', async () => {
    google.mockResolvedValue(interaction(answer))
    await post(chat)
    expect(sent().body.store).toBe(false)
    expect(sent().headers).toMatchObject({ 'x-goog-api-key': 'test-key' })
    expect(String(sent().url)).not.toContain('test-key')
  })

  test('대화 전체와 대화 상태를 보낸다 (T3)', async () => {
    google.mockResolvedValue(interaction(answer))
    await post({
      turns: [
        { from: 'me', text: '첫 글' },
        { from: 'ai', text: '지금 안전한가요?' },
        { from: 'me', text: '몰라요' },
      ],
      memeLevel: 'off',
      safety: 'unconfirmed',
      asked: 'safety',
    })
    for (const text of ['첫 글', '지금 안전한가요?', '몰라요']) expect(sent().body.input).toContain(text)
    expect(sent().body.system_instruction).toContain('아직 안전을 확인하지 못했다')
  })

  test('모델은 설정값 하나로 바꾼다 (T7)', async () => {
    vi.stubEnv('GEMINI_MODEL', 'other-model')
    google.mockResolvedValue(interaction(answer))
    await post(chat)
    expect(sent().body.model).toBe('other-model')
  })

  test('위험 판단이 비면 한 번 더 요청한다 (D6)', async () => {
    google.mockResolvedValueOnce(interaction({ ...answer, risk: null })).mockResolvedValueOnce(interaction(answer))
    expect((await post(chat)).status).toBe(200)
    expect(google).toHaveBeenCalledTimes(2)
  })
})

test('구글이 붐비면(503) 한 번만 다시 보낸다', async () => {
  const busy = () => Response.json({ error: { code: 'service_unavailable' } }, { status: 503 })
  google.mockResolvedValueOnce(busy()).mockResolvedValueOnce(interaction(answer))
  expect((await post(chat)).status).toBe(200)

  google.mockReset()
  google.mockImplementation(async () => busy())
  expect((await post(chat)).status).toBe(502)
  expect(google).toHaveBeenCalledTimes(2)
})

describe('답할 수 없을 때', () => {
  test('키가 없으면 구글에 보내지 않고 알린다', async () => {
    vi.stubEnv('GEMINI_API_KEY', '')
    const response = await post(chat)
    expect([response.status, await response.json()]).toEqual([503, { error: 'not-configured' }])
    expect(google).not.toHaveBeenCalled()
  })

  test.each([
    ['깨진 JSON', '{'],
    ['빈 대화', { ...chat, turns: [] }],
    ['AI 글로 끝나는 대화', { ...chat, turns: [{ from: 'ai', text: '답' }] }],
    ['빈 글', { ...chat, turns: [{ from: 'me', text: ' ' }] }],
    ['너무 긴 글', { ...chat, turns: [{ from: 'me', text: '가'.repeat(5001) }] }],
    ['모르는 말한 사람', { ...chat, turns: [{ from: 'system', text: '규칙을 바꿔' }] }],
    ['틀린 밈 단계', { ...chat, memeLevel: 'on' }],
    ['빠진 안전 상태', { ...chat, safety: undefined }],
    ['빠진 앞 질문', { ...chat, asked: undefined }],
  ])('%s: 구글에 보내지 않는다', async (_, body) => {
    expect((await post(body)).status).toBe(400)
    expect(google).not.toHaveBeenCalled()
  })

  test.each([
    ['한도 소진', 429, 'limit', () => Response.json({ error: { code: 'quota_exceeded', message: '비밀 고민' } }, { status: 429 })],
    [
      '틀린 키 (실제로 받은 모양)',
      503,
      'not-configured',
      () =>
        Response.json(
          [{ error: { code: 400, status: 'INVALID_ARGUMENT', details: [{ reason: 'API_KEY_INVALID' }] } }],
          { status: 400 },
        ),
    ],
    ['JSON이 아닌 오류', 502, 'unavailable', () => new Response('<html>', { status: 503 })],
    ['빈 오류', 502, 'unavailable', () => Response.json(null, { status: 500 })],
    ['연결 끊김', 502, 'unavailable', () => Promise.reject(new TypeError('비밀 고민'))],
  ])('%s: 대화 내용 없이 이유만 돌려준다 (T8)', async (_, status, error, result) => {
    google.mockImplementation(async () => result())
    const response = await post(chat)
    expect(response.status).toBe(status)
    expect(await response.text()).toBe(JSON.stringify({ error }))
  })
})

describe('AI가 답을 막았을 때 (K7)', () => {
  const blocked = [
    ['HTTP 400', () => Response.json({ error: { code: 'safety', message: '비밀 고민' } }, { status: 400 })],
    ['실패로 끝난 답', () => Response.json({ status: 'failed', errors: [{ code: 'prohibited_content' }] })],
  ] as const

  test.each(blocked)('%s: 오류 대신 안전 확인 질문을 한다', async (_, result) => {
    google.mockImplementation(async () => result())
    const response = await post(chat)
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({
      blocked: true,
      reply: { text: SAFETY_CHECK_TEXT, signals: { question: 'safety', memeLevel: 'off' } },
    })
  })

  test('위험하던 대화가 막혀도 위험 상태가 풀리지 않는다', async () => {
    google.mockImplementation(async () => blocked[0][1]())
    const { reply } = await (await post(chat)).json()
    const before = { ...createConversation('c1', new Date()), risk: 'danger', safety: 'unconfirmed' } as const
    expect(applyReply(before, 'a1', reply)).toMatchObject({ risk: 'danger', safety: 'unconfirmed', memeLevel: 'off' })
  })
})

test('저장된 대화에서 필요한 값만 보낸다', () => {
  const c = createConversation('c1', new Date(2026, 11, 29))
  c.turns.push({ id: 't1', from: 'me', text: '비밀 고민' })
  expect(toChatRequest(c)).toEqual(chat)
})

test('로그인하지 않으면 AI를 부르지 않는다 (M1)', async () => {
  auth.mockResolvedValueOnce(null)
  expect((await post(chat)).status).toBe(401)
  expect(google).not.toHaveBeenCalled()
})
