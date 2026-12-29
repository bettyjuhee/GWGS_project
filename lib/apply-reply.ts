import type { AiReply, Conversation, RiskLevel, SafetyState } from './conversation'

/** 힘든 이야기의 목록용 요약. AI가 쓴 말 대신 항상 이 문장을 써서 내용이 드러나지 않게 한다 (H8). */
export const HARD_TALK_SUMMARY = '마음이 많이 힘들었던 날'

/** 자살이나 자해 이야기를 나눈 대화인지. 물음에 답하지 않고 끝낸 대화도 넣는다. */
export function isHardTalk(c: Pick<Conversation, 'hadHardTalk' | 'risk'>): boolean {
  return c.hadHardTalk || c.risk === 'hard' || c.risk === 'danger'
}

/** AI 답 하나를 대화에 더하고 밈, 위험, 안전 상태를 갱신한다. 받은 대화는 바꾸지 않는다. */
export function applyReply(c: Conversation, id: string, reply: AiReply): Conversation {
  const { signals } = reply
  const inDanger = signals.risk === 'danger' || signals.safetyAnswer === 'unsafe'

  // 안전하다는 답은 바로 앞에서 직접 물었을 때만 인정한다 (N1).
  const lastAiTurn = c.turns.findLast((t) => t.from === 'ai')
  const saidSafe = signals.safetyAnswer === 'safe' && lastAiTurn?.signals.question === 'safety'

  let safety: SafetyState = c.safety
  if (inDanger) safety = 'unconfirmed'
  else if (c.safety === 'unconfirmed' && saidSafe) safety = 'confirmed'

  // 안전을 확인하기 전에는 AI가 덜 위험하다고 해도 ‘지금 위험’을 유지한다 (N5).
  const risk: RiskLevel | null = safety === 'unconfirmed' ? 'danger' : (signals.risk ?? c.risk)

  const memeLevel = c.memeLevel === 'off' || risk !== 'none' ? 'off' : signals.memeLevel

  // 자살을 생각하는지 묻기만 한 때는 아직 정하지 않는다. “아니요”면 마무리 인사가 나오지 않아야 한다.
  const hadHardTalk =
    c.hadHardTalk || risk === 'danger' || (risk === 'hard' && signals.question !== 'suicide')

  return {
    ...c,
    turns: [
      ...c.turns,
      {
        id,
        from: 'ai',
        text: reply.text,
        signals: {
          ...signals,
          risk,
          memeLevel,
          reaction: memeLevel === 'off' ? null : signals.reaction,
          headline: memeLevel === 'full' ? signals.headline : null,
        },
      },
    ],
    summary: isHardTalk({ hadHardTalk, risk }) ? HARD_TALK_SUMMARY : (signals.summary ?? c.summary),
    memeLevel,
    risk,
    hadHardTalk,
    safety,
  }
}
