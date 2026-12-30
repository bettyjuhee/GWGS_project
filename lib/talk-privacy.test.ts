import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const files = ['app', 'components', 'lib'].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .map((f) => `${dir}/${f.replaceAll('\\', '/')}`)
    .filter((f) => /\.tsx?$/.test(f) && !f.includes('.test.')),
)
const using = (pattern: RegExp) => files.filter((f) => pattern.test(readFileSync(f, 'utf8')))

/** 상담 내용은 쓴 사람만 본다. 암호화하는 record-db만 상담 기록을 DB에 넣는다 (D13). */
test('상담 기록은 기록 서버에서만 읽고 쓴다', () => {
  expect(using(/record-db['"]/)).toEqual(['app/api/records/route.ts'])
})

test('DB에 닿는 길은 정해 둔 파일뿐이다', () => {
  expect(using(/@neondatabase|DATABASE_URL/)).toEqual(['lib/db.ts'])
  expect(using(/\/db['"]/).sort()).toEqual([
    'lib/guestbook-db.ts',
    'lib/member-code.ts',
    'lib/member-db.ts',
    'lib/record-db.ts',
  ])
  expect(using(/guestbook-db['"]/)).toEqual(['app/api/guestbook/route.ts'])
})

test('방명록과 회원 코드는 상담 대화를 가져오지 않는다', () => {
  const guestbook = files.filter((f) => /guestbook|member/.test(f))
  expect(guestbook.length).toBeGreaterThan(4)
  const talk = using(/from ['"].*(conversation|apply-reply|chat-messages|lib\/ai\/)/)
  expect(guestbook.filter((f) => talk.includes(f))).toEqual([])
})
