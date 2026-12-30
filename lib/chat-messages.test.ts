import { expect, test } from 'vitest'
import { HELP_NOTE, toMessages } from '@/lib/chat-messages'
import { DEFAULT_SIGNALS, type AiSignals, type Turn } from '@/lib/conversation'

const me = (text: string): Turn => ({ id: text, from: 'me', text })
const ai = (id: string, signals: Partial<AiSignals>): Turn => ({
  id,
  from: 'ai',
  text: `답 ${id}`,
  signals: { ...DEFAULT_SIGNALS, risk: 'none', ...signals },
})
const kinds = (turns: Turn[]) => toMessages(turns).map((m) => m.from)

test('AI가 쓴 반응과 표정을 답 위에 보여준다', () => {
  expect(toMessages([ai('a', { memeLevel: 'full', reaction: '셋이요...?', face: 'surprised' })])).toMatchObject([
    { from: 'sticker', text: '셋이요...?' },
    { from: 'pillow', face: 'surprised' },
    { from: 'ai', text: '답 a' },
  ])
})

test('뒷목 짤은 대화에서 한 번만 나온다', () => {
  const neck = { memeLevel: 'full', reaction: '셋이요...?', face: 'neck' } as const
  expect(kinds([ai('a', neck), ai('b', neck)]).filter((k) => k === 'sticker')).toHaveLength(3)
})

test('밈이 꺼진 답에는 글만 있다', () => {
  expect(kinds([ai('a', { memeLevel: 'off', reaction: '셋이요...?' })])).toEqual(['ai'])
})

test('자살을 생각한다고 답하면 연락처 대신 메뉴를 알린다 (K9)', () => {
  const asked = ai('a', { risk: 'hard', question: 'suicide' })
  expect(toMessages([asked, me('네'), ai('b', { risk: 'hard', question: 'safety' })])[2]).toMatchObject({
    from: 'note',
    text: HELP_NOTE,
  })
  expect(kinds([asked, me('아니요'), ai('b', { risk: 'none' })])).not.toContain('note')
})
