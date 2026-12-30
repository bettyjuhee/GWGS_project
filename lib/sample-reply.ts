/**
 * AI를 연결하기 전 화면을 눌러 보기 위한 예시 답.
 * 위험을 판단하는 코드가 아니다. 실제 판단은 lib/ai와 lib/apply-reply.ts가 한다.
 */
import { SAFETY_CHECK_TEXT } from './ai/parse-reply'
import { afterHardChoice, dangerTalk, safeTalk, type HardTalkChoice } from './sample-data'
import type { ChatMessage, MemeLevel } from './types'

export type SampleTalk = {
  id: string
  level: MemeLevel
  /** 자살이나 자해 이야기를 나눴다 */
  hard: boolean
  /** 지금 위험하고 안전을 확인하지 못했다 */
  danger: boolean
  messages: ChatMessage[]
}

type NewId = (prefix: string) => string
const say = (talk: SampleTalk, newId: NewId, messages: ChatMessage[]): SampleTalk => ({
  ...talk,
  messages: [...talk.messages, ...messages.map((m) => ({ ...m, id: newId('ai') }))],
})
const ai = (text: string): ChatMessage => ({ id: '', from: 'ai', text })
const SAFETY_QUESTION = afterHardChoice.at(-1)!

export function answerChoice(talk: SampleTalk, choice: HardTalkChoice, newId: NewId): SampleTalk {
  if (choice === '아니요') {
    return say({ ...talk, hard: false }, newId, [
      ai('말해 줘서 고마워요. 요즘 어떤 일이 가장 지치게 했는지 들려줄래요?'),
    ])
  }
  return say({ ...talk, hard: true }, newId, afterHardChoice)
}

export function sampleReply(talk: SampleTalk, text: string, newId: NewId): SampleTalk {
  const lastAsked = talk.messages.findLast((m) => m.from === 'ai')
  const askedSafety =
    talk.danger || (lastAsked?.from === 'ai' && 'text' in SAFETY_QUESTION && lastAsked.text === SAFETY_QUESTION.text)

  if (askedSafety) {
    // 분명히 안전하다고 했을 때만 확인된 것으로 본다 (N1). 흐린 답에는 다시 묻는다 (N5).
    const saidSafe = /(^|[\s,.])안전(해요|합니다|해)[.!]?$/.test(text) && !/(^|\s)(안|못)\s+안전/.test(text)
    if (saidSafe) return say({ ...talk, danger: false }, newId, [safeTalk.at(-1)!])
    if (!talk.danger && /안전하지|안 안전|아니|위험/.test(text)) {
      return say({ ...talk, hard: true, danger: true }, newId, [dangerTalk.at(-1)!])
    }
    return say(talk, newId, [ai(SAFETY_CHECK_TEXT)])
  }
  return say(talk, newId, [ai('그랬군요. 그때 마음은 어땠어요?')])
}
