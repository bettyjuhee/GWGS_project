import { expect, test } from 'vitest'
import { songLinks } from '@/lib/song-links'

test('확인한 영상 링크와 스포티파이 검색 링크를 만든다', () => {
  const [youtube, music, spotify] = songLinks({ title: '밤/낮 & #1?', artist: '가수', videoId: 'abc_def-123' })
  expect(new URL(youtube.url).searchParams.get('v')).toBe('abc_def-123')
  expect(new URL(music.url).searchParams.get('v')).toBe('abc_def-123')
  expect(decodeURIComponent(new URL(spotify.url).pathname)).toBe('/search/가수 밤/낮 & #1?')
})
