'use client'

import { PillButton } from './pill-button'
import { useDialog } from './use-dialog'

/** 지우기 전에 한 번 더 묻는다 (H7). */
export function ConfirmDialog({
  title,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  title: string
  confirmLabel: string
  onConfirm: () => void
  onClose: () => void
}) {
  const cancelRef = useDialog(true, onClose)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 px-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        className="screen-in flex w-full max-w-[343px] flex-col gap-6 rounded-card bg-surface p-5"
      >
        <div className="flex flex-col gap-1">
          <h2 id="confirm-title" className="text-lg font-bold text-foreground">
            {title}
          </h2>
          <p id="confirm-desc" className="text-base leading-relaxed text-muted-foreground">
            지우면 되돌릴 수 없어요.
          </p>
        </div>
        <div className="flex gap-2">
          <PillButton ref={cancelRef} variant="outline" className="flex-1" onClick={onClose}>
            취소
          </PillButton>
          <PillButton className="flex-1" onClick={onConfirm}>
            {confirmLabel}
          </PillButton>
        </div>
      </div>
    </div>
  )
}
