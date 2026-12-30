import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { POST } from '@/app/api/card/route'
import { CARD_SCHEMA } from '@/lib/ai/card'
import { toCardRequest } from '@/lib/ai/request'
import { buildCardPrompt } from '@/lib/ai/card-prompt'
import { DEFAULT_CLOSING } from '@/lib/closing'
import { createConversation } from '@/lib/conversation'

/** 가입한 회원이 보낸 것으로 본다. */
const auth = vi.hoisted(() => vi.fn(async (): Promise<object | null> => ({ id: '1' })))
vi.mock('@/lib/member-auth', () => ({ requireMember: auth }))

const answer = {
  whatHappened: '혼자 발표했어요.',
  comfort: '떨리는 목소리로도 끝까지 해냈어요.',
  advice: '첫날 맡을 일을 글로 남겨 보세요.',
  action: '내가 한 일을 세 줄로 적어 두기',
  quote: '떨면서도 끝까지 말한 사람은 제 몫을 다한 사람이다.',
  songs: [{ title: '곡', artist: '가수', reason: '이유' }],
  headline: '조장, 혼자 발표 끝까지 완주',
  closing: '오늘 이야기해 줘서 고마워요.',
}
const google = vi.fn<typeof fetch>()
const reply = (value: unknown) => async () =>
  Response.json({
    status: 'completed',
    steps: [{ type: 'model_output', content: [{ type: 'text', text: JSON.stringify(value) }] }],
  })

/** 유튜브 검색과 AI 요청을 나눠 흉내 낸다. */
const withYoutube = (ai: typeof fetch, titles: string[]): typeof fetch => async (url, init) =>
  String(url).includes('youtube')
    ? Response.json({ items: titles.map((title) => ({ id: { videoId: 'video123456' }, snippet: { title } })) })
    : ai(url, init)

const talk = {
  turns: [
    { from: 'me', text: '비밀 고민' },
    { from: 'ai', text: '그랬군요.' },
  ],
  memeLevel: 'full',
  safety: 'not-needed',
  hardTalk: false,
}
const hard = { ...talk, memeLevel: 'off', hardTalk: true }
const post = (body: unknown) => POST(new Request('http://test/api/card', { method: 'POST', body: JSON.stringify(body) }))
const result = async (body: unknown) => (await post(body)).json()

beforeEach(() => {
  vi.stubGlobal('fetch', google)
  vi.stubEnv('GEMINI_API_KEY', 'test-key')
  vi.stubEnv('YOUTUBE_API_KEY', 'yt-key')
})
afterEach(() => {
  google.mockReset()
  vi.unstubAllEnvs()
})

describe('한 장', () => {
  test('풀밈이면 속보 제목까지 담고, 마무리 인사는 없다 (D1)', async () => {
    google.mockImplementation(withYoutube(reply(answer), ['가수 - 곡']))
    const { closing: _, action, songs, ...rest } = answer
    expect(await result(talk)).toEqual({
      card: { ...rest, action: { text: action, skipped: false }, song: { ...songs[0], videoId: 'video123456' } },
      closing: null,
    })
  })

  test.each(['off', null])('밈 단계가 %s이면 날짜 제목을 쓴다 (P1)', async (memeLevel) => {
    google.mockImplementation(reply(answer))
    expect((await result({ ...talk, memeLevel })).card.headline).toBeNull()
  })

  test('조언을 원하지 않은 대화는 조언 칸을 비운다 (C7)', async () => {
    google.mockImplementation(reply({ ...answer, advice: null, songs: [] }))
    expect((await result(talk)).card.advice).toBeNull()
    expect(google).toHaveBeenCalledTimes(1)
  })

  test('유튜브에 없는 노래는 추천하지 않고 한 장은 보여준다 (P7)', async () => {
    google.mockImplementation(withYoutube(reply(answer), ['다른 가수 - 다른 노래']))
    expect((await result(talk)).card).toMatchObject({ comfort: answer.comfort, song: null })
  })

  test('유튜브에는 노래만 보내고 대화는 보내지 않는다', async () => {
    google.mockImplementation(withYoutube(reply(answer), []))
    await result(talk)
    const call = google.mock.calls.find(([url]) => String(url).includes('youtube'))
    expect(new URL(String(call?.[0])).searchParams.get('q')).toBe('가수 곡')
    expect(call?.[1]?.body).toBeUndefined()
  })

  test.each([[null], [[{ title: '곡' }]], [[{ title: '곡', artist: ' ', reason: '이유' }]]])('노래 칸이 불완전하면 비운다: %j', async (songs) => {
    google.mockImplementation(reply({ ...answer, songs }))
    expect((await result(talk)).card.song).toBeNull()
    expect(google).toHaveBeenCalledTimes(1)
  })

  test('빈 칸이 있으면 한 번 더 요청한다', async () => {
    google.mockImplementationOnce(reply({ ...answer, comfort: '' })).mockImplementationOnce(reply(answer))
    expect((await result(talk)).card.comfort).toBe(answer.comfort)
  })

  test('두 번 모두 비면 지어내지 않고 오류를 알린다', async () => {
    google.mockImplementation(reply({ ...answer, advice: undefined }))
    expect(await result(talk)).toEqual({ error: 'unavailable' })
    expect(google).toHaveBeenCalledTimes(2)
  })
})

