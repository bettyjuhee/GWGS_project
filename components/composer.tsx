'use client'

import { useId } from 'react'
import { PillButton } from './pill-button'

export type ComposerAction = {
  label: string
  onClick: () => void
  variant?: 'primary' | 'outline'
  needsText?: boolean
}

export function Composer({
  placeholder,
  value,
  onChange,
  actions,
}: {
  placeholder: string
  value: string
  onChange: (value: string) => void
  actions: ComposerAction[]
}) {
  const id = useId()
  const empty = value.trim().length === 0

  return (
    <div className="sticky bottom-0 z-10 flex flex-col gap-2 border-t border-divider bg-surface px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
      <label htmlFor={id} className="sr-only">
        {placeholder}
      </label>
      <textarea
        id={id}
        rows={2}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="max-h-40 min-h-12 w-full resize-none rounded-button border border-control field-sizing-content bg-soft px-4 py-3 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground focus-visible:outline-solid"
      />
      <div className="flex flex-wrap justify-end gap-2">
        {actions.map((a) => (
          <PillButton
            key={a.label}
            variant={a.variant ?? 'primary'}
            onClick={a.onClick}
            disabled={a.needsText && empty}
          >
            {a.label}
          </PillButton>
        ))}
      </div>
    </div>
  )
}
