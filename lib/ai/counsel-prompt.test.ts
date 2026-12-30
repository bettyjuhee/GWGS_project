import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { buildCounselPrompt, COUNSEL_RULES } from '@/lib/ai/counsel-prompt'
import {
  AI_FACES,
  AI_QUESTIONS,
  DEFAULT_SIGNALS,
  MEME_LEVELS,
  RISK_LEVELS,
  SAFETY_ANSWERS,
} from '@/lib/conversation'

const base = buildCounselPrompt({ memeLevel: null, safety: 'not-needed' })

test('상담 규칙이 PRD 8번과 글자까지 같다', () => {
  const prd = readFileSync('docs/feel-log-mvp-prd.md', 'utf8')
  const section = prd.split('## **8')[1].split('### ')[0]
  const rules = [...section.matchAll(/^\d+\. (.+?)\s*$/gm)].map((m) => m[1])
  expect(rules).toHaveLength(10)
  expect([...COUNSEL_RULES]).toEqual(rules)
  for (const rule of rules) expect(base).toContain(rule)
})

test('화면이 받을 값의 이름과 고를 말이 지시문에 모두 있다', () => {
  const values = base.split('# 넘겨줄 값')[1]
  for (const key of ['text', ...Object.keys(DEFAULT_SIGNALS)]) expect(values).toContain(`- ${key}:`)
  for (const v of [...MEME_LEVELS, ...RISK_LEVELS, ...AI_FACES, ...AI_QUESTIONS, ...SAFETY_ANSWERS]) {
    expect(values).toContain(v)
  }
})

describe('대화 상태', () => {
  test('알릴 상태가 없으면 덧붙이지 않는다', () => {
    expect(base).not.toContain('# 지금 대화의 상태')
  })

  test('한번 꺼진 밈은 계속 꺼 두라고 알린다', () => {
    expect(buildCounselPrompt({ memeLevel: 'off', safety: 'not-needed' })).toContain('이미 off다')
  })

  test('안전을 확인하지 못했으면 다시 물으라고 알린다 (N1, N5)', () => {
    const prompt = buildCounselPrompt({ memeLevel: 'off', safety: 'unconfirmed' })
    expect(prompt).toContain('아직 안전을 확인하지 못했다')
    expect(prompt).toContain('이미 off다')
  })

  test('바로 앞에서 무엇을 물었는지 알린다', () => {
    const after = (asked: 'suicide' | 'safety') => buildCounselPrompt({ memeLevel: 'off', safety: 'not-needed', asked })
    expect(after('suicide')).toContain('바로 앞에서 자살을 생각하는지 물었다')
    expect(after('safety')).toContain('바로 앞에서 지금 안전한지 물었다')
    expect(base).not.toContain('바로 앞에서')
  })

  test('여러 번 들은 뒤에는 조언할 때라고 알리고, 안전을 묻는 중에는 알리지 않는다 (C6)', () => {
    const at = (userTurns: number, asked: 'none' | 'safety' = 'none') =>
      buildCounselPrompt({ memeLevel: 'full', safety: 'not-needed', asked, userTurns })
    expect(at(3)).toContain('구체적인 조언 하나')
    expect(at(2)).not.toContain('구체적인 조언 하나')
    expect(at(3, 'safety')).not.toContain('구체적인 조언 하나')
  })

  test('안전을 확인한 뒤에도 새 위험 신호를 보라고 알린다', () => {
    expect(buildCounselPrompt({ memeLevel: 'off', safety: 'confirmed' })).toContain('다시 danger로')
  })
})
