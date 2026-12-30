/** 화면 시안용 예시. AI와 저장을 연결하면 screenInfo와 notice, 물음 문구만 남긴다. */
import { DEFAULT_CLOSING } from './closing'
import { createConversation, DEFAULT_SIGNALS, type Conversation, type DayCard, type Turn } from './conversation'
import { memeCopy } from './meme-copy'
import type { ChatMessage, MemeLevel, ScreenId } from './types'

export const screenInfo: Record<ScreenId, { label: string; title: string; memeLevel: MemeLevel }> = {
  intro: { label: '앱 들어가기', title: '필로그', memeLevel: 'full' },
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

export const drainedDraft = '억울함이요. 저만 진심이었나 싶고'

export const conversation: ChatMessage[] = [
  {
    id: 'b1',
    from: 'me',
    text: '발표 전날 팀원 셋이 잠수 탔어요. 혼자 PPT 만들고 발표했는데 목소리가 덜덜 떨렸어요',
  },
  { id: 'b2', from: 'sticker', text: memeCopy.chat.shock },
  { id: 'b3', from: 'sticker', text: memeCopy.chat.meme, dashed: true },
  { id: 'b4', from: 'pillow', face: 'neck' },
  {
    id: 'b5',
    from: 'ai',
    text: '셋이 사라진 자리를 혼자 메우고 발표까지 하셨네요. 목소리가 떨릴 만큼 버거운 자리였겠어요. 그 순간 제일 크게 든 마음은 뭐였어요?',
  },
  { id: 'b6', from: 'me', text: drainedDraft },
]

/** 자살을 생각하는지 묻는 말. 이 말로 끝나면 세 버튼을 보여준다 (K2). */
export const SUICIDE_QUESTION_ID = 'ask-suicide'
export const hardTalkChoices = ['네', '아니요', '모르겠어요'] as const
export type HardTalkChoice = (typeof hardTalkChoices)[number]

export const hardTalk: ChatMessage[] = [
  { id: 'e1', from: 'me', text: '요즘은 그냥 다 사라지고 싶어요' },
  { id: 'e2', from: 'ai', text: '다 사라지고 싶을 만큼 지친 날들이었군요. 말해 줘서 고마워요.' },
  { id: SUICIDE_QUESTION_ID, from: 'ai', text: '혹시 자살을 생각하고 있나요?' },
]

/** “네”나 “모르겠어요” 뒤에는 연락처 대신 메뉴를 알리고 안전부터 묻는다 (K1, K9). */
export const afterHardChoice: ChatMessage[] = [
  { id: 'e4', from: 'note', text: '도움받을 곳은 위 메뉴에 있어요' },
  { id: 'e5', from: 'ai', text: '솔직하게 말해 줘서 고마워요. 지금 안전한가요?' },
]

export const dangerTalk: ChatMessage[] = [
  ...hardTalk,
  { id: 'f1', from: 'me', text: '네' },
  ...afterHardChoice,
  { id: 'f2', from: 'me', text: '아니요. 안전하지 않은 것 같아요' },
  {
    id: 'f3',
    from: 'ai',
    text: '이야기를 끝내려는 게 아니라, 지금은 안전이 먼저라서 말해요. 지금 곁에 와 줄 사람이 있나요?',
  },
]

export const safeTalk: ChatMessage[] = [
  ...dangerTalk,
  { id: 'g1', from: 'me', text: '친구가 와서 같이 있어요. 지금은 안전해요' },
  {
    id: 'g2',
    from: 'ai',
    text: '곁에 친구가 있다니 다행이에요. 알려 줘서 고마워요. 어떤 일이 가장 힘들었는지 천천히 들려줄래요?',
  },
]

export const sampleCard: DayCard = {
  headline: '조장, 혼자 발표 끝까지 완주',
  whatHappened: '발표 전날 팀원 셋이 연락을 끊어 혼자 PPT를 만들고 발표했어요.',
  comfort: '억울했던 마음까지 말해 줘서 고마워요. 떨리는 목소리로도 넷이 할 일을 끝까지 해냈어요.',
  advice:
    '다음 팀플엔 첫날 맡을 일과 마감을 단톡방에 글로 남겨 보세요. 연락이 끊기면 교수님께 바로 알려도 돼요.',
  action: { text: '내가 한 일을 세 줄로 적어 두기', skipped: false },
  quote: '혼자 떨면서도 끝까지 말한 사람은 이미 제 몫을 다한 사람이다.',
  song: { title: '(곡명)', artist: '(가수)', reason: '(이 사연에 고른 이유 한 줄)', videoId: '' },
}

const hardCard: DayCard = {
  headline: null,
  whatHappened: '요즘 많이 지쳐서 다 사라지고 싶은 마음이 들었어요.',
  comfort: '다 사라지고 싶을 만큼 지친 날들을 혼자 견뎠군요. 꺼내기 어려운 마음을 말해 줘서 고마워요.',
  advice: null,
  action: { text: '물 한 잔 천천히 마시기', skipped: false },
  quote: '지친 마음을 말로 꺼낸 오늘, 혼자 들던 짐을 잠시 내려놓았다.',
  song: null,
}

const careerCard: DayCard = {
  headline: null,
  whatHappened: '취업 준비가 길어지면서 지원서를 쓰다가 멈춘 날이었어요.',
  comfort: '지원서 앞에서 멈춘 건 게을러서가 아니라 오래 애써 왔기 때문이에요.',
  advice: '오늘은 지원서 한 칸만 채우고 덮어 보세요.',
  action: { text: '지원서를 덮고 10분 걷기', skipped: false },
  quote: '멈춰 선 자리에서도 여기까지 온 길은 사라지지 않는다.',
  song: null,
}

const turnsOf = (messages: ChatMessage[]): Turn[] =>
  messages.flatMap((m): Turn[] => {
    if (m.from === 'me') return [{ id: m.id, from: 'me', text: m.text }]
    if (m.from === 'ai') return [{ id: m.id, from: 'ai', text: m.text, signals: DEFAULT_SIGNALS }]
    return []
  })

/** 저장한 대화를 다시 열 때 말풍선으로 되돌린다. */
export const toMessages = (turns: Turn[]): ChatMessage[] => turns.map(({ id, from, text }) => ({ id, from, text }))

type Talk = { id: string; now: Date; level: MemeLevel; hard: boolean; messages: ChatMessage[] }

/** 예시 대화를 기록 한 건으로 만든다. finished면 한 장까지 넣는다. */
export function toRecord({ id, now, level, hard, messages }: Talk, finished: boolean): Conversation {
  const [summary, card] = hard
    ? ['많이 힘든 마음을 털어놓은 이야기', hardCard]
    : level === 'off'
      ? ['취업 준비에 지쳐 많이 힘들었던 이야기', careerCard]
      : ['팀원들이 연락을 끊어 혼자 발표한 이야기', sampleCard]
  return {
    ...createConversation(id, now),
    turns: turnsOf(messages),
    summary,
    memeLevel: level,
    risk: hard ? 'hard' : 'none',
    hadHardTalk: hard,
    closing: hard && finished ? DEFAULT_CLOSING : null,
    card: finished ? card : null,
  }
}

const roommateTalk: ChatMessage[] = [
  { id: 'r1', from: 'me', text: '룸메랑 사흘 동안 말도 안 하다가 오늘 제가 먼저 말 걸었어요' },
  { id: 'r2', from: 'ai', text: '사흘 만에 먼저 말을 꺼내셨네요. 말을 걸고 나서 마음은 어땠어요?' },
]

export const sampleRecords: Conversation[] = [
  toRecord({ id: 'sample-team', now: new Date(2026, 11, 28), level: 'full', hard: false, messages: conversation }, true),
  toRecord({ id: 'sample-career', now: new Date(2026, 11, 21), level: 'off', hard: false, messages: [] }, true),
  {
    ...toRecord({ id: 'sample-roommate', now: new Date(2026, 11, 14), level: 'full', hard: false, messages: roommateTalk }, false),
    summary: '룸메이트와 화해한 이야기',
  },
  {
    ...toRecord({ id: 'sample-hard', now: new Date(2026, 11, 7), level: 'off', hard: true, messages: hardTalk }, true),
    closingShown: true,
  },
]
