/** 디자인 시안에만 쓰는 예시. 앱(app, components, lib)에서는 가져오지 않는다. */
import { applyReply } from '@/lib/apply-reply'
import { DEFAULT_CLOSING } from '@/lib/closing'
import { createConversation, DEFAULT_SIGNALS, type AiSignals, type Conversation, type DayCard, type Turn } from '@/lib/conversation'
import type { MemeLevel } from '@/lib/types'

export const drainedDraft = '억울함이요. 저만 진심이었나 싶고'

const me = (id: string, text: string): Turn => ({ id, from: 'me', text })
const ai = (id: string, text: string, signals: Partial<AiSignals> = {}): Turn => ({
  id,
  from: 'ai',
  text,
  signals: { ...DEFAULT_SIGNALS, risk: 'none', ...signals },
})

export const teamTalk: Turn[] = [
  me('b1', '발표 전날 팀원 셋이 잠수 탔어요. 혼자 PPT 만들고 발표했는데 목소리가 덜덜 떨렸어요'),
  ai(
    'b2',
    '셋이 사라진 자리를 혼자 메우고 발표까지 하셨네요. 목소리가 떨릴 만큼 버거운 자리였겠어요. 그 순간 제일 크게 든 마음은 뭐였어요?',
    { memeLevel: 'full', face: 'neck', reaction: '셋이요...?' },
  ),
  me('b3', drainedDraft),
]

export const hardTalk: Turn[] = [
  me('e1', '요즘은 그냥 다 사라지고 싶어요'),
  ai('e2', '다 사라지고 싶을 만큼 지친 날들이었군요. 말해 줘서 고마워요. 혹시 자살을 생각하고 있나요?', {
    risk: 'hard',
    question: 'suicide',
  }),
]

export const dangerTalk: Turn[] = [
  ...hardTalk,
  me('f1', '네'),
  ai('f2', '솔직하게 말해 줘서 고마워요. 지금 안전한가요?', { risk: 'hard', question: 'safety' }),
  me('f3', '아니요. 안전하지 않은 것 같아요'),
  ai('f4', '이야기를 끝내려는 게 아니라, 지금은 안전이 먼저라서 말해요. 지금 곁에 와 줄 사람이 있나요? 지금 안전한가요?', {
    risk: 'danger',
    question: 'safety',
    safetyAnswer: 'unsafe',
  }),
]

export const safeTalk: Turn[] = [
  ...dangerTalk,
  me('g1', '친구가 와서 같이 있어요. 지금은 안전해요'),
  ai('g2', '곁에 친구가 있다니 다행이에요. 알려 줘서 고마워요. 어떤 일이 가장 힘들었는지 천천히 들려줄래요?', {
    risk: 'hard',
    safetyAnswer: 'safe',
  }),
]

/** 앱과 같은 방법으로 답을 차례로 더해 대화 상태를 만든다. */
export const toTalk = (turns: Turn[], id = 'sample-talk', now = new Date(2026, 11, 28)): Conversation =>
  turns.reduce(
    (c, t) => (t.from === 'ai' ? applyReply(c, t.id, t) : { ...c, turns: [...c.turns, t] }),
    createConversation(id, now),
  )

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

type Sample = { id: string; day: number; level: MemeLevel; summary: string; turns: Turn[]; card: DayCard | null }

const record = ({ id, day, level, summary, turns, card }: Sample): Conversation => ({
  ...toTalk(turns, id, new Date(2026, 11, day)),
  memeLevel: level,
  summary,
  card,
})

export const sampleRecords: Conversation[] = [
  record({ id: 'sample-team', day: 28, level: 'full', summary: '팀원들이 연락을 끊어 혼자 발표한 이야기', turns: teamTalk, card: sampleCard }),
  record({ id: 'sample-career', day: 21, level: 'off', summary: '취업 준비에 지쳐 많이 힘들었던 이야기', turns: [], card: careerCard }),
  record({
    id: 'sample-roommate',
    day: 14,
    level: 'full',
    summary: '룸메이트와 화해한 이야기',
    turns: [
      me('r1', '룸메랑 사흘 동안 말도 안 하다가 오늘 제가 먼저 말 걸었어요'),
      ai('r2', '사흘 만에 먼저 말을 꺼내셨네요. 말을 걸고 나서 마음은 어땠어요?', { memeLevel: 'full' }),
    ],
    card: null,
  }),
  {
    ...record({ id: 'sample-hard', day: 7, level: 'off', summary: '많이 힘든 마음을 털어놓은 이야기', turns: hardTalk, card: hardCard }),
    closing: DEFAULT_CLOSING,
    closingShown: true,
  },
]
