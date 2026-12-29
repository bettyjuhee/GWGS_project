import { describe, expect, test } from 'vitest'
import { createConversation, DEFAULT_SIGNALS, toDateKey } from '@/lib/conversation'

describe('createConversation', () => {
  test('답을 받기 전에는 밈 단계와 위험 판단을 모르는 상태로 시작한다', () => {
    const c = createConversation('c1', new Date(2026, 11, 29, 9))
    expect(c).toMatchObject({
      id: 'c1',
      date: '2026-12-29',
      memeLevel: null,
      risk: null,
      hadHardTalk: false,
      safety: 'not-needed',
      closingShown: false,
      card: null,
    })
  })

  test('브라우저에 저장했다 불러와도 값이 그대로다', () => {
    const c = createConversation('c1', new Date(2026, 11, 29))
    c.turns.push({ id: 't1', from: 'ai', text: '답', signals: { ...DEFAULT_SIGNALS } })
    expect(JSON.parse(JSON.stringify(c))).toStrictEqual(c)
  })
})

test('날짜는 UTC가 아니라 휴대폰 시간을 따르고 두 자리로 맞춘다', () => {
  expect(toDateKey(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05')
  expect(toDateKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
})

test('밈 기본값은 off이고, 위험 판단은 비었다는 사실을 숨기지 않는다', () => {
  expect(DEFAULT_SIGNALS.memeLevel).toBe('off')
  expect(DEFAULT_SIGNALS.risk).toBeNull()
})
