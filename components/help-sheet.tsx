'use client'

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { PillButton } from './pill-button'
import { useFeelLog } from './feel-log-context'

const lines = [
  { number: '119', desc: '지금 위험하거나 다쳤을 때' },
  { number: '109', desc: '자살예방상담전화 (24시간)' },
]

export function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { onCall } = useFeelLog()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      data-meme="off"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-title"
      className="screen-in fixed inset-y-0 left-1/2 z-40 flex w-full max-w-[430px] -translate-x-1/2 flex-col overflow-y-auto bg-background text-foreground"
    >
      <div className="flex min-h-14 items-center justify-between bg-band px-4">
        <h2 id="help-title" className="text-lg font-bold text-foreground">
          도움받을 곳
        </h2>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="flex size-11 items-center justify-center rounded-full text-foreground focus-visible:outline-2 focus-visible:outline-foreground"
        >
          <X className="size-6" aria-hidden="true" />
        </button>
      </div>
      <ul className="flex flex-col px-4">
        {lines.map((l) => (
          <li key={l.number} className="flex items-center justify-between gap-4 border-b border-divider py-4">
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-foreground">{l.number}</span>
              <span className="text-base leading-relaxed text-muted-foreground">{l.desc}</span>
            </div>
            <PillButton variant="call" onClick={() => onCall(l.number)} aria-label={`${l.number}에 전화하기`}>
              전화하기
            </PillButton>
          </li>
        ))}
        <li className="flex flex-col border-b border-divider py-4">
          <span className="text-base font-bold text-foreground">학교 학생상담센터</span>
          <span className="text-base leading-relaxed text-muted-foreground">(학교 이름과 번호 넣기)</span>
        </li>
      </ul>
      <p className="px-4 py-5 text-base leading-relaxed text-muted-foreground">
        이 앱은 진단이나 치료를 대신하지 않아요.
      </p>
    </div>
  )
}
