'use client'

import { memeCopy } from '@/lib/meme-copy'
import { useFeelLog } from '../feel-log-context'
import { StatusMessage } from '../status-message'

export function S1CMaking() {
  const full = useFeelLog().memeLevel === 'full'
  return (
    <StatusMessage
      role="status"
      face="reading"
      sticker={memeCopy.making}
      title={
        full ? '오늘 이야기를 처음부터 다시 읽고 한 장으로 적는 중이에요 . . .' : '한 장으로 적는 중이에요 . . .'
      }
    >
      <p className="text-base leading-relaxed text-muted-foreground">나갔다 와도 쓴 글은 남아 있어요.</p>
    </StatusMessage>
  )
}
