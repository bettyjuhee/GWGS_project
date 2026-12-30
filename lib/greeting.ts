import { isHardTalk } from './apply-reply'
import type { Conversation } from './conversation'
import { longDate } from './dates'
import type { MemeLevel } from './types'

export type Greeting = { text: string; memeLevel: MemeLevel; askedAction: boolean }

/**
 * 다시 온 사람에게 건네는 시작 인사 (C3, C4). AI 없이 앱이 만든다.
 * records는 최근 대화가 앞에 온다. date는 사용자가 적은 날짜이고, 건너뛰었으면 null이다.
 * 지난 대화가 없으면 인사하지 않는다.
 */
export function greet(records: Conversation[], date: string | null): Greeting | null {
  const last = records[0]
  if (!last) return null

  // 같은 날 대화가 여러 개면 마지막 한 장의 행동을 묻는다 (N6).
  const day = date === null ? undefined : records.find((r) => r.date === date && r.card)

  if (isHardTalk(last) || (day && isHardTalk(day))) {
    return { text: '다시 와 줘서 고마워요. 그동안 마음은 좀 어땠어요?', memeLevel: 'off', askedAction: false }
  }

  // 밈 단계는 지난 대화를 이어받고, 모르면 끈다 (N2).
  const memeLevel = last.memeLevel ?? 'off'
  if (!day?.card || day.card.action.skipped) {
    return { text: '다시 와 줘서 반가워요. 오늘은 무슨 일이 있었어요?', memeLevel, askedAction: false }
  }
  return {
    text: `다시 와 줘서 반가워요. ${longDate(day.date)}에 이야기한 ‘${day.card.action.text}’는 해보셨어요? 꼭 해야 하는 건 아니니 안 했어도 괜찮아요.`,
    memeLevel,
    askedAction: true,
  }
}
