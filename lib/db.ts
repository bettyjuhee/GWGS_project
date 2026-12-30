import { neon } from '@neondatabase/serverless'

/** 접속 주소가 없어도 빌드가 되도록 요청이 올 때 연결한다. 방명록과 회원 코드에서만 쓴다 (D10, D12). */
export function connect() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is missing')
  return neon(url)
}
