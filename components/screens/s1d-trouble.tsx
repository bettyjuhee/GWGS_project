'use client'

import { DEFAULT_CLOSING } from '@/lib/closing'
import { memeCopy } from '@/lib/meme-copy'
import { Composer } from '../composer'
import { CallLink } from '../contact-link'
import { useFeelLog } from '../feel-log-context'
import { PillButton } from '../pill-button'
import { StatusMessage } from '../status-message'

export type Trouble = 'limit' | 'offline' | 'card'

const copy: Record<Trouble, { title: string; reason: string }> = {
  limit: {
    title: '쓴 글은 그대로 두었어요',
    reason: '지금은 답할 수 없어요. 앱을 쓰는 사람이 함께 쓰는 요청 한도를 다 썼어요. 조금 뒤에 다시 보내 주세요.',
  },
  offline: {
    title: '쓴 글은 그대로 두었어요',
    reason: '지금은 답을 받아오지 못했어요. 인터넷이 연결되어 있다면 잠시 뒤에 다시 보내 주세요.',
  },
  card: { title: '지금은 한 장을 만들지 못했어요', reason: '나눈 이야기는 그대로 있어요. 잠시 뒤에 다시 만들어 주세요.' },
}

/** 요청 한도(C12), 끊긴 연결(N4), 한 장을 만들지 못했을 때(N7) */
export function S1DTrouble({
  kind,
  hardTalk = false,
  draft,
  onDraft,
  onRetry,
}: {
  kind: Trouble
  /** 힘든 이야기 중이었으면 109를 함께 건넨다 (C12). */
  hardTalk?: boolean
  draft: string
  onDraft: (v: string) => void
  onRetry: () => void
}) {
  const { title, reason } = copy[kind]
  const off = useFeelLog().memeLevel === 'off'
  return (
    <>
      <StatusMessage role="alert" face="drained" sticker={kind === 'limit' ? memeCopy.drained : undefined} title={title}>
        <p className="text-base leading-relaxed text-pretty text-foreground">{reason}</p>
        {kind === 'card' && (
          <PillButton block onClick={onRetry}>
            다시 만들기
          </PillButton>
        )}
        {off && !hardTalk && kind !== 'card' && (
          <p className="text-sm font-medium text-muted-foreground">도움받을 곳은 위 메뉴에 있어요</p>
        )}
        {hardTalk && (
          <div className="flex w-full flex-col gap-2 border-t border-divider pt-4">
            <p className="text-base leading-relaxed text-foreground">{kind === 'card' ? DEFAULT_CLOSING : '기다리는 동안 바로 이야기할 수 있는 곳이에요.'}</p>
            <CallLink number="109" block>
              109에 전화하기 (24시간)
            </CallLink>
          </div>
        )}
      </StatusMessage>
      {kind !== 'card' && (
        <Composer
          placeholder="오늘 무슨 일 있었어요?"
          value={draft}
          onChange={onDraft}
          actions={[{ label: '다시 보내기', onClick: onRetry, needsText: true }]}
        />
      )}
    </>
  )
}
