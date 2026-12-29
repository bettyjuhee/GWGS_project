import type { Song } from './conversation'

/** 노래를 들을 수 있는 곳 (P7). 유튜브와 유튜브뮤직은 확인한 영상으로 바로 가고, 스포티파이는 검색 결과를 연다. */
export function songLinks({ title, artist, videoId }: Pick<Song, 'title' | 'artist' | 'videoId'>) {
  const id = encodeURIComponent(videoId)
  return [
    { name: '유튜브', url: `https://www.youtube.com/watch?v=${id}` },
    { name: '유튜브뮤직', url: `https://music.youtube.com/watch?v=${id}` },
    { name: '스포티파이에서 찾기', url: `https://open.spotify.com/search/${encodeURIComponent(`${artist} ${title}`)}` },
  ]
}
