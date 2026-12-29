'use client'

import { screenDefaults } from '@/lib/sample-data'
import type { MemeLevel, ScreenId } from '@/lib/types'
import { cn } from '@/lib/utils'

export type PreviewTarget = ScreenId | 'help'

const levels: MemeLevel[] = ['full', 'mild', 'off']

/** 시안 확인용 도구. 실제 앱에서는 이 컴포넌트만 지우면 된다. */
export function PreviewBar({
  target,
  memeLevel,
  onTarget,
  onMemeLevel,
}: {
  target: PreviewTarget
  memeLevel: MemeLevel
  onTarget: (t: PreviewTarget) => void
  onMemeLevel: (l: MemeLevel) => void
}) {
  return (
    <div
      role="region"
      aria-label="시안 보기 도구"
      className="relative z-50 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 bg-call px-3 py-2 font-sans text-sm text-call-foreground"
    >
      <span className="font-bold">시안 보기</span>
      <label className="flex items-center gap-2">
        <span className="sr-only">화면 고르기</span>
        <select
          value={target}
          onChange={(e) => onTarget(e.target.value as PreviewTarget)}
          className="min-h-11 rounded-md border border-call-foreground/40 bg-call px-2 text-sm text-call-foreground"
        >
          {(Object.keys(screenDefaults) as ScreenId[]).map((id) => (
            <option key={id} value={id}>
              {screenDefaults[id].label}
            </option>
          ))}
          <option value="help">메뉴 도움받을 곳</option>
        </select>
      </label>
      <div role="group" aria-label="memeLevel" className="flex overflow-hidden rounded-md border border-call-foreground/40">
        {levels.map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={memeLevel === l}
            onClick={() => onMemeLevel(l)}
            className={cn(
              'min-h-11 min-w-12 px-2 text-sm',
              memeLevel === l ? 'bg-call-foreground text-call font-bold' : 'text-call-foreground',
            )}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  )
}
