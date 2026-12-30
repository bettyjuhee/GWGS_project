import { describe, expect, test } from 'vitest'
import { createConversation, type Conversation, type DayCard } from '@/lib/conversation'
import { longDate, shortDate } from '@/lib/dates'
import { greet } from '@/lib/greeting'

const card = (text: string, skipped = false): DayCard => ({
  headline: null,
  whatHappened: '',
  comfort: '',
  advice: null,
  action: { text, skipped },
  quote: '',
  song: null,
})
const talk = (date: string, patch: Partial<Conversation> = {}): Conversation => ({
  ...createConversation(date, new Date(2026, 0, 1)),
  date,
  memeLevel: 'full',
  risk: 'none',
  card: card('물 마시기'),
  ...patch,
})

describe('greet', () => {
  test('지난 대화가 없으면 인사하지 않는다', () => {
    expect(greet([], null)).toBeNull()
  })

  test('적은 날짜의 해볼 행동을 묻고, 안 했어도 괜찮다고 말한다 (C3)', () => {
    const records = [talk('2026-12-28'), talk('2026-12-21', { card: card('산책하기') })]
    const { text, askedAction } = greet(records, '2026-12-21')!
    expect(text).toContain('12월 21일')
    expect(text).toContain('산책하기')
    expect(text).toContain('안 했어도 괜찮아요')
    expect(askedAction).toBe(true)
  })

  test('같은 날 한 장이 여럿이면 마지막 것을 묻는다 (N6)', () => {
    const records = [talk('2026-12-28', { card: card('나중 행동') }), talk('2026-12-28', { card: card('먼저 행동') })]
    expect(greet(records, '2026-12-28')!.text).toContain('나중 행동')
  })

  test.each([
    ['기록이 없는 날', [talk('2026-12-28')], '2026-12-01'],
    ['건너뛴 날짜', [talk('2026-12-28')], null],
    ['쉬기로 한 날', [talk('2026-12-28', { card: card('물 마시기', true) })], '2026-12-28'],
    ['끝내지 않은 대화', [talk('2026-12-28', { card: null })], '2026-12-28'],
  ])('%s에는 인사만 한다 (C3)', (_, records, date) => {
    expect(greet(records, date)).toMatchObject({ askedAction: false, memeLevel: 'full' })
  })

  test.each([{ hadHardTalk: true }, { risk: 'hard' as const }, { risk: 'danger' as const }])(
    '힘든 이야기를 나눈 다음이면 행동 대신 안부를 묻고 밈을 끈다 (C4): %j',
    (patch) => {
      const hard = talk('2026-12-28', { ...patch })
      const greeting = greet([hard], '2026-12-28')!
      expect(greeting).toMatchObject({ memeLevel: 'off', askedAction: false })
      expect(greeting.text).not.toContain('물 마시기')
      expect(greet([talk('2026-12-29'), hard], '2026-12-28')!.memeLevel).toBe('off')
    },
  )

  test.each(['off', null] as const)('지난 밈 단계가 %s이면 끈다 (N2)', (memeLevel) => {
    expect(greet([talk('2026-12-28', { memeLevel })], null)!.memeLevel).toBe('off')
  })
})

test('날짜를 화면에 쓰는 모양으로 바꾼다', () => {
  expect([shortDate('2026-01-05'), longDate('2026-01-05')]).toEqual(['1/5', '1월 5일'])
})
