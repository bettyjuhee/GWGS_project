import type { Ai } from '@/lib/ai/ask'
import { DEFAULT_SIGNALS } from '@/lib/conversation'
import { sampleCard } from './sample-data'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** 인터넷 없이 여는 시안에서 AI 대신 쓰는 정해진 답. 실제 앱에서는 쓰지 않는다. */
export const sampleAi: Ai = {
  async reply() {
    await wait(1000)
    return { text: '(시안이라 정해진 답이 나와요) 그랬군요. 그때 마음은 어땠어요?', signals: { ...DEFAULT_SIGNALS, risk: 'none', memeLevel: 'full' } }
  },
  async card() {
    await wait(2000)
    return { card: sampleCard, closing: null }
  },
}
