import { Menu } from 'lucide-react'

export function TopBar({ title, onMenu }: { title: string; onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex min-h-14 items-center justify-between bg-band px-4">
      <h1 className="text-lg font-bold text-foreground">{title}</h1>
      <button
        type="button"
        onClick={onMenu}
        aria-label="메뉴 열기: 도움받을 곳"
        aria-haspopup="dialog"
        className="flex size-11 items-center justify-center rounded-full text-foreground hover:bg-background/60 focus-visible:outline-2 focus-visible:outline-foreground"
      >
        <Menu className="size-6" aria-hidden="true" />
      </button>
    </header>
  )
}
