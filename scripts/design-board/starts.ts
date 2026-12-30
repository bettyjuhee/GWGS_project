import type { AppStart } from '@/components/feel-log-app'
import { greet } from '@/lib/greeting'
import { conversation, dangerTalk, drainedDraft, hardTalk, safeTalk, sampleRecords } from '@/lib/sample-data'
import type { SampleTalk } from '@/lib/sample-reply'
import type { MemeLevel, ScreenId } from '@/lib/types'

export type Start = AppStart

const [team, career, , hard] = sampleRecords
const talk = (level: MemeLevel, messages = conversation, risk: Partial<SampleTalk> = {}): SampleTalk => ({
  id: 'sample-talk',
  level,
  hard: false,
  danger: false,
  messages,
  ...risk,
})

/** 화면마다 시안에 띄울 처음 상태 */
export function startOf(screen: ScreenId, level: MemeLevel): AppStart {
  const base: AppStart = { screen, level, talk: talk(level) }
  switch (screen) {
    case 's0':
    case 's1-date':
      return { ...base, records: level === 'off' ? sampleRecords.slice(1) : sampleRecords }
    case 's1d':
    case 's1d-offline':
      return { ...base, draft: drainedDraft, talk: talk(level, conversation.slice(0, -1)) }
    case 's1e':
      return { ...base, talk: talk('off', hardTalk, { hard: true }) }
    case 's1f':
      return { ...base, talk: talk('off', dangerTalk, { hard: true, danger: true }) }
    case 's1f-safe':
      return { ...base, talk: talk('off', safeTalk, { hard: true }) }
    case 's2':
    case 's3':
      return { ...base, records: [level === 'off' ? career : team] }
    case 's4':
      return { ...base, records: [hard] }
    default:
      return base
  }
}

export const greetingStart = (level: MemeLevel): AppStart => ({
  screen: 's1a',
  level,
  greeting: greet([level === 'off' ? career : team], level === 'off' ? career.date : team.date),
})
export const hardGreetingStart: AppStart = { screen: 's1a', level: 'off', greeting: greet([hard], hard.date) }

const longText = '떨리는 목소리로도 넷이 할 일을 끝까지 해냈고, 그 사이에 서운했던 마음을 숨기지 않고 여기까지 데려온 것만으로도 오늘은 충분히 애쓴 날이에요. '
/** 가장 긴 제목(28자)과 긴 문장. 조언과 노래는 비어 있다. */
export const longCard: AppStart = {
  screen: 's2',
  level: 'full',
  records: [
    {
      ...team,
      card: {
        ...team.card!,
        headline: '조장 없는 조별과제, 혼자서 발표까지 전부 완주해 냈다',
        whatHappened: longText.repeat(2),
        comfort: longText.repeat(2),
        advice: null,
        quote: longText.trim(),
        song: null,
      },
    },
  ],
}
export const longTalk: AppStart = {
  screen: 's1b',
  level: 'full',
  draft: longText.repeat(4),
  talk: talk(
    'full',
    Array.from({ length: 6 }, (_, i) => conversation.map((m) => ({ ...m, id: `${i}-${m.id}` }))).flat(),
  ),
}
export const manyRecords: AppStart = {
  screen: 's0',
  records: Array.from({ length: 20 }, (_, i) => ({ ...sampleRecords[i % 4], id: `many-${i}` })),
}
export const hardTrouble = (screen: ScreenId): AppStart => ({
  ...startOf(screen, 'off'),
  draft: '계속 잠이 안 와요',
  talk: talk('off', hardTalk, { hard: true }),
})
