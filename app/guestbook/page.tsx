import type { Metadata } from 'next'
import { GuestbookPage } from '@/components/guestbook-page'

export const metadata: Metadata = { title: '방명록 | 필로그 feel-log' }

export default function Page() {
  return <GuestbookPage />
}
