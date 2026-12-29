import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { findSong, matchesSong } from '@/lib/ai/find-song'

const video = (title: string, channelTitle = '채널', videoId = 'abcdefghijk') => ({
  id: { videoId },
  snippet: { title, channelTitle },
})
const pick = (artist: string, title: string) => ({ artist, title, reason: '이유' })

describe('matchesSong', () => {
  test.each([
    [pick('아이유', '밤편지'), video('[MV] IU(아이유) _ Through the Night(밤편지)', '1theK (원더케이)')],
    [pick('옥상달빛', '수고했어, 오늘도'), video('수고했어 오늘도', '옥상달빛 - Topic')],
    [pick('Sigur Ros', 'Svefn-g-englar'), video('Sigur Rós - Svefn-g-englar')],
    [pick('A&B', "Don't Go"), video('A&amp;B - Don&#39;t Go')],
    [pick('가수', 'Cover Me'), video('가수 - Cover Me')],
  ])('같은 노래를 알아본다: %j', (song, item) => {
    expect(matchesSong(song, item)).toBe(true)
  })

  test.each([
    ['가수가 다름', pick('하이라이트', '한숨'), video('이하이 - 한숨 M/V', 'LeeHi')],
    ['제목이 다름', pick('아이유', '없는 노래'), video('아이유 - 밤편지', '아이유')],
    ['커버 영상', pick('아이유', '밤편지'), video('아이유 - 밤편지 COVER by 누군가')],
    ['노래방 영상', pick('아이유', '밤편지'), video('밤편지 - 아이유 [노래방]')],
    ['영상 번호 없음', pick('아이유', '밤편지'), { snippet: { title: '아이유 밤편지' } }],
    ['가수와 이름이 같은 제목', pick('혁오', '혁오'), video('혁오 - 위잉위잉')],
  ])('다른 영상은 거른다: %s', (_, song, item) => {
    expect(matchesSong(song, item)).toBe(false)
  })
})

describe('findSong', () => {
  const youtube = vi.fn<typeof fetch>()
  beforeEach(() => void vi.stubGlobal('fetch', youtube))
  afterEach(() => void youtube.mockReset())
  const found = (...items: object[]) => async () => Response.json({ items })
  const night = pick('아이유', '밤편지')

  test('없는 곡은 건너뛰고 다음 후보를 확인한다', async () => {
    youtube.mockImplementationOnce(found()).mockImplementationOnce(found(video('아이유 밤편지 커버'), video('아이유 - 밤편지', '채널', 'realvideo01')))
    expect(await findSong([pick('아이유', '없는 노래'), night], 'key')).toEqual({ ...night, videoId: 'realvideo01' })
  })

  test('찾으면 더 검색하지 않고, 키는 주소에 넣지 않는다', async () => {
    youtube.mockImplementation(found(video('아이유 - 밤편지')))
    await findSong([night, pick('이하이', '한숨')], 'secret-key')
    expect(youtube).toHaveBeenCalledTimes(1)
    expect(String(youtube.mock.calls[0][0])).not.toContain('secret-key')
  })

  test('모두 없으면 추천하지 않는다', async () => {
    youtube.mockImplementation(found())
    expect(await findSong([night], 'key')).toBeNull()
  })

  test('키가 없으면 확인하지 않은 곡을 내보내지 않는다', async () => {
    expect(await findSong([night], '')).toBeNull()
    expect(youtube).not.toHaveBeenCalled()
  })

  test.each([
    ['검색 한도 소진', async () => Response.json({}, { status: 403 })],
    ['연결 끊김', async () => Promise.reject(new TypeError('끊김'))],
  ])('%s: 오류 없이 노래만 비우고 멈춘다', async (_, result) => {
    youtube.mockImplementation(result)
    expect(await findSong([night, night], 'key')).toBeNull()
    expect(youtube).toHaveBeenCalledTimes(1)
  })
})