describe('마무리 인사 (K5)', () => {
  test('힘든 이야기를 나눴으면 AI가 쓴 인사를 담는다', async () => {
    google.mockImplementation(reply(answer))
    expect(await result(hard)).toMatchObject({ closing: answer.closing, card: { headline: null } })
  })

  test('AI가 쓰지 못하면 정해 둔 인사를 쓴다', async () => {
    google.mockImplementation(reply({ ...answer, closing: null }))
    expect((await result(hard)).closing).toBe(DEFAULT_CLOSING)
  })
})

describe('만들지 못할 때', () => {
  test.each([
    ['안전을 확인하지 못한 대화 (D3)', { ...hard, safety: 'unconfirmed' }],
    ['힘든 이야기인지 빠진 요청', { ...talk, hardTalk: undefined }],
    ['빈 대화', { ...talk, turns: [] }],
    ['빈 요청', null],
  ])('%s: 구글에 보내지 않는다', async (_, body) => {
    expect((await post(body)).status).toBe(400)
    expect(google).not.toHaveBeenCalled()
  })

  test.each([
    [422, 'blocked', 400, 'safety'],
    [429, 'limit', 429, 'quota_exceeded'],
  ])('%s %s', async (status, error, googleStatus, code) => {
    google.mockImplementation(async () =>
      Response.json({ error: { code, message: '비밀 고민' } }, { status: googleStatus }),
    )
    const response = await post(talk)
    expect([response.status, await response.json()]).toEqual([status, { error }])
  })
})

test('받을 값의 이름이 지시문에 모두 있다', () => {
  for (const hardTalk of [true, false]) {
    const prompt = buildCardPrompt({ memeLevel: 'full', hardTalk })
    for (const key of Object.keys(CARD_SCHEMA.properties)) expect(prompt).toContain(`- ${key}:`)
  }
})

test('힘든 이야기에는 풀밈이어도 속보 제목을 시키지 않는다', () => {
  const prompt = buildCardPrompt({ memeLevel: 'full', hardTalk: true })
  expect(prompt).toContain('- headline: null로 둔다.')
  expect(prompt).toContain('마무리 인사를')
})

test('저장된 대화로 요청을 만든다', () => {
  const c = { ...createConversation('c1', new Date()), risk: 'hard' } as const
  expect(toCardRequest({ ...c, turns: [{ id: 't', from: 'me', text: '글' }] })).toEqual({
    turns: [{ from: 'me', text: '글' }],
    memeLevel: null,
    safety: 'not-needed',
    hardTalk: true,
  })
})

test('로그인하지 않으면 AI를 부르지 않는다 (M1)', async () => {
  auth.mockResolvedValueOnce(null)
  expect((await post(talk)).status).toBe(401)
  expect(google).not.toHaveBeenCalled()
})
