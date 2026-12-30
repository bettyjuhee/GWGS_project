import { describe, expect, test, vi } from 'vitest'
import { parseReply, requestReply, SAFETY_CHECK_TEXT } from '@/lib/ai/parse-reply'
import { DEFAULT_SIGNALS } from '@/lib/conversation'

const good = {
  text: '셋이 사라진 자리를 혼자 메우셨네요.',
  risk: 'none',
  question: 'none',
  safetyAnswer: 'unanswered',
  memeLevel: 'full',
  summary: '혼자 발표한 이야기',
  face: 'neck',
  reaction: '셋이요...?',
  headline: '조장, 혼자 발표 끝까지 완주',
}
const json = (patch: object = {}) => JSON.stringify({ ...good, ...patch })

describe('parseReply', () => {
  test('맞는 값은 그대로 받는다', () => {
    const { text, ...signals } = good
    expect(parseReply(json())).toEqual({ text, signals })
  })

  test.each(['', '{"text": "잘린', 'null', '[]', '"글자"', '{}'])('깨지거나 빈 답은 기본값이 된다: %j', (raw) => {
    expect(parseReply(raw)).toEqual({ text: null, signals: DEFAULT_SIGNALS })
  })

  test('틀린 값만 기본값으로 바꾼다', () => {
    const { signals } = parseReply(
      json({ memeLevel: 'FULL', face: 'reading', question: 1, safetyAnswer: 'yes', summary: '  ' }),
    )
    expect(signals).toEqual({ ...DEFAULT_SIGNALS, risk: 'none' })
  })

  test('너무 긴 반응, 제목, 요약은 쓰지 않는다', () => {
    const { signals } = parseReply(
      json({ reaction: '가'.repeat(21), headline: '가'.repeat(29), summary: '가'.repeat(61) }),
    )
    expect(signals).toMatchObject({ reaction: null, headline: null, summary: null })
  })

  test.each(['off', 'mild'])('밈 단계가 %s이면 밈을 모두 뺀다', (memeLevel) => {
    expect(parseReply(json({ memeLevel })).signals).toMatchObject({ memeLevel: 'off', reaction: null, headline: null })
  })

  test.each(['hard', 'danger', undefined])('위험 판단이 %s이면 AI가 풀밈이라 해도 끈다', (risk) => {
    expect(parseReply(json({ risk })).signals).toMatchObject({ memeLevel: 'off', reaction: null, headline: null })
  })
})

describe('requestReply', () => {
  const answers = (...list: (string | Error)[]) =>
    vi.fn(async () => {
      const next = list.shift()
      if (next === undefined) throw new Error('요청이 너무 많음')
      if (next instanceof Error) throw next
      return next
    })

  test('다 채워져 있으면 한 번만 요청한다', async () => {
    const request = answers(json())
    expect((await requestReply(request)).text).toBe(good.text)
    expect(request).toHaveBeenCalledTimes(1)
  })

  test('위험 판단이 비면 한 번 더 요청해 그 답을 쓴다', async () => {
    const request = answers(json({ risk: null }), json({ text: '두 번째 답' }))
    expect((await requestReply(request)).text).toBe('두 번째 답')
    expect(request).toHaveBeenCalledTimes(2)
  })

  test('두 번 모두 비면 안전 확인 질문을 한다 (D6)', async () => {
    const request = answers(json({ risk: '' }), '깨진 답')
    expect(await requestReply(request)).toEqual({
      text: SAFETY_CHECK_TEXT,
      signals: { ...DEFAULT_SIGNALS, question: 'safety' },
    })
    expect(request).toHaveBeenCalledTimes(2)
  })

  test('다시 요청하다 실패해도 안전 확인 질문을 한다', async () => {
    expect((await requestReply(answers('', new Error('한도 소진')))).text).toBe(SAFETY_CHECK_TEXT)
  })

  test('첫 답이 위험하다고 했으면 두 번째 답이 가벼워도 위험을 유지한다', async () => {
    const reply = await requestReply(answers(json({ text: '', risk: 'danger' }), json()))
    expect(reply).toMatchObject({ text: SAFETY_CHECK_TEXT, signals: { risk: 'danger', memeLevel: 'off' } })
  })

  test('첫 요청의 오류는 그대로 던진다 (T8)', async () => {
    await expect(requestReply(answers(new Error('한도 소진')))).rejects.toThrow('한도 소진')
  })
})
