'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { useFeelLog } from './feel-log-context'

export function MemeSticker({
  children,
  dashed = false,
  onClick,
  pressed,
  className,
}: {
  children: ReactNode
  dashed?: boolean
  onClick?: () => void
  pressed?: boolean
  className?: string
}) {
  const { memeLevel } = useFeelLog()
  if (memeLevel !== 'full') return null

  const base = cn(
    'sticker-in inline-block -rotate-2 rounded-sticker bg-sticker px-3 py-1.5 text-base font-bold leading-snug text-foreground',
    dashed && 'border-2 border-dashed border-foreground/40',
    className,
  )

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={pressed}
        className={cn(base, 'min-h-11 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground')}
      >
        {children}
      </button>
    )
  }

  return <span className={base}>{children}</span>
}
