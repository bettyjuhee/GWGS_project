import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { DELETE, GET as list, POST } from '@/app/api/guestbook/route'

/** 실제 DB 대신 쓴다. 시험은 Neon에 글을 남기지 않는다. */
const query = vi.hoisted(() => vi.fn())
vi.mock('@neondatabase/serverless', () => ({ neon: () => query }))
const auth = vi.hoisted(() => vi.fn(async (): Promise<object | null> => null))
vi.mock('@/lib/member-auth', () => ({ requireMember: auth }))
const GET = () => list(new Request('http://test/api/guestbook'))

const row = { id: '7', content: '안녕하세요', created_at: new Date('2026-12-30T01:00:00Z'), nickname: null, member_id: null }
const entry = { id: '7', content: '안녕하세요', createdAt: '2026-12-30T01:00:00.000Z', nickname: null, mine: false }
const post = (body: string) => POST(new Request('http://test/api/guestbook', { method: 'POST', body }))
const write = (content: unknown) => post(JSON.stringify({ content }))
const savedText = () => query.mock.calls[0][1]

const logs = (['log', 'info', 'warn', 'error'] as const).map((k) => vi.spyOn(console, k).mockImplementation(() => {}))
beforeEach(() => vi.stubEnv('DATABASE_URL', 'postgresql://test'))
afterEach(() => {
  for (const log of logs) expect(log).not.toHaveBeenCalled()
  query.mockReset()
  vi.unstubAllEnvs()
})

test('글 목록을 돌려주고 캐시하지 않는다', async () => {
  query.mockResolvedValue([row])
  const response = await GET()
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(await response.json()).toEqual({ entries: [entry], me: null })
})

test('앞뒤 빈칸을 지우고 저장한다', async () => {
  query.mockResolvedValue([row])
  const response = await write('  안녕하세요\n')
  expect(response.status).toBe(201)
  expect(await response.json()).toEqual({ entry, deleteKey: expect.stringMatching(/^[\w-]{32}$/) })
  expect(savedText()).toBe('안녕하세요')
})

test.each([['가'.repeat(200)], ['😀'.repeat(200)]])('200자는 저장한다', async (text) => {
  query.mockResolvedValue([row])
  expect((await write(text)).status).toBe(201)
})

test.each([[''], [' \n '], ['\0'], ['가'.repeat(201)], [123], [null]])('틀린 글 %j는 저장하지 않는다', async (text) => {
  expect((await write(text)).status).toBe(400)
  expect(query).not.toHaveBeenCalled()
})

test.each(['{', 'null', '[]'])('틀린 요청 %s은 저장하지 않는다', async (body) => {
  expect((await post(body)).status).toBe(400)
  expect(query).not.toHaveBeenCalled()
})

test('1분 한도에 걸려 저장되지 않으면 429', async () => {
  query.mockResolvedValue([])
  expect((await write('안녕하세요')).status).toBe(429)
})

test('DB가 멈추면 503이고 자세한 이유는 숨긴다', async () => {
  query.mockRejectedValue(new Error('secret-host'))
  for (const response of [await GET(), await write('안녕하세요')]) {
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ error: 'unavailable' })
  }
})

test('접속 주소가 없으면 503', async () => {
  vi.stubEnv('DATABASE_URL', '')
  expect((await GET()).status).toBe(503)
  expect(query).not.toHaveBeenCalled()
})

test('회원이 쓰면 회원 번호를 함께 저장하고 닉네임을 돌려준다 (G10)', async () => {
  auth.mockResolvedValueOnce({ id: '42', nickname: '필로' })
  query.mockResolvedValue([{ ...row, nickname: '필로', member_id: '42' }])
  expect(await (await write('안녕하세요')).json()).toEqual({ entry: { ...entry, nickname: '필로', mine: true }, deleteKey: null })
  expect(query.mock.calls[0][2]).toBe('42')
})

test('회원이 아니면 회원 번호 없이 저장한다 (G1)', async () => {
  query.mockResolvedValue([row])
  await write('안녕하세요')
  expect(query.mock.calls[0][2]).toBeNull()
})

const remove = (body: object) =>
  DELETE(new Request('http://test/api/guestbook', { method: 'DELETE', body: JSON.stringify(body) }))

test('익명 글의 열쇠는 DB에 그대로 넣지 않는다 (G11)', async () => {
  query.mockResolvedValue([row])
  const { deleteKey } = await (await write('안녕하세요')).json()
  expect(JSON.stringify(query.mock.calls)).not.toContain(deleteKey)
})

test('쓴 사람이 아니면 지우지 못한다 (G11)', async () => {
  query.mockResolvedValue([])
  expect((await remove({ id: '7' })).status).toBe(403)
  expect(query.mock.calls[0].slice(1)).toEqual(['7', null, null])
  query.mockResolvedValue([{ id: '7' }])
  expect((await remove({ id: '7', key: 'abc' })).status).toBe(200)
})

test.each([{}, { id: 7 }, { id: '7 or 1=1' }])('틀린 번호 %j로는 지우지 않는다', async (body) => {
  expect((await remove(body)).status).toBe(400)
  expect(query).not.toHaveBeenCalled()
})
