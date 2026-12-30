'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { PillowFace } from '@/lib/types'
import { useFeelLog } from './feel-log-context'

const BODY =
  'M18 20C34 26 50 16 100 16C150 16 166 26 182 20C190 17 194 24 190 32C183 46 188 56 188 75C188 94 183 104 190 118C194 126 190 133 182 130C166 124 150 134 100 134C50 134 34 124 18 130C10 133 6 126 10 118C17 104 12 94 12 75C12 56 17 46 10 32C6 24 10 17 18 20Z'

const dots = (r: number) => (
  <>
    <circle cx="74" cy="72" r={r} fill="currentColor" stroke="none" />
    <circle cx="126" cy="72" r={r} fill="currentColor" stroke="none" />
  </>
)

/** 눈과 입만 표정마다 바꾼다. 좌표는 200x150 그림 기준이다. */
const faces: Record<PillowFace, { label: string; fill: string; art: ReactNode }> = {
  listening: {
    label: '듣는 중',
    fill: 'fill-pillow',
    art: (
      <>
        {dots(5)}
        <path d="M91 84Q100 93 109 84" />
      </>
    ),
  },
  surprised: {
    label: '놀람',
    fill: 'fill-pillow',
    art: (
      <>
        {dots(7)}
        <path d="M66 55Q74 49 82 54M118 54Q126 49 134 55" />
        <ellipse cx="100" cy="92" rx="6" ry="8" fill="currentColor" stroke="none" />
      </>
    ),
  },
  yar: {
    label: '야르',
    fill: 'fill-sticker',
    art: (
      <>
        <path d="M65 75Q74 63 83 75M117 75Q126 63 135 75" />
        <path d="M88 84H112Q110 99 100 99Q90 99 88 84Z" fill="currentColor" />
      </>
    ),
  },
  neck: {
    label: '뒷목',
    fill: 'fill-pillow',
    art: <path d="M67 64L81 72L67 80M133 64L119 72L133 80M86 93Q91 86 96 92T106 92T115 90" />,
  },
  reading: {
    label: '읽는 중',
    fill: 'fill-pillow',
    art: <path d="M65 70Q74 79 83 70M117 70Q126 79 135 70M95 90H105" />,
  },
  drained: {
    label: '방전',
    fill: 'fill-drained',
    art: <path d="M66 74H82M118 74H134M90 93Q100 86 110 93" />,
  },
}

const widths = { sm: 'w-28', md: 'w-48', lg: 'w-64' }

export function Pillow({
  face = 'listening',
  size = 'md',
  always = false,
  white = false,
  className,
}: {
  face?: PillowFace
  size?: keyof typeof widths
  /** 앱 첫 화면처럼 브랜드 자체인 곳은 memeLevel off에서도 보인다. */
  always?: boolean
  /** 민트 바탕 위에 놓을 때 */
  white?: boolean
  className?: string
}) {
  const { memeLevel } = useFeelLog()
  if (memeLevel === 'off' && !always) return null

  const { label, fill, art } = faces[face]

  return (
    <svg
      role="img"
      aria-label={`베개 필로, ${label} 표정`}
      viewBox="0 0 200 150"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('h-auto max-w-full shrink-0 text-foreground', widths[size], className)}
    >
      <path d={BODY} strokeWidth="3" className={cn(white ? 'fill-surface' : fill, 'stroke-btn-line')} />
      {/* 모서리 주름과 박음질 */}
      <path
        d="M26 34Q34 38 38 46M174 34Q166 38 162 46M26 116Q34 112 38 104M174 116Q166 112 162 104"
        strokeWidth="3"
        className="stroke-btn-line"
      />
      <path d="M58 27Q100 23 142 27M58 123Q100 127 142 123" strokeWidth="2" strokeDasharray="5 6" className="stroke-btn-line" />
      <g className="fill-btn-line" opacity="0.45">
        <ellipse cx="55" cy="87" rx="9" ry="5.5" />
        <ellipse cx="145" cy="87" rx="9" ry="5.5" />
      </g>
      <g stroke="currentColor" strokeWidth="4">
        {art}
      </g>
    </svg>
  )
}
