export type MemeLevel = 'full' | 'off'

export type PillowFace = 'listening' | 'surprised' | 'yar' | 'neck' | 'reading' | 'drained'

export type ScreenId =
  | 'intro'
  | 'member'
  | 's0'
  | 's1-notice'
  | 's1-date'
  | 's1a'
  | 's1b'
  | 's1c'
  | 's1d'
  | 's1d-offline'
  | 's1d-card'
  | 's1e'
  | 's1f'
  | 's1f-safe'
  | 's2'
  | 's3'
  | 's4'

export type ChatMessage =
  | { id: string; from: 'me' | 'ai'; text: string }
  /** 앱이 건네는 안내 한 줄 */
  | { id: string; from: 'note'; text: string }
  | { id: string; from: 'sticker'; text: string; dashed?: boolean }
  | { id: string; from: 'pillow'; face: PillowFace }
