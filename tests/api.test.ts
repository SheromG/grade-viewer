import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { createHttpServer } from '../src/server/http/createHttpServer.ts'
import { createSubmissionRepository } from '../src/server/modules/submissions/submissionRepository.ts'
import type { DataStore, Row, TableName } from '../src/server/storage/DataStore.ts'
const root = mkdtempSync(join(tmpdir(), 'grades-'))
const dist = join(root, 'dist')

const titles = ['', '', 'Quiz', '', '', '', '', 'Total', 'Average', 'Weight', 'Midterm Exam', 'Final Exam', 'Total', 'Average',
  'Weight', 'Lecture Total', 'Lecture Weight', 'Laboratory', '', '', '', '', 'Total', 'Average', 'Weight', 'Midterm Laboratory',
  'Final Laboratory', 'Total', 'Average', 'Weight', 'Laboratory Total', 'Laboratory Weight', 'Final Grade', 'Equivalent']

const student = (id: string, name: string) => titles.map((_, i) => (i === 0 ? id : i === 1 ? name : 1))
const tables: Record<TableName, Row[]> = {
  credentials: [
    ['Username', 'Password', 'Role', 'Name'],
    ['admin', 'Secret-1', 'admin', 'Administrator'],
    ['111', 'PEÑA', 'student', 'PEÑA JR., ANA'],
    ['222', 'CRUZ', 'student', 'CRUZ, BEN'],
    ['555', 'REYES', 'student', 'REYES, EVA'],
    ['444', 'DIAZ', 'student', 'DIAZ, CARL'],
    ['333', '', 'student', 'NO PASSWORD'],
  ],
  submissions: [],
}
const store: DataStore = {
  readTable: async (table) => tables[table],
  appendToTable: async (table, rows) => {
    tables[table] = [...tables[table], ...rows]
  },
  readClassSheets: async () => [
    {
      name: '1-1 TEST',
      rows: [titles, titles.map(() => 1), student('111', 'PEÑA JR., ANA'), student('222', 'CRUZ, BEN'), student('555', 'REYES, EVA'), ['444', 'DIAZ, CARL']],
    },
  ],
}
const app = createHttpServer({ store, publicDirectory: dist, sessionSecret: 'test-secret' })
let url = ''

before(async () => {
  mkdirSync(dist)
  writeFileSync(join(dist, 'index.html'), 'page')
  writeFileSync(join(root, '.env'), 'private')
  await new Promise<void>((done) => app.listen(0, '127.0.0.1', done))
  url = `http://127.0.0.1:${(app.address() as AddressInfo).port}`
})

after(() => {
  app.close()
  app.closeAllConnections()
  rmSync(root, { recursive: true })
})

async function call(path: string, token = '', body?: unknown) {
  const response = await fetch(url + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { status: response.status, text: await response.text() }
}
const login = (username: string, password: string) => call('/api/login', '', { username, password })
const tokenOf = async (username: string, password: string) => JSON.parse((await login(username, password)).text).token

test('grades need a login', async () => {
  for (const path of ['/api/admin', '/api/student']) assert.equal((await call(path)).status, 401)
})

test('surnames match without case, ñ or suffix; admin passwords are exact', async () => {
  for (const typed of ['PEÑA', 'pena', 'Peña Jr.']) assert.equal((await login('111', typed)).status, 200, typed)
  assert.equal((await login('admin', 'secret-1')).status, 401)
  assert.equal((await login('333', '')).status, 401)
})

test('a dropped student cannot log in', async () => {
  const result = await login('444', 'diaz')
  assert.equal(result.status, 403)
  assert.match(result.text, /dropped/)
})

test('a student gets only their own record', async () => {
  const token = await tokenOf('111', 'pena')
  const own = await call('/api/student', token)
  assert.match(own.text, /ANA/)
  assert.doesNotMatch(own.text, /BEN|222/)
  assert.equal((await call('/api/admin', token)).status, 403)
})

test('a student submits once, only after agreeing, and the admin sees it', async () => {
  const token = await tokenOf('111', 'pena')
  const entry = { section: '1-1 TEST', remarks: 'Thank you', agreed: true }
  assert.equal((await call('/api/submissions', token, { ...entry, agreed: false })).status, 400)
  assert.equal((await call('/api/submissions', token, { ...entry, section: 'other' })).status, 404)
  assert.equal((await call('/api/submissions', token, entry)).status, 200)
  assert.equal((await call('/api/submissions', token, entry)).status, 409)

  const { submissions, sections } = JSON.parse((await call('/api/admin', await tokenOf('admin', 'Secret-1'))).text)
  assert.equal(sections.length, 1)
  assert.deepEqual(submissions.map((s: { studentId: string; remarks: string }) => [s.studentId, s.remarks]), [['111', 'Thank you']])
})

test('simultaneous submissions are all kept', async () => {
  const [first, second] = await Promise.all([tokenOf('555', 'reyes'), tokenOf('222', 'cruz')])
  const remarks = '=1+1 <b>&"ñ"\nline 2 😀'
  const results = await Promise.all([
    call('/api/submissions', first, { section: '1-1 TEST', remarks, agreed: true }),
    call('/api/submissions', first, { section: '1-1 TEST', remarks: 'twice', agreed: true }),
    call('/api/submissions', second, { section: '1-1 TEST', remarks: '123', agreed: true }),
  ])
  assert.deepEqual(results.map((r) => r.status), [200, 409, 200])
  const saved = await createSubmissionRepository(store).findAll()
  assert.deepEqual(saved.map((s) => s.studentId), ['111', '555', '222'])
  assert.equal(saved[1].remarks, remarks)
  assert.equal(saved[2].remarks, '123')
})

test('a changed login token is rejected', async () => {
  const [payload, signature] = (await tokenOf('111', 'pena')).split('.')
  const session = JSON.parse(Buffer.from(payload, 'base64url').toString())
  session.user.role = 'admin'
  const forged = Buffer.from(JSON.stringify(session)).toString('base64url')
  for (const token of [`${forged}.${signature}`, `${forged}.`, forged, `${payload}.x`]) {
    assert.equal((await call('/api/admin', token)).status, 401)
  }
})

test('private files cannot be downloaded', async () => {
  assert.equal((await call('/')).text, 'page')
  for (const path of ['/.env', '/..%2F.env', '/..%5C.env', '/secrets/google-key.json']) {
    assert.equal((await call(path)).status, 404, path)
  }
})

test('five wrong passwords lock the username', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await login('222', 'wrong')).status, 401)
  assert.equal((await login('222', 'CRUZ')).status, 429)
  assert.equal((await login('111', 'pena')).status, 200)
})
