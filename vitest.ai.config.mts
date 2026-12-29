/** 실제 AI를 부르는 시험. 요청 한도를 쓰므로 `npm test`와 따로 돌린다. */
import { existsSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import base from './vitest.config.mts'

// 이미 정해진 환경 변수는 바꾸지 않는다. 모델을 바꿔 시험할 때: GEMINI_MODEL=… npm run test:ai
for (const file of ['.env.local', '.env']) if (existsSync(file)) process.loadEnvFile(file)

export default defineConfig({
  ...base,
  test: { ...base.test, include: ['tests/ai/**/*.live.test.ts'], testTimeout: 600_000 },
})
