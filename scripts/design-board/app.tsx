import { createRoot } from 'react-dom/client'
import { FeelLogApp } from '@/components/feel-log-app'
import { screenInfo } from '@/lib/screen-copy'
import type { ScreenId } from '@/lib/types'
import { sampleBackend } from './sample-backend'
import * as starts from './starts'

/** 주소 끝에 #s1e나 #s2-off를 붙이면 그 화면부터, 아무것도 없으면 처음 쓰는 사람의 첫 화면부터 보여준다. */
const extra: Record<string, starts.Start> = {
  'greeting': starts.greetingStart('full'),
  'greeting-off': starts.greetingStart('off'),
  'greeting-hard': starts.hardGreetingStart,
  'cards': { ...starts.startOf('s0', 'full'), tab: 'cards' },
  'cards-off': { ...starts.startOf('s0', 'off'), tab: 'cards' },
  'one': { screen: 's0', records: starts.startOf('s2', 'full').records },
  'many': starts.manyRecords,
  'long-card': starts.longCard,
  'long-talk': starts.longTalk,
  's1d-hard': starts.hardTrouble('s1d'),
  's1d-card-hard': starts.hardTrouble('s1d-card'),
}
const key = location.hash.slice(1)
const screen = key.replace(/-off$/, '') as ScreenId
const start =
  extra[key] ??
  (screen in screenInfo ? starts.startOf(screen, key.endsWith('-off') ? 'off' : screenInfo[screen].memeLevel) : undefined)

window.addEventListener('hashchange', () => location.reload())
createRoot(document.getElementById('root')!).render(<FeelLogApp start={start} backend={sampleBackend} />)
