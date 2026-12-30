import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono } from 'next/font/google'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './globals.css'

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-jetbrains',
})

/** 버셀 방문 통계. 끄려면 VISIT_STATS=off로 두고 다시 배포한다. */
const visitStats = process.env.NODE_ENV === 'production' && process.env.VISIT_STATS !== 'off'

export const metadata: Metadata = {
  title: '필로그 feel-log',
  description: '베개한테만 하는 얘기. 털어놓으면 오늘 이야기를 한 장으로 정리해 주는 앱 (시안)',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#DDF6EC',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className={`${jetbrainsMono.variable} bg-background`}>
      <body className="antialiased">
        {children}
        {visitStats && <Analytics />}
      </body>
    </html>
  )
}
