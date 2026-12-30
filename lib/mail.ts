import nodemailer from 'nodemailer'

/** 메일을 보낼 계정이 없으면 이메일 확인을 건너뛰고, 비밀번호 찾기는 쓸 수 없다. */
export const canSendMail = () => Boolean(process.env.MAIL_USER?.trim() && process.env.MAIL_PASSWORD?.trim())

export type CodePurpose = 'verify' | 'reset'

const intro: Record<CodePurpose, string> = {
  verify: '필로그 가입을 마치려면 아래 번호를 앱에 써 주세요.',
  reset: '비밀번호를 새로 정하려면 아래 번호를 앱에 써 주세요.',
}

/** 상담 앱이라는 설명은 넣지 않는다. 옆 사람이 메일을 볼 수도 있다. */
export async function sendCode(to: string, code: string, purpose: CodePurpose): Promise<void> {
  const user = process.env.MAIL_USER!.trim()
  const port = Number(process.env.MAIL_PORT || 465)
  const transport = nodemailer.createTransport({
    host: process.env.MAIL_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    // 구글은 앱 비밀번호를 네 글자씩 띄어 보여준다.
    auth: { user, pass: process.env.MAIL_PASSWORD!.replace(/\s/g, '') },
    connectionTimeout: 10_000,
    socketTimeout: 10_000,
  })
  await transport.sendMail({
    from: { name: '필로그', address: user },
    to: { name: '', address: to },
    subject: '필로그 확인 번호',
    text: `${intro[purpose]}\n\n${code}\n\n10분 동안 쓸 수 있어요. 요청하지 않았다면 이 메일을 무시해 주세요.`,
  })
}
