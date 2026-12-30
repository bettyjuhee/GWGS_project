'use client'

import { PillButton } from '../pill-button'
import { Pillow } from '../pillow'

export function S0Splash({ onStart }: { onStart: () => void }) {
  return (
    <main className="flex flex-1 flex-col bg-band px-6 pt-10 pb-8">
      <div className="flex flex-1 flex-col items-center justify-center gap-10 text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="pillow-breathe">
            <Pillow face="listening" size="lg" always className="bg-surface" />
          </div>
          <div aria-hidden="true" className="pillow-shadow h-3 w-40 rounded-full bg-btn-line" />
        </div>

        <div className="rise-in flex flex-col items-center gap-3" style={{ animationDelay: '120ms' }}>
          <h1 className="flex flex-col items-center gap-1">
            <span className="text-5xl font-extrabold tracking-[-0.3px] text-foreground">필로그</span>
            <span className="font-mono text-sm text-muted-foreground">feel-log</span>
          </h1>
          <p className="text-balance text-lg leading-relaxed text-foreground">
            오늘 하루, 베개한테 먼저 말해요
          </p>
        </div>
      </div>

      <div className="rise-in flex flex-col items-center gap-3" style={{ animationDelay: '260ms' }}>
        <PillButton variant="call" block onClick={onStart}>
          베개 펴기
        </PillButton>
        <p className="text-sm leading-relaxed text-muted-foreground">수업용 시험판이에요</p>
      </div>
    </main>
  )
}
