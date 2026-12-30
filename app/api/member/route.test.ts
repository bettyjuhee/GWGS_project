import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { GET, POST as signUp } from '@/app/api/member/route'
import { POST as logIn } from '@/app/api/member/session/route'
import { checkPassword, hashPassword } from '@/lib/password'

/** 실제 DB 대신 쓴다. */
const query = vi.hoisted(() => vi.fn())
vi.mock('@neondatabase/serverless', () => ({ neon: () => query }))

const good = { email: 'Pillow@Example.com ', nickname: ' 필로 ', password: 'correct horse', adult: true, agree: true }
const request = (body: unknown, type = 'application/json') =>
  new Request('http://test/api/member', { method: 'POST', headers: { 'Content-Type': type }, body: JSON.stringify(body) })

/** 비밀번호 계산은 일부러 느리다. 여러 번 하는 시험에는 시간을 더 준다. */
const SLOW = 20_000

const logs = (['log', 'info', 'warn', 'error'] as const).map((k) => vi.spyOn(console, k).mockImplementation(() => {}))
beforeEach(() => vi.stubEnv('DATABASE_URL', 'postgresql://test'))
afterEach(() => {
  for (const log of logs) expect(log).not.toHaveBeenCalled()
  query.mockReset()
  vi.unstubAllEnvs()
})

test('비밀번호는 원래 글자를 알 수 없게 저장하고, 맞는 것만 통과한다 (M3)', async () => {
  const [a, b] = await Promise.all([hashPassword('correct horse'), hashPassword('correct horse')])
  expect(a).not.toContain('correct')
  expect(a).not.toBe(b)
  expect(await checkPassword('correct horse', a)).toBe(true)
  expect(await checkPassword('wrong horse', a)).toBe(false)
  expect(await checkPassword('', null)).toBe(false)
}, SLOW)

test('가입하면 화면 코드가 읽을 수 없는 쿠키를 주고, 비밀번호와 쿠키 값은 DB에 그대로 넣지 않는다', async () => {
  query.mockResolvedValueOnce([{ n: 0 }]).mockResolvedValueOnce([{ id: '1', email: 'pillow@example.com', nickname: '필로', email_verified_at: null }]).mockResolvedValue([])
  const response = await signUp(request(good))
  expect(response.status).toBe(201)
  expect(await response.json()).toEqual({ member: { email: 'pillow@example.com', nickname: '필로', verified: true } })
  const cookie = response.headers.get('set-cookie')!
  expect(cookie).toMatch(/HttpOnly; SameSite=Lax/)
  const saved = JSON.stringify(query.mock.calls)
  expect(saved).not.toContain(good.password)
  expect(saved).not.toContain(cookie.match(/=([\w-]{43});/)![1])
})

test.each([
  { ...good, adult: false },
  { ...good, agree: false },
  { ...good, email: 'pillow' },
  { ...good, email: 'a b@example.com' },
  { ...good, email: 'pillow@example' },
  { ...good, nickname: ' ' },
  { ...good, nickname: '가'.repeat(21) },
  { ...good, password: 'short' },
  { ...good, password: 'a'.repeat(101) },
  null,
])('틀린 가입 %j은 저장하지 않는다', async (body) => {
  expect((await signUp(request(body))).status).toBe(400)
  expect(query).not.toHaveBeenCalled()
})

test('다른 사이트의 양식으로는 가입할 수 없다', async () => {
  expect((await signUp(request(good, 'text/plain'))).status).toBe(400)
})

test('이미 가입한 이메일은 409', async () => {
  query.mockResolvedValueOnce([{ n: 0 }]).mockResolvedValue([])
  expect((await signUp(request(good))).status).toBe(409)
})

test('없는 이메일과 틀린 비밀번호는 같은 답을 준다', async () => {
  query.mockResolvedValueOnce([])
  const missing = await logIn(request(good))
  query.mockResolvedValueOnce([{ id: '1', failures: 0, password_hash: await hashPassword('other password') }]).mockResolvedValue([])
  const wrong = await logIn(request(good))
  expect([missing.status, await missing.json()]).toEqual([wrong.status, await wrong.json()])
  expect(wrong.status).toBe(401)
}, SLOW)

test('여러 번 틀린 이메일은 맞는 비밀번호도 잠시 막는다', async () => {
  query.mockResolvedValueOnce([{ id: '1', failures: 10, password_hash: await hashPassword(good.password) }])
  expect((await logIn(request(good))).status).toBe(429)
})

test('쿠키가 없으면 DB를 부르지 않고, DB가 멈추면 이유를 숨긴다', async () => {
  expect(await (await GET(new Request('http://test/api/member'))).json()).toEqual({ member: null })
  expect(query).not.toHaveBeenCalled()
  query.mockRejectedValue(new Error('secret-host'))
  const response = await signUp(request(good))
  expect([response.status, await response.json()]).toEqual([503, { error: 'unavailable' }])
})
