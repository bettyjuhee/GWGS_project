import type { Backend } from '@/lib/backend'
import { sampleAi } from './sample-ai'

const done = async () => true

/** 인터넷 없이 여는 시안에서 서버 대신 쓴다. 이미 가입한 사람으로 본다. */
export const sampleBackend: Backend = {
  ai: sampleAi,
  account: async (_path, method) => ({
    member: method === 'DELETE' ? null : { email: 'pillow@example.com', nickname: '필로', verified: true },
  }),
  records: { list: async () => [], save: done, remove: done, clear: done },
}
