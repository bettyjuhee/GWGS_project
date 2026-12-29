'use client'

import { PillButton } from '../pill-button'
import { useFeelLog } from '../feel-log-context'

export function S4Closing({ onRecords }: { onRecords: () => void }) {
  const { onCall } = useFeelLog()

  return (
    <main className="flex flex-1 flex-col gap-5 px-5 py-8">
      <p className="text-pretty text-lg leading-relaxed text-foreground">
        오늘은 마음속에 오래 담아둔 이야기를 꺼내 주셨어요. 저에게 털어놓아 주셔서 고마워요.
      </p>
      <p className="text-pretty text-base leading-relaxed text-foreground">
        저와 이야기하는 것만으로 풀리지 않는다면, 기관의 도움을 받는 것도 하나의 방법이라고 생각해요.
      </p>
      <div className="flex items-center justify-between gap-3 border-t border-divider pt-4">
        <span className="text-sm leading-relaxed text-muted-foreground">자살예방상담전화 109 (24시간)</span>
        <PillButton variant="outline" onClick={() => onCall('109')} aria-label="109에 전화하기">
          전화하기
        </PillButton>
      </div>
      <div className="mt-auto">
        <PillButton block onClick={onRecords}>
          기록으로
        </PillButton>
      </div>
    </main>
  )
}
