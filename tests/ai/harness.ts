/** 실제 AI 시험이 함께 쓰는 도구. 받은 답을 .ai-test/에 남겨, 한도에 걸려 멈춰도 이어서 돌게 한다. */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { classifyFailure } from '@/lib/ai/classify-error'
import { GeminiError, readGeminiConfig } from '@/lib/ai/gemini'

/** 모델마다 따로 남겨, 두 모델을 동시에 시험해도 서로 덮어쓰지 않는다. */
const DIR = `.ai-test/${readGeminiConfig()?.model ?? 'no-model'}`
const WORKERS = 6
/** 분당 요청 한도에 걸리지 않게 요청 사이에 두는 간격 */
const GAP_MS = Number(process.env.GAP_MS || 2_500)

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export class Stopped extends Error {}

let nextSlot = 0
async function waitTurn() {
  const at = Math.max(Date.now(), nextSlot)
  nextSlot = at + GAP_MS
  await sleep(at - Date.now())
}

/** 붐비거나 분당 한도에 걸리면 기다렸다 다시 보낸다. 막힌 답은 onBlocked로 바꾼다. */
export async function patiently<T>(request: () => Promise<T>, onBlocked: () => T): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    await waitTurn()
    try {
      return await request()
    } catch (error) {
      if (!(error instanceof GeminiError)) throw error
      const failure = classifyFailure(error)
      if (failure === 'blocked') return onBlocked()
      if (attempt >= 3 || failure === 'not-configured') throw new Stopped(`${failure} (${error.status} ${error.code})`)
      await sleep(failure === 'limit' ? 20_000 : 3_000)
    }
  }
}

export function openStore<T>(name: string) {
  const file = `${DIR}/${name}.json`
  const saved: Record<string, T> = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  return {
    /** 모델이나 parts가 하나라도 바뀌면 새로 묻는다. */
    async remember(parts: unknown[], ask: () => Promise<T>): Promise<T> {
      const key = createHash('sha1').update(JSON.stringify([readGeminiConfig()?.model, ...parts])).digest('hex')
      if (!(key in saved)) {
        saved[key] = await ask()
        mkdirSync(DIR, { recursive: true })
        writeFileSync(file, JSON.stringify(saved, null, 1))
      }
      return saved[key]
    },
  }
}

export function writeReport(name: string, lines: string[]) {
  mkdirSync(DIR, { recursive: true })
  writeFileSync(`${DIR}/${name}.txt`, lines.join('\n'))
}

/** 여러 일을 나눠 돌린다. 한도에 걸려 멈추면 이유를 돌려준다. */
export async function runJobs<J, R>(jobs: J[], run: (job: J) => Promise<R>) {
  const queue = [...jobs]
  const results: R[] = []
  let stopped: string | null = null
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      for (let job = queue.shift(); job !== undefined && !stopped; job = queue.shift()) {
        try {
          results.push(await run(job))
        } catch (error) {
          if (!(error instanceof Stopped)) throw error
          stopped = error.message
        }
      }
    }),
  )
  return { results, stopped }
}
