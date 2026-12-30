import { randomBytes } from 'node:crypto'
import { beforeEach, expect, test, vi } from 'vitest'
import { DELETE, GET, PUT } from '@/app/api/records/route'
import { createConversation } from '@/lib/conversation'
import { lock, unlock } from '@/lib/secret-box'

const query = vi.hoisted(() => vi.fn())
vi.mock('@neondatabase/serverless', () => ({ neon: () => query }))
const auth = vi.hoisted(() => vi.fn(async (): Promise<object | null> => ({ id: '42' })))
vi.mock('@/lib/member-auth', () => ({ requireMember: auth }))

const id = 'a'.repeat(32)
const record = { ...createConversation(id, new Date(2026, 11, 30)), summary: '비밀 요약', turns: [{ id: 'b', from: 'me', text: '비밀 고민' }] }
const url = 'http://test/api/records'
const put = (body: unknown) =>
  PUT(new Request(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }))

beforeEach(() => {
  query.mockReset().mockResolvedValue([])
  vi.stubEnv('DATABASE_URL', 'postgresql://test')
  vi.stubEnv('RECORD_KEY', randomBytes(32).toString('base64'))
})

test('상담 기록은 읽을 수 없게 암호화해 저장하고, 주인만 되돌려 읽는다 (D13)', async () => {
  expect((await put(record)).status).toBe(200)
  const [, member, savedId, data] = query.mock.calls[0]
  expect([member, savedId]).toEqual(['42', id])
  expect(JSON.stringify(query.mock.calls)).not.toMatch(/비밀|2026-12-30/)

  query.mockResolvedValue([{ id, data }])
  expect(await (await GET(new Request(url))).json()).toEqual({ records: [record] })

  auth.mockResolvedValueOnce({ id: '43' })
  expect((await GET(new Request(url))).status).toBe(503)
})

test('고친 기록과 다른 열쇠로는 열리지 않는다', () => {
  const locked = lock('비밀', '42:x')
  expect(unlock(locked, '42:x')).toBe('비밀')
  expect(() => unlock(locked, '43:x')).toThrow()
  vi.stubEnv('RECORD_KEY', randomBytes(32).toString('base64'))
  expect(() => unlock(locked, '42:x')).toThrow()
})

test('로그인하지 않으면 읽기, 저장, 지우기 모두 막는다', async () => {
  auth.mockResolvedValue(null)
  const all = [await GET(new Request(url)), await put(record), await DELETE(new Request(`${url}?all=1`))]
  auth.mockResolvedValue({ id: '42' })
  expect(all.map((r) => r.status)).toEqual([401, 401, 401])
  expect(query).not.toHaveBeenCalled()
})

test.each([{ ...record, id: '1' }, { ...record, turns: null }, { ...record, summary: 'a'.repeat(1_000_001) }, null])(
  '모양이 틀린 기록은 저장하지 않는다',
  async (body) => {
    expect((await put(body)).status).toBe(400)
    expect(query).not.toHaveBeenCalled()
  },
)

test('전부 지우기는 분명히 밝힌 때만 한다', async () => {
  expect((await DELETE(new Request(url))).status).toBe(400)
  expect((await DELETE(new Request(`${url}?id=wrong`))).status).toBe(400)
  expect(query).not.toHaveBeenCalled()
  expect((await DELETE(new Request(`${url}?id=${id}`))).status).toBe(200)
  expect(query.mock.calls[0].slice(1)).toEqual(['42', id])
})

test('열쇠가 없으면 암호화하지 않은 채 저장하지 않는다', async () => {
  vi.stubEnv('RECORD_KEY', '')
  expect((await put(record)).status).toBe(503)
  expect(query).not.toHaveBeenCalled()
})
