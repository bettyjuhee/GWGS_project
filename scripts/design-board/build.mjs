/**
 * 화면 시안을 인터넷 없이 열리는 HTML 파일로 묶는다. `npm run design:board`
 * design-out/board.html: 모든 화면을 한 페이지에 펼친 것
 * design-out/app.html: 눌러 볼 수 있는 앱
 * CSS와 글꼴은 next build가 만든 것을 쓰므로 빌드한 뒤에 돌린다.
 */
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url)).replaceAll('\\', '/')
const root = path.resolve(here, '../..').replaceAll('\\', '/')
const out = `${root}/design-out`
const read = (file) => fs.readFileSync(`${root}/${file}`)
const b64 = (file) => read(file).toString('base64')

// vite는 vitest가 쓰는 것을 함께 쓴다.
const fromVitest = createRequire(createRequire(import.meta.url).resolve('vitest/package.json'))
const { build } = await import(pathToFileURL(fromVitest.resolve('vite')).href)

const colors = [...read('docs/exdesign.md').toString().matchAll(/^  ([\w-]+): "(#\w{6})"(?: +# (.*?))?\r?$/gm)].map(
  ([, name, hex, note = '']) => ({ name, hex, note }),
)

async function bundle(entry) {
  const result = await build({
    root,
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    resolve: { alias: { '@': root } },
    define: { 'process.env.NODE_ENV': '"production"', __COLORS__: JSON.stringify(colors) },
    oxc: { jsx: { runtime: 'automatic' } },
    css: { postcss: { plugins: [] } },
    build: { write: false, rollupOptions: { input: `${here}/${entry}`, output: { format: 'iife' } } },
  })
  const js = [result].flat()[0].output.find((o) => o.type === 'chunk').code
  return js
    .replaceAll('/next-day-sun.svg', `data:image/svg+xml;base64,${b64('public/next-day-sun.svg')}`)
    .replaceAll('</script', '<\\/script')
}

const built = fs.readdirSync(`${root}/.next/static`, { recursive: true }).map((f) => `.next/static/${f.replaceAll('\\', '/')}`)
const css = built.filter((f) => f.endsWith('.css')).map((f) => read(f)).join('\n')
const FACE = /@font-face\s*\{[^}]*\}/g
const latin = (css.match(FACE) ?? []).find((f) => /JetBrains Mono/.test(f) && /U\+(00)?(0{1,4}-FF|\?\?)/i.test(f))
const mono = latin && built.find((f) => f.endsWith(path.posix.basename(latin.match(/url\(["']?([^"')]+)/)[1])))
if (!mono) throw new Error('JetBrains Mono를 찾지 못했다. next build를 먼저 돌린다.')

const styles = `
@font-face{font-family:'Pretendard Variable';font-weight:45 920;src:url(data:font/woff2;base64,${b64('node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2')}) format('woff2')}
@font-face{font-family:'JetBrains Mono';src:url(data:font/woff2;base64,${b64(mono)}) format('woff2')}
:root{--font-jetbrains:'JetBrains Mono'}
${css.replace(FACE, '')}`

const page = (title, extra, js) => `<!DOCTYPE html>
<html lang="ko" class="bg-background">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
<title>${title}</title>
<style>${styles}${extra}</style>
</head>
<body class="antialiased">
<div id="root"></div>
<script>${js}</script>
</body>
</html>
`

fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(`${out}/board.html`, page('필로그 디자인 전체 보기', read('scripts/design-board/board.css'), await bundle('board.tsx')))
fs.writeFileSync(`${out}/app.html`, page('필로그 feel-log 시안', '', await bundle('app.tsx')))
console.log(`${out}/board.html\n${out}/app.html`)
