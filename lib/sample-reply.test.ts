import { expect, test } from 'vitest'
import { dangerTalk, hardTalk } from '@/lib/sample-data'
import { answerChoice, sampleReply, type SampleTalk } from '@/lib/sample-reply'

let n = 0
const id = () => `t${++n}`
const talk = (patch: Partial<SampleTalk>): SampleTalk => ({
  id: 't',
  level: 'off',
  hard: true,
  danger: false,
  messages: hardTalk,
  ...patch,
})
const danger = talk({ danger: true, messages: dangerTalk })

test.each(['네', '모르겠어요'] as const)('%s 뒤에 연락처 대신 메뉴를 알리고 안전부터 묻는다 (K1, K9)', (choice) => {
  const next = answerChoice(talk({}), choice, id)
  expect(next).toMatchObject({ hard: true, danger: false })
  expect(next.messages.slice(-2)).toMatchObject([
    { from: 'note', text: '도움받을 곳은 위 메뉴에 있어요' },
    { from: 'ai', text: expect.stringContaining('지금 안전한가요?') },
  ])
  expect(sampleReply(next, '아니요', id).danger).toBe(true)
})

test('“아니요”면 마무리 인사를 하지 않는다 (D1)', () => {
  expect(answerChoice(talk({}), '아니요', id).hard).toBe(false)
})

test.each(['괜찮아요', '오늘 비가 왔어요', '안전하지 않아요', '안 안전해요', '불안전해요', '안전해요?'])(
  '분명하지 않은 답 “%s”에는 다시 묻는다 (N1, N5)',
  (text) => {
    expect(sampleReply(danger, text, id).danger).toBe(true)
  },
)

test('안전하다고 하면 확인된 것으로 본다 (N1)', () => {
  expect(sampleReply(danger, '네, 지금은 안전해요', id).danger).toBe(false)
})
