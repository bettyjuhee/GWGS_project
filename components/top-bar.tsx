import { ChevronLeft, Menu } from 'lucide-react'

const iconButton =
  'flex size-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-background/60 focus-visible:outline-2 focus-visible:outline-foreground'

export function TopBar({ title, onMenu, onBack }: { title: string; onMenu: () => void; onBack?: () => void }) {
  return (
    <header className={`sticky top-0 z-20 flex min-h-14 items-center bg-band pr-4 ${onBack ? 'pl-1' : 'pl-4'}`}>
      {onBack && (
        <button type="button" onClick={onBack} aria-label="뒤로" className={iconButton}>
          <ChevronLeft className="size-6" aria-hidden="true" />
        </button>
      )}
      <h1 className="flex-1 text-lg font-bold text-foreground">{title}</h1>
      <button
        type="button"
        onClick={onMenu}
        aria-label="메뉴 열기: 도움받을 곳"
        aria-haspopup="dialog"
        className={iconButton}
      >
        <Menu className="size-6" aria-hidden="true" />
      </button>
    </header>
  )
}
