/**
 * AI가 고른 노래가 실제로 있고 한국에서 볼 수 있는지 유튜브에서 확인한다 (P7).
 * 제목과 가수만 보내고 대화 내용은 보내지 않는다. 검색은 하루 100번까지 무료다.
 * 형식: https://developers.google.com/youtube/v3/docs/search/list (2026-12-29 확인)
 */
import type { Song } from '../conversation'

const ENDPOINT = 'https://www.googleapis.com/youtube/v3/search'
/** 후보를 모두 확인하는 데 쓰는 시간. 넘으면 노래 없이 한 장을 보여준다. */
const TIMEOUT_MS = 6_000

/** AI가 고른, 아직 확인하지 않은 노래 */
export type SongPick = Omit<Song, 'videoId'>

type SearchItem = { id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string } }

/** 원곡이 아닌 영상. 노래 제목에 원래 들어 있는 말이면 거르지 않는다. */
const NOT_ORIGINAL = ['cover', '커버', '노래방', 'karaoke', 'reaction', '리액션', 'instrumental', '1시간', '1hour', '강좌', 'tutorial']

/** 띄어쓰기, 기호, 대소문자, 악센트가 달라도 같은 글자로 본다. */
function normalize(text: string): string {
  return text
    .replace(/&(#39|quot|amp|lt|gt);/g, ' ')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

export function matchesSong({ title, artist }: SongPick, item: SearchItem): boolean {
  const [song, singer] = [normalize(title), normalize(artist)]
  const video = normalize(item.snippet?.title ?? '')
  const channel = normalize(item.snippet?.channelTitle ?? '')
  if (!song || !singer || !item.id?.videoId) return false
  if (NOT_ORIGINAL.some((word) => video.includes(word) && !song.includes(word))) return false
  if (channel.includes(singer)) return video.includes(song)
  // 가수 이름을 뺀 나머지에 제목이 있어야 한다. 가수와 제목이 겹치는 말을 두 번 세지 않는다.
  return video.includes(singer) && video.replace(singer, ' ').includes(song)
}

/** 앞에서부터 확인해 처음으로 찾은 곡을 돌려준다. 확인하지 못하면 null이고, 오류를 던지지 않는다. */
export async function findSong(picks: SongPick[], apiKey = process.env.YOUTUBE_API_KEY?.trim()): Promise<Song | null> {
  if (!apiKey) return null
  const signal = AbortSignal.timeout(TIMEOUT_MS)
  try {
    for (const pick of picks) {
      const query = new URLSearchParams({
        part: 'snippet',
        type: 'video',
        videoCategoryId: '10',
        regionCode: 'KR',
        maxResults: '5',
        q: `${pick.artist} ${pick.title}`,
      })
      const response = await fetch(`${ENDPOINT}?${query}`, { headers: { 'x-goog-api-key': apiKey }, signal })
      if (!response.ok) return null
      const { items = [] } = (await response.json()) as { items?: SearchItem[] }
      const videoId = items.find((item) => matchesSong(pick, item))?.id?.videoId
      if (videoId) return { ...pick, videoId }
    }
  } catch {
    // 노래를 확인하지 못해도 한 장은 보여준다.
  }
  return null
}
