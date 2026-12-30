import { useEffect, useRef } from 'react'

/** 창이 열리면 첫 버튼으로 초점을 옮기고, Esc로 닫고, 닫히면 원래 자리로 돌려놓는다. */
export function useDialog(open: boolean, onClose: () => void) {
  const firstRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const before = document.activeElement
    firstRef.current?.focus()
    return () => {
      // 뒤 화면의 inert가 풀린 다음에 초점을 옮긴다.
      setTimeout(() => before instanceof HTMLElement && before.isConnected && before.focus({ preventScroll: true }))
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return firstRef
}
