import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

/** 서버 로그에 대화가 남지 않게, 서버에서 도는 코드에는 기록하는 줄을 두지 않는다 (T6). */
test('중계 서버와 AI 코드에 기록하는 줄이 없다', () => {
  const files = ['app/api', 'lib'].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.tsx?$/.test(f) && !f.includes('.test.'))
      .map((f) => join(dir, f)),
  )
  expect(files.length).toBeGreaterThan(5)
  const logging = files.filter((f) => /console\.|process\.std(out|err)|(write|append)File/.test(readFileSync(f, 'utf8')))
  expect(logging).toEqual([])
})
