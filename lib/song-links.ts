import type { Song } from './conversation'

/**
 * 노래를 들을 수 있는 곳 (P7). AI가 영상 주소를 지어내면 엉뚱한 곳이 열리므로,
 * 주소는 AI에게 받지 않고 제목과 가수로 검색 링크를 만든다.
 */
export function songLinks({ title, artist }: Pick<Song, 'title' | 'artist'>) {
  const query = encodeURIComponent(`${artist} ${title}`)
  return [
    { name: '유튜브', url: `https://www.youtube.com/results?search_query=${query}` },
    { name: '유튜브뮤직', url: `https://music.youtube.com/search?q=${query}` },
    { name: '스포티파이', url: `https://open.spotify.com/search/${query}` },
  ]
}
