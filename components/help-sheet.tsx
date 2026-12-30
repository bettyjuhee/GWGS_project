'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { notice } from '@/lib/sample-data'
import { CallLink } from './contact-link'
import { PillButton } from './pill-button'
import { useDialog } from './use-dialog'

const lines = [
  { number: '119', desc: '지금 위험하거나 다쳤을 때' },
  { number: '109', desc: '자살예방상담전화 (24시간)' },
] as const

export function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeRef = useDialog(open, onClose)
  const [showNotice, setShowNotice] = useState(false)

  if (!open) return null

  return (
    <div
      data-meme="off"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-title"
      className="screen-in fixed inset-y-0 left-1/2 z-40 flex w-full max-w-[430px] -translate-x-1/2 flex-col overflow-y-auto bg-surface text-foreground"
    >
      <div className="sticky top-0 flex min-h-14 shrink-0 items-center justify-between bg-band px-4">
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
            <CallLink number={l.number} />
          </li>
        ))}
        <li className="flex flex-col border-b border-divider py-4">
          <span className="text-base font-bold text-foreground">학교 학생상담센터</span>
          <span className="text-base leading-relaxed text-muted-foreground">(학교 이름과 번호 넣기)</span>
        </li>
      </ul>
      <div className="flex flex-col items-start gap-3 px-4 py-5">
        <PillButton variant="outline" aria-expanded={showNotice} onClick={() => setShowNotice((v) => !v)}>
          안내문 다시 보기
        </PillButton>
        {showNotice && <p className="text-base leading-relaxed text-foreground">{notice}</p>}
        <p className="text-base leading-relaxed text-muted-foreground">이 앱은 진단이나 치료를 대신하지 않아요.</p>
      </div>
    </div>
  )
}
