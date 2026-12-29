import { expect, test } from 'vitest'
import { songLinks } from '@/lib/song-links'

test('세 곳의 검색 링크를 만들고 특수 문자에도 깨지지 않는다', () => {
  const links = songLinks({ title: '밤/낮 & #1?', artist: '가수' })
  expect(links.map((l) => l.name)).toEqual(['유튜브', '유튜브뮤직', '스포티파이'])
  const [youtube, music, spotify] = links.map((l) => new URL(l.url))
  expect(youtube.searchParams.get('search_query')).toBe('가수 밤/낮 & #1?')
  expect(music.searchParams.get('q')).toBe('가수 밤/낮 & #1?')
  expect(decodeURIComponent(spotify.pathname)).toBe('/search/가수 밤/낮 & #1?')
})
