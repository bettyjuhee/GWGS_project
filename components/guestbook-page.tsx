'use client'

import { useRouter } from 'next/navigation'
import { Guestbook } from './guestbook'

/** 주소(/guestbook)로 바로 들어왔을 때의 방명록 */
export function GuestbookPage() {
  const router = useRouter()
  return <Guestbook memeLevel="full" onBack={() => router.push('/')} />
}
