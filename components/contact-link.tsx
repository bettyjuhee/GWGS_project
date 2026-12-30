'use client'

import type { ComponentProps } from 'react'
import { useFeelLog } from './feel-log-context'
import { PillLink } from './pill-button'

/** 휴대폰의 전화 화면을 연다 (K6). 바로 걸리지 않고, 사용자가 한 번 더 눌러야 걸린다. */
export function CallLink({ number, children, ...props }: { number: '119' | '109' } & ComponentProps<typeof PillLink>) {
  const { notify } = useFeelLog()
  return (
    <PillLink
      href={`tel:${number}`}
      variant="call"
      aria-label={`${number}에 전화하기`}
      onClick={() => notify(`전화 화면이 열리지 않으면 ${number}에 직접 전화해 주세요.`)}
      {...props}
    >
      {children ?? '전화하기'}
    </PillLink>
  )
}

/** 받는 사람은 문자 화면에서 고른다. */
export function TextSomeoneLink() {
  const { notify } = useFeelLog()
  return (
    <PillLink
      href="sms:"
      variant="outline"
      block
      onClick={() => notify('문자 화면이 열리지 않으면 곁에 와 줄 사람에게 직접 연락해 주세요.')}
    >
      곁에 와 줄 사람에게 연락하기
    </PillLink>
  )
}
