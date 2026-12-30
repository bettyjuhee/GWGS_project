/** 화면과 서버가 함께 쓰는 방명록 규칙. DB에 닿는 코드는 guestbook-db.ts에만 둔다. */
export const MAX_LENGTH = 200

/** nickname이 null이면 회원이 아닌 사람이 쓴 글이다. mine은 지금 보는 회원이 쓴 글인지다. */
export type GuestbookEntry = { id: string; content: string; createdAt: string; nickname: string | null; mine: boolean }

export const ANONYMOUS = '익명'

export type GuestbookError = 'bad-request' | 'limit' | 'not-yours' | 'unavailable'

/** 이모지도 한 글자로 센다. DB의 char_length와 같은 방법이다. */
export const countChars = (text: string) => [...text].length

/** 남길 수 있는 글이면 다듬어 돌려주고, 아니면 null (G4). */
export function readContent(body: unknown): string | null {
  const raw = (body as { content?: unknown } | null)?.content
  if (typeof raw !== 'string') return null
  // 포스트그레스는 NUL 글자를 저장하지 못한다.
  const content = raw.replaceAll('\0', '').replaceAll('\r\n', '\n').trim()
  return content && countChars(content) <= MAX_LENGTH ? content : null
}
