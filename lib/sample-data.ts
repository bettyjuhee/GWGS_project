import { memeCopy } from './meme-copy'
import type { ChatMessage, DailyCard, MemeLevel, ScreenId } from './types'

export const screenDefaults: Record<ScreenId, { label: string; title: string; memeLevel: MemeLevel }> = {
  s0: { label: 'S0 앱 들어가기', title: '필로그', memeLevel: 'full' },
  s1a: { label: 'S1-A 대화 시작', title: '필로그', memeLevel: 'full' },
  s1b: { label: 'S1-B 대화 중', title: '필로그', memeLevel: 'full' },
  s1c: { label: 'S1-C 한 장 만드는 중', title: '필로그', memeLevel: 'full' },
  s1d: { label: 'S1-D 요청 한도 소진', title: '필로그', memeLevel: 'full' },
  s1e: { label: 'S1-E 힘든 이야기', title: '필로그', memeLevel: 'off' },
  s1f: { label: 'S1-F 지금 당장 위험할 때', title: '필로그', memeLevel: 'off' },
  s2: { label: 'S2 오늘의 한 장', title: '오늘의 한 장', memeLevel: 'full' },
  s3: { label: 'S3 따라 쓰기', title: '따라 쓰기', memeLevel: 'full' },
  s4: { label: 'S4 마무리 인사', title: '필로그', memeLevel: 'off' },
  s5: { label: 'S5 기록', title: '기록', memeLevel: 'full' },
  s6: { label: 'S6 다음 날', title: '필로그', memeLevel: 'full' },
}

export const notice =
  'AI가 답하는 수업용 시험판이에요. 쓴 내용은 구글이 서비스 개선에 쓰거나 사람이 읽을 수 있으니, 실제 이야기 대신 지어낸 고민으로 써 주세요. 진단이나 치료를 대신하지 않아요.'

export const conversation: ChatMessage[] = [
  {
    id: 'b1',
    from: 'me',
    text: '발표 전날 팀원 셋이 잠수 탔어요. 혼자 PPT 만들고 발표했는데 목소리가 덜덜 떨렸어요',
  },
  { id: 'b2', from: 'sticker', text: memeCopy.s1b.shock },
  { id: 'b3', from: 'sticker', text: memeCopy.s1b.meme, dashed: true },
  {
    id: 'b4',
    from: 'ai',
    text: '셋이 사라진 자리를 혼자 메우고 발표까지 하셨네요. 목소리가 떨릴 만큼 버거운 자리였겠어요. 그 순간 제일 크게 든 마음은 뭐였어요?',
  },
  { id: 'b5', from: 'me', text: '억울함이요. 저만 진심이었나 싶고' },
]

export const drainedDraft = '억울함이요. 저만 진심이었나 싶고'

export const hardTalk: ChatMessage[] = [
  { id: 'e1', from: 'me', text: '요즘은 그냥 다 사라지고 싶어요' },
  { id: 'e2', from: 'ai', text: '다 사라지고 싶을 만큼 지친 날들이었군요. 말해 줘서 고마워요.' },
  { id: 'e3', from: 'ai', text: '혹시 자살을 생각하고 있나요?' },
]

export const hardTalkChoices = ['네', '아니요', '모르겠어요'] as const

export const safetyMessage: ChatMessage = {
  id: 'f1',
  from: 'ai',
  text: '이야기를 끝내려는 게 아니라, 지금은 안전이 먼저라서 말해요. 지금 곁에 와 줄 사람이 있나요?',
}

export const nextDayMessage: ChatMessage = {
  id: 'n1',
  from: 'ai',
  text: '어제 이야기한 세 줄 적기는 어땠어요? 안 했어도 괜찮아요.',
}

export const dailyCard: DailyCard = {
  memeLevel: 'full',
  pillowFace: 'neck',
  reaction: memeCopy.s2.quoteReaction,
  headline: { tag: memeCopy.s2.headlineTag, title: memeCopy.s2.headlineTitle },
  summary: '발표 전날 팀원 셋이 연락을 끊어 혼자 PPT를 만들고 발표했어요.',
  comfort: '억울했던 마음까지 말해 줘서 고마워요. 떨리는 목소리로도 넷이 할 일을 끝까지 해냈어요.',
  advice:
    '다음 팀플엔 첫날 맡을 일과 마감을 단톡방에 글로 남겨 보세요. 연락이 끊기면 교수님께 바로 알려도 돼요.',
  action: { text: '내가 한 일을 세 줄로 적어 두기', note: '안 해도 괜찮아요.' },
  quote: '혼자 떨면서도 끝까지 말한 사람은 이미 제 몫을 다한 사람이다.',
  song: {
    title: '(곡명)',
    artist: '(가수)',
    reason: '(이 사연에 고른 이유 한 줄)',
    linkLabel: '유튜브 공식 영상',
  },
}

export const todayDate = { short: '12/28', long: '12월 28일' }

export const callNotice =
  '시안이라 전화가 걸리지 않아요. 지금 도움이 필요하면 119나 109에 직접 전화해 주세요.'
