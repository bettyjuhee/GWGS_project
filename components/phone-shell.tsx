import type { ReactNode } from 'react'
import type { MemeLevel } from '@/lib/types'

export function PhoneShell({
  memeLevel,
  children,
}: {
  memeLevel: MemeLevel
  children: ReactNode
}) {
  return (
    <div
      data-meme={memeLevel}
      className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-background text-foreground min-[431px]:border-x min-[431px]:border-divider"
    >
      {children}
    </div>
  )
}
