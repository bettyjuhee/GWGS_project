import type { AiTurn, Turn } from './conversation'
import { memeCopy } from './meme-copy'
import type { ChatMessage } from './types'

export const HELP_NOTE = '도움받을 곳은 위 메뉴에 있어요'

/** 대화 기록을 화면에 보일 말풍선으로 바꾼다. 스티커와 필로는 밈이 꺼지면 화면이 숨긴다. */
export function toMessages(turns: Turn[]): ChatMessage[] {
  let previous: AiTurn | null = null
  let neckShown = false
  return turns.flatMap((turn): ChatMessage[] => {
    const { id, text } = turn
    if (turn.from === 'me') return [{ id, from: 'me', text }]

    const { reaction, face, risk, memeLevel } = turn.signals
    const messages: ChatMessage[] = []
    // “네”나 “모르겠어요” 뒤에는 연락처 대신 메뉴를 알린다 (K9).
    if (previous?.signals.question === 'suicide' && risk === 'hard') {
      messages.push({ id: `${id}-note`, from: 'note', text: HELP_NOTE })
    }
    if (memeLevel === 'full' && reaction) {
      messages.push({ id: `${id}-reaction`, from: 'sticker', text: reaction })
      if (face === 'neck' && !neckShown) {
        neckShown = true
        messages.push({ id: `${id}-meme`, from: 'sticker', text: memeCopy.chat.meme, dashed: true })
      }
      messages.push({ id: `${id}-face`, from: 'pillow', face })
    }
    previous = turn
    return [...messages, { id, from: 'ai', text }]
  })
}
