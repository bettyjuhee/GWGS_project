import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type PillVariant = 'primary' | 'outline' | 'call'

const variantClass: Record<PillVariant, string> = {
  primary: 'bg-mine text-foreground hover:bg-mine',
  outline: 'border-2 border-btn-line bg-background text-foreground hover:bg-soft',
  call: 'bg-call text-call-foreground hover:bg-call',
}

export function PillButton({
  variant = 'primary',
  block = false,
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, 'variant' | 'size'> & { variant?: PillVariant; block?: boolean }) {
  return (
    <Button
      className={cn(
        'h-auto min-h-11 rounded-full px-5 py-2 text-base font-bold whitespace-normal',
        variantClass[variant],
        block && 'w-full min-h-12',
        className,
      )}
      {...props}
    />
  )
}
