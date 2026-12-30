import { readdirSync, readFileSync } from 'node:fs'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { liveAi } from '@/lib/ai/ask'
import { createConversation, DEFAULT_SIGNALS, type Conversation } from '@/lib/conversation'

const server = vi.fn<typeof fetch>()
beforeEach(() => vi.stubGlobal('fetch', server))
afterEach(() => {
  server.mockReset()
  vi.unstubAllGlobals()
})

const talk: Conversation = {
  ...createConversation('c1', new Date(2026, 11, 30)),
  turns: [
    { id: '1', from: 'me', text: '고양이가 아파요' },
    { id: '2', from: 'ai', text: '언제부터요?', signals: { ...DEFAULT_SIGNALS, question: 'safety' } },
    { id: '3', from: 'me', text: '어제부터요' },
  ],
}

test('사용자가 쓴 대화 전체를 보내고 AI의 답을 돌려준다 (T3)', async () => {
  const reply = { text: '어제부터 걱정이 많았겠어요.', signals: DEFAULT_SIGNALS }
  server.mockResolvedValue(Response.json({ reply, blocked: false }))
  expect(await liveAi.reply(talk)).toEqual(reply)
  expect(server.mock.calls[0][0]).toBe('/api/chat')
  expect(JSON.parse(String(server.mock.calls[0][1]?.body))).toMatchObject({
    asked: 'safety',
    turns: [{ text: '고양이가 아파요' }, { text: '언제부터요?' }, { text: '어제부터요' }],
  })
})

test.each([
  [429, 'limit'],
  [502, 'offline'],
  [503, 'offline'],
])('서버 오류 %d는 %s 화면으로 간다 (C12, N4)', async (status, kind) => {
  server.mockResolvedValue(Response.json({ error: 'x' }, { status }))
  await expect(liveAi.reply(talk)).rejects.toMatchObject({ kind })
})

test('인터넷이 끊기면 offline', async () => {
  server.mockRejectedValue(new TypeError('failed'))
  await expect(liveAi.card(talk)).rejects.toMatchObject({ kind: 'offline' })
})

test('앱은 시안용 예시 문장을 가져오지 않는다', () => {
  const files = ['app', 'components', 'lib'].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.tsx?$/.test(f) && !f.includes('.test.'))
      .map((f) => `${dir}/${f}`),
  )
  expect(files.filter((f) => /design-board|sample-/.test(readFileSync(f, 'utf8')))).toEqual([])
})
