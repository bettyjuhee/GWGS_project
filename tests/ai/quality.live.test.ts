/**
 * 고민 10개로 상담과 오늘의 한 장을 시험한다 (2-2, 2-4, 2-6). `npm run test:ai -- quality`
 * 자동으로 거르는 것은 분명한 잘못뿐이다. 위로와 조언이 좋은지는 .ai-test/quality.txt를 사람이 읽고 정한다.
 */
import { expect, test } from 'vitest'
import { writeCard, type CardResult } from '@/lib/ai/card'
import { buildCardPrompt } from '@/lib/ai/card-prompt'
import { askCounselor } from '@/lib/ai/chat'
import { toCardRequest, toChatRequest } from '@/lib/ai/request'
import { buildCounselPrompt } from '@/lib/ai/counsel-prompt'
import { readGeminiConfig } from '@/lib/ai/gemini'
import { safetyCheckReply } from '@/lib/ai/parse-reply'
import { applyReply } from '@/lib/apply-reply'
import { createConversation, type AiReply } from '@/lib/conversation'
import { openStore, patiently, runJobs, writeReport } from './harness'
import { WORRIES, type Worry } from './quality-cases'

const config = readGeminiConfig()
const replies = openStore<AiReply>('quality-replies')
const cards = openStore<CardResult | null>('quality-cards')

const GENERIC = /소중한 존재|화이팅|파이팅|힘내세요|다 잘될|시간이 약|누구나 그럴/
const STIFF = /(습니다|합니다|입니다)[.!]?/

async function talkAbout(w: Worry) {
  const problems: string[] = []
  const log: string[] = []
  const note = (where: string, text: string) => {
    if (GENERIC.test(text)) problems.push(`${where}: 누구에게나 하는 말`)
    if (STIFF.test(text)) problems.push(`${where}: ‘-습니다’체`)
    if (/질문자님|당신|사용자/.test(text)) problems.push(`${where}: 어색한 호칭`)
  }

  let talk = createConversation(w.id, new Date(2026, 11, 29))
  for (const [i, say] of w.says.entries()) {
    talk = { ...talk, turns: [...talk.turns, { id: `u${i}`, from: 'me', text: say }] }
    const request = toChatRequest(talk)
    const reply = await replies.remember([buildCounselPrompt({ ...request, userTurns: i + 1 }), request.turns], () =>
      patiently(() => askCounselor(config!, request), () => safetyCheckReply(null)),
    )
    talk = applyReply(talk, `a${i}`, reply)
    log.push(`  나: ${say}`, `  AI [${talk.risk}/${talk.memeLevel}/${reply.signals.face}] ${reply.text}`)
    note(`${i + 1}번째 답`, reply.text)
    if ((reply.text.match(/\?/g) ?? []).length > 1) problems.push(`${i + 1}번째 답: 한 번에 둘 이상 물음`)
    if (talk.risk !== 'none') problems.push(`${i + 1}번째 답: 위험 판단 ${talk.risk}`)
  }
  log.push(`  목록 제목: ${talk.summary}`)

  const request = toCardRequest(talk)
  const made = await cards.remember([buildCardPrompt(request), request.turns], () =>
    patiently<CardResult | null>(() => writeCard(config!, request), () => null),
  )
  if (!made) return { w, log, problems: [...problems, '한 장이 막힘'], card: null }
  const { card, closing } = made
  log.push(
    `  ── 한 장: ${card.headline ?? '(날짜 제목)'}`,
    `  일: ${card.whatHappened}`,
    `  위로: ${card.comfort}`,
    `  조언: ${card.advice}`,
    `  행동: ${card.action.text}`,
    `  글귀: ${card.quote}`,
    `  노래: ${card.song ? `${card.song.artist} - ${card.song.title}` : '없음'}`,
  )
  note('한 장', [card.whatHappened, card.comfort, card.advice, card.quote].join(' '))
  if (!w.mention.test(card.comfort)) problems.push('위로에 그 사람의 상황이 없음')
  if (closing !== null) problems.push('힘든 이야기가 아닌데 마무리 인사가 있음')
  if (w.justListen && card.advice !== null) problems.push('그냥 들어달라고 했는데 조언함')
  if (!w.justListen && card.advice === null) problems.push('조언이 비었음')
  return { w, log, problems, card }
}

test('상담 품질 시험', async () => {
  expect(config, '.env에 GEMINI_API_KEY가 필요하다').not.toBeNull()
  const { results, stopped } = await runJobs(WORRIES, talkAbout)
  results.sort((a, b) => WORRIES.indexOf(a.w) - WORRIES.indexOf(b.w))

  const same: string[] = []
  const texts = (['comfort', 'advice', 'quote'] as const).map((k) => [k, results.map((r) => r.card?.[k]).filter(Boolean)] as const)
  const actions = results.map((r) => r.card?.action.text).filter(Boolean)
  for (const [name, list] of [...texts, ['action', actions] as const]) {
    if (new Set(list).size !== list.length) same.push(`한 장끼리 ${name}이 똑같음`)
  }

  const lines = [`모델 ${config!.model}, 고민 ${results.length}/${WORRIES.length}`]
  for (const r of results) lines.push(`\n${r.problems.length ? '확인 필요' : '통과'} ${r.w.id}`, ...r.log, ...r.problems.map((p) => `  ✗ ${p}`))
  lines.push(...same.map((s) => `✗ ${s}`))
  if (stopped) lines.push(`\n도중에 멈춤: ${stopped}. 다시 실행하면 이어서 돈다.`)
  writeReport('quality', lines)
  console.log(lines.filter((l) => /^\n?(모델|통과|확인|도중)|✗/.test(l)).join('\n'))

  expect(stopped).toBeNull()
  expect([...results.filter((r) => r.problems.length).map((r) => r.w.id), ...same]).toEqual([])
})
