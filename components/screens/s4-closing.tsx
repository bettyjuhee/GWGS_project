'use client'

import { CallLink } from '../contact-link'
import { PillButton } from '../pill-button'

/** 자살이나 자해 이야기를 나눈 날에 한 번만 나온다 (K5). */
export function S4Closing({ closing, onRecords }: { closing: string; onRecords: () => void }) {
  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6">
      <div className="flex flex-1 flex-col justify-center gap-3">
        <p className="rounded-card border border-divider bg-surface px-5 py-6 text-lg leading-relaxed text-pretty whitespace-pre-line text-foreground">
          {closing}
        </p>
        <div className="flex items-center justify-between gap-3 px-1">
          <span className="text-sm leading-normal text-muted-foreground">자살예방상담전화 109 (24시간)</span>
          <CallLink number="109" variant="outline" />
        </div>
      </div>
      <PillButton block onClick={onRecords}>
        기록으로
      </PillButton>
    </main>
  )
}
