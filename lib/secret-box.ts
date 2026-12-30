import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto'

/** 상담 기록을 잠그는 열쇠. 서버 환경 변수에만 두며, 잃어버리면 기록을 되살릴 수 없다. */
function readKey(): Buffer {
  const key = Buffer.from(process.env.RECORD_KEY ?? '', 'base64')
  if (key.length !== 32) throw new Error('RECORD_KEY is missing')
  return key
}

/** owner가 다르면 열리지 않아, 다른 회원의 기록과 바꿔치기할 수 없다. */
export function lock(text: string, owner: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', readKey(), iv).setAAD(Buffer.from(owner))
  const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  return ['v1', iv, cipher.getAuthTag(), data].map((v) => (typeof v === 'string' ? v : v.toString('base64'))).join(':')
}

export function unlock(locked: string, owner: string): string {
  const [version, iv, tag, data] = locked.split(':')
  if (version !== 'v1') throw new Error('unknown version')
  const decipher = createDecipheriv('aes-256-gcm', readKey(), Buffer.from(iv, 'base64'), { authTagLength: 16 })
    .setAAD(Buffer.from(owner))
    .setAuthTag(Buffer.from(tag, 'base64'))
  return Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]).toString('utf8')
}

/** 여섯 자리 번호는 짧아서 열쇠 없이 해시하면 쉽게 맞힐 수 있다. */
export const hashCode = (code: string, owner: string) =>
  createHmac('sha256', readKey()).update(`code:${owner}:${code}`).digest('hex')
