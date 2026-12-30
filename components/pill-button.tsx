import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type PillVariant = 'primary' | 'outline' | 'start' | 'call'
type PillStyle = { variant?: PillVariant; block?: boolean }

const variantClass: Record<PillVariant, string> = {
  primary: 'bg-action text-foreground hover:bg-action/80',
  outline: 'border border-control bg-surface text-foreground hover:bg-soft',
  /** 대화를 시작하는 버튼. 검은 버튼은 전화에만 쓴다. */
  start: 'bg-label text-call-foreground hover:bg-label/90',
  call: 'bg-call text-call-foreground hover:bg-call/90',
}

const focusRing =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground focus-visible:outline-solid'

const pillClass = ({ variant = 'primary', block = false }: PillStyle) =>
  cn(
    'h-auto min-h-11 rounded-button px-5 py-2 text-base font-bold whitespace-normal active:brightness-95',
    focusRing,
    variantClass[variant],
    block && 'min-h-13 w-full',
  )

export function PillButton({
  variant,
  block,
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, 'variant' | 'size' | 'className'> & PillStyle & { className?: string }) {
  return <Button className={cn(pillClass({ variant, block }), className)} {...props} />
}

/** 전화, 문자, 노래처럼 앱 밖으로 나가는 버튼 */
export function PillLink({ variant, block, className, ...props }: ComponentProps<'a'> & PillStyle) {
  return (
    <a
      className={cn(
        'inline-flex shrink-0 items-center justify-center text-center transition-all',
        pillClass({ variant, block }),
        className,
      )}
      {...props}
    />
  )
}
