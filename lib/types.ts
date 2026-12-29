export type MemeLevel = 'full' | 'mild' | 'off'

export type PillowFace = 'listening' | 'surprised' | 'yar' | 'neck' | 'reading' | 'drained'

export type ScreenId =
  | 's0'
  | 's1a'
  | 's1b'
  | 's1c'
  | 's1d'
  | 's1e'
  | 's1f'
  | 's2'
  | 's3'
  | 's4'
  | 's5'
  | 's6'

export type ChatMessage =
  | { id: string; from: 'me' | 'ai'; text: string }
  | { id: string; from: 'sticker'; text: string; dashed?: boolean }

export type Headline = { tag: string; title: string }

/** 나중에 AI 응답으로 채울 "오늘의 한 장" 데이터 */
export type DailyCard = {
  memeLevel: MemeLevel
  pillowFace: PillowFace
  reaction: string
  headline: Headline
  summary: string
  comfort: string
  advice: string
  action: { text: string; note: string }
  quote: string
  song: { title: string; artist: string; reason: string; linkLabel: string }
}

export type RecordEntry = { id: string; date: string; headline: Headline; isNew?: boolean }
