'use client'

import { cn } from '@/lib/utils'
import type { PillowFace } from '@/lib/types'
import { useFeelLog } from './feel-log-context'

const faces: Record<PillowFace, { eyes: [string, string]; mouth: string; label: string; box: string }> = {
  listening: { eyes: ['o', 'o'], mouth: 'w', label: '듣는 중', box: 'bg-pillow' },
  surprised: { eyes: ['O', 'O'], mouth: 'o', label: '놀람', box: 'bg-pillow' },
  yar: { eyes: ['^', '^'], mouth: 'v', label: '야르', box: 'bg-sticker' },
  neck: { eyes: ['>', '<'], mouth: '~', label: '뒷목', box: 'bg-pillow' },
  reading: { eyes: ['-', '-'], mouth: '.', label: '읽는 중', box: 'bg-pillow' },
  drained: { eyes: ['.', '.'], mouth: '_', label: '방전', box: 'bg-drained' },
}

export function Pillow({
  face = 'listening',
  size = 'md',
  always = false,
  className,
}: {
  face?: PillowFace
  size?: 'sm' | 'md' | 'lg'
  /** 앱 첫 화면처럼 브랜드 자체인 곳은 memeLevel off에서도 보인다. */
  always?: boolean
  className?: string
}) {
  const { memeLevel } = useFeelLog()
  if (memeLevel === 'off' && !always) return null

  const { eyes, mouth, label, box } = faces[face]
  const art = [
    '.-------------.',
    ` )  ${eyes[0]}     ${eyes[1]}  (`,
    `(      ${mouth}      )`,
    ' )           (',
    '.-------------.',
  ].join('\n')

  return (
    <div
      role="img"
      aria-label={`베개 필로, ${label} 표정`}
      className={cn(
        'inline-flex',
        box,
        size === 'lg' ? 'rounded-[44px] px-9 py-8' : size === 'md' ? 'rounded-[28px] px-6 py-5' : 'rounded-[28px] px-3 py-2',
        className,
      )}
    >
      <pre
        aria-hidden="true"
        className={cn(
          'font-mono leading-tight text-foreground',
          size === 'lg' ? 'text-xl' : size === 'md' ? 'text-base' : 'text-[11px]',
        )}
      >
        {art}
      </pre>
    </div>
  )
}
