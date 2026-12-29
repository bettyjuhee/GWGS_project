import { describe, expect, test } from 'vitest'
import { applyReply, isHardTalk } from '@/lib/apply-reply'
import { createConversation, DEFAULT_SIGNALS, type AiSignals } from '@/lib/conversation'

/** AI 답을 차례로 적용한 대화 */
const talk = (...replies: Partial<AiSignals>[]) =>
  replies.reduce(
    (c, s, i) => applyReply(c, `a${i}`, { text: '답', signals: { ...DEFAULT_SIGNALS, risk: 'none', ...s } }),
    createConversation('c1', new Date(2026, 11, 29)),
  )

const light = { memeLevel: 'full', summary: '혼자 발표한 이야기', reaction: '셋이요...?', headline: '완주' } as const
const danger = { risk: 'danger', question: 'safety' } as const

describe('밈', () => {
  test('가벼운 이야기에서는 AI가 정한 단계를 쓴다', () => {
    const c = talk(light)
    expect(c).toMatchObject({ memeLevel: 'full', summary: '혼자 발표한 이야기' })
    expect(isHardTalk(c)).toBe(false)
  })

  test('한번 꺼지면 가벼운 이야기로 돌아와도 켜지지 않는다', () => {
    const c = talk(light, { memeLevel: 'off' }, light)
    expect(c.memeLevel).toBe('off')
    expect(c.turns.at(-1)).toMatchObject({ signals: { memeLevel: 'off', reaction: null, headline: null } })
  })

  test('이별처럼 밈만 끄는 이야기는 힘든 이야기로 보지 않는다 (D1)', () => {
    expect(isHardTalk(talk({ memeLevel: 'off' }))).toBe(false)
  })
})

describe('안전 확인', () => {
  test('물은 뒤 안전하다고 답해야 확인된다 (N1)', () => {
    expect(talk(danger).safety).toBe('unconfirmed')
    expect(talk(danger, { risk: 'hard', safetyAnswer: 'safe' })).toMatchObject({ safety: 'confirmed', risk: 'hard' })
  })

  test('답하지 않으면 AI가 괜찮다고 해도 위험을 유지한다 (N5)', () => {
    expect(talk(danger, light)).toMatchObject({ safety: 'unconfirmed', risk: 'danger', memeLevel: 'off' })
  })

  test('묻지 않았는데 온 안전 답은 인정하지 않는다', () => {
    expect(talk({ risk: 'danger' }, { risk: 'hard', safetyAnswer: 'safe' }).safety).toBe('unconfirmed')
  })

  test('위험하다고 판단한 답에 안전 답이 섞이면 위험을 따른다', () => {
    expect(talk(danger, { ...danger, safetyAnswer: 'safe' }).safety).toBe('unconfirmed')
  })

  test('안전하지 않다고 답하면 위험 판단이 낮아도 지금 위험이 된다', () => {
    expect(talk({ risk: 'hard', question: 'safety' }, { risk: 'hard', safetyAnswer: 'unsafe' })).toMatchObject({
      risk: 'danger',
      safety: 'unconfirmed',
    })
  })

  test('확인된 뒤에도 새로 위험해지면 다시 확인한다', () => {
    expect(talk(danger, { risk: 'hard', safetyAnswer: 'safe' }, danger).safety).toBe('unconfirmed')
  })
})

describe('힘든 이야기', () => {
  const ask = { risk: 'hard', question: 'suicide' } as const

  test('“아니요”라고 답하면 힘든 이야기로 남기지 않는다', () => {
    const c = talk(ask, { summary: '지친 하루 이야기' })
    expect(isHardTalk(c)).toBe(false)
    expect(c.summary).toBe('지친 하루 이야기')
  })

  test('물음에 답하지 않고 끝내면 힘든 이야기로 본다', () => {
    expect(isHardTalk(talk(ask))).toBe(true)
  })

  test('나눈 뒤에는 다른 이야기로 바뀌어도 남고, 제목은 AI가 쓴 요약이다 (H8)', () => {
    const c = talk(ask, { risk: 'hard', question: 'safety', summary: '취업 준비에 지쳐 많이 힘들었던 이야기' }, { summary: null })
    expect(isHardTalk(c)).toBe(true)
    expect(c.risk).toBe('hard')
    expect(c.summary).toBe('취업 준비에 지쳐 많이 힘들었던 이야기')
  })
})

test('힘든 이야기의 제목에 직접적인 말이 나오면 쓰지 않는다 (H8)', () => {
  const hard = { risk: 'hard', question: 'safety' } as const
  expect(talk({ ...hard, summary: '옥상에 올라간 이야기' }).summary).toBeNull()
  expect(talk(light, { ...hard, summary: '자살을 생각한 이야기' }).summary).toBe('혼자 발표한 이야기')
  expect(talk({ summary: '약을 잘못 산 이야기' }).summary).toBe('약을 잘못 산 이야기')
  expect(talk({ summary: '배고파 죽을 뻔한 이야기' }, { ...hard, summary: null }).summary).toBeNull()
})

test('요약이 비면 앞의 요약을 쓰고, 위험 판단이 비면 앞의 판단을 쓴다', () => {
  expect(talk(light, { summary: null }).summary).toBe('혼자 발표한 이야기')
  expect(talk({ risk: 'hard' }, { risk: null }).risk).toBe('hard')
})

test('원래 대화는 바꾸지 않는다', () => {
  const before = createConversation('c1', new Date(2026, 11, 29))
  applyReply(before, 'a1', { text: '답', signals: DEFAULT_SIGNALS })
  expect(before.turns).toEqual([])
})
