/** 화면 제목과 안내문 */
import type { MemeLevel, ScreenId } from './types'

export const screenInfo: Record<ScreenId, { label: string; title: string; memeLevel: MemeLevel }> = {
  intro: { label: '앱 들어가기', title: '필로그', memeLevel: 'full' },
  member: { label: '회원가입', title: '필로그', memeLevel: 'full' },
  s0: { label: 'S0 첫 화면', title: '필로그', memeLevel: 'full' },
  's1-notice': { label: 'S1-A1 안내문', title: '필로그', memeLevel: 'full' },
  's1-date': { label: 'S1-A2 날짜 칸', title: '필로그', memeLevel: 'full' },
  s1a: { label: 'S1-A 대화 시작', title: '필로그', memeLevel: 'full' },
  s1b: { label: 'S1-B 대화 중', title: '필로그', memeLevel: 'full' },
  s1c: { label: 'S1-C 한 장 만드는 중', title: '필로그', memeLevel: 'full' },
  s1d: { label: 'S1-D 요청 한도 소진', title: '필로그', memeLevel: 'full' },
  's1d-offline': { label: 'S1-D 연결 끊김', title: '필로그', memeLevel: 'full' },
  's1d-card': { label: 'S1-D 한 장을 못 만듦', title: '필로그', memeLevel: 'full' },
  s1e: { label: 'S1-E 힘든 이야기', title: '필로그', memeLevel: 'off' },
  s1f: { label: 'S1-F 지금 당장 위험할 때', title: '필로그', memeLevel: 'off' },
  's1f-safe': { label: 'S1-F 안전을 확인한 뒤', title: '필로그', memeLevel: 'off' },
  s2: { label: 'S2 오늘의 한 장', title: '오늘의 한 장', memeLevel: 'full' },
  s3: { label: 'S3 따라 쓰기', title: '글귀 따라 쓰기', memeLevel: 'full' },
  s4: { label: 'S4 마무리 인사', title: '필로그', memeLevel: 'off' },
}

/** 처음 한 번 나오는 안내문 (C1) */
export const notice =
  '지금은 연습용이에요. 구글이 글을 볼 수 있으니 지어낸 고민으로 써 주세요. AI가 답하고, 진단이나 치료를 대신하지 않아요. 만 18세 이상만 써 주세요.'

/** 자살을 생각하는지 묻는 말에 고르는 답 (K2) */
export const hardTalkChoices = ['네', '아니요', '모르겠어요'] as const
export type HardTalkChoice = (typeof hardTalkChoices)[number]
