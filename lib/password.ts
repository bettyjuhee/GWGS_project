import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const KEY_LENGTH = 32
/** OWASP가 권하는 세기 가운데 메모리를 가장 적게 쓰는 것 */
const COST = { N: 2 ** 14, r: 8, p: 5, maxmem: 64 * 1024 * 1024 }

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize('NFKC'), salt, KEY_LENGTH, COST, (error, key) => (error ? reject(error) : resolve(key))),
  )

/** 비밀번호는 되돌릴 수 없는 값으로만 저장한다. 앞의 s1은 계산 방법의 번호다. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  return `s1:${salt.toString('base64')}:${(await derive(password, salt)).toString('base64')}`
}

/** 없는 이메일(stored가 null)여도 같은 시간이 걸리게 한 번 계산한다. */
export async function checkPassword(password: string, stored: string | null): Promise<boolean> {
  const [version, salt, hash] = stored?.split(':') ?? []
  const key = await derive(password, Buffer.from(salt ?? '', 'base64'))
  const expected = Buffer.from(hash ?? '', 'base64')
  return version === 's1' && expected.length === key.length && timingSafeEqual(expected, key)
}
