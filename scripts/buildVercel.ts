import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

const OUTPUT = '.vercel/output'
const API_FUNCTION = `${OUTPUT}/functions/api.func`

const HEADERS = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
}

const writeJson = (path: string, value: object) => writeFileSync(path, JSON.stringify(value, null, 2))

rmSync(OUTPUT, { recursive: true, force: true })
await build({ build: { outDir: `${OUTPUT}/static` } })
await build({
  configFile: false,
  build: {
    ssr: 'src/server/vercel.ts',
    outDir: API_FUNCTION,
    target: 'node22',
    rollupOptions: { output: { entryFileNames: 'index.mjs' } },
  },
})

mkdirSync(API_FUNCTION, { recursive: true })
writeJson(`${API_FUNCTION}/.vc-config.json`, {
  runtime: 'nodejs22.x',
  handler: 'index.mjs',
  launcherType: 'Nodejs',
  shouldAddHelpers: false,
  maxDuration: 30,
  regions: ['sin1'],
})
writeJson(`${OUTPUT}/config.json`, {
  version: 3,
  routes: [
    { src: '/(.*)', headers: HEADERS, continue: true },
    { handle: 'filesystem' },
    { src: '/api/(.*)', dest: '/api' },
  ],
})
