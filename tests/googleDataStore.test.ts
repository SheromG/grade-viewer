import assert from 'node:assert/strict'
import { createVerify, generateKeyPairSync } from 'node:crypto'
import { afterEach, test } from 'node:test'
import { parseSpreadsheetId } from '../src/server/config/environment.ts'
import { createSubmissionRepository } from '../src/server/modules/submissions/submissionRepository.ts'
import { createGoogleDataStore } from '../src/server/storage/google/googleDataStore.ts'
import { createSheetsClient } from '../src/server/storage/google/sheetsClient.ts'
const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const key = { client_email: 'app@test.example', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) as string }
const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

function fakeGoogle(sheets: Record<string, { title: string; values?: unknown[][] }>, failure?: { status: number; text: string }) {
  const calls: string[] = []
  globalThis.fetch = (async (input: string, options: RequestInit) => {
    const url = new URL(input)
    if (url.host === 'oauth2.googleapis.com') {
      const [head, claims, signature] = (options.body as URLSearchParams).get('assertion')!.split('.')
      assert.ok(createVerify('RSA-SHA256').update(`${head}.${claims}`).verify(publicKey, signature, 'base64url'))
      calls.push('token')
      return Response.json({ access_token: 'test-token' })
    }
    assert.equal((options.headers as Record<string, string>).Authorization, 'Bearer test-token')
    const path = url.pathname.replace('/v4/spreadsheets/', '')
    calls.push(`${options.method} ${path}`)
    if (failure) return new Response(failure.text, { status: failure.status })
    const sheet = sheets[path.split('/')[0]]
    if (path.endsWith(':append')) {
      assert.equal(url.searchParams.get('valueInputOption'), 'RAW')
      sheet.values = [...(sheet.values ?? []), ...JSON.parse(options.body as string).values]
      return Response.json({})
    }
    return Response.json(path.includes('/values/') ? { values: sheet.values } : { properties: { title: sheet.title } })
  }) as typeof fetch
  return calls
}

const connect = (classes: string[] = []) =>
  createGoogleDataStore(createSheetsClient(key), { credentials: 'cred', submissions: 'subs', classes })
const entry = { studentId: '111', name: 'PEÑA, ANA', section: '1-1 TEST', remarks: '=1+1', submittedAt: 'today' }

test('submissions are added to an empty sheet once per student', async () => {
  const sheets = { subs: { title: 'Submissions', values: undefined as unknown[][] | undefined } }
  fakeGoogle(sheets)
  const submissions = createSubmissionRepository(connect())
  await submissions.add(entry)
  await assert.rejects(submissions.add(entry), /already submitted/)
  await submissions.add({ ...entry, studentId: '222' })
  assert.deepEqual((await submissions.findAll()).map((s) => s.studentId), ['111', '222'])
  assert.equal(sheets.subs.values?.length, 3)
})

test('class sheets are named by title, sorted, and shared by many readers', async () => {
  const calls = fakeGoogle({ b: { title: '3-2 X Class Records.xlsx', values: [['b']] }, a: { title: '3-1 X Class Records', values: [['a']] } })
  const store = connect(['b', 'a'])
  const results = await Promise.all(Array.from({ length: 50 }, () => store.readClassSheets()))
  assert.deepEqual(results[49], [{ name: '3-1 X', rows: [['a']] }, { name: '3-2 X', rows: [['b']] }])
  assert.equal(calls.length, 5)
})

test('setup mistakes are explained', async () => {
  for (const [status, text, message] of [
    [403, 'PERMISSION_DENIED', /Share this sheet with app@test\.example/],
    [403, 'SERVICE_DISABLED', /API is not turned on/],
    [400, 'This operation is not supported for this document', /Save as Google Sheets/],
    [404, '', /Check the link/],
  ] as const) {
    fakeGoogle({}, { status, text })
    await assert.rejects(connect().readTable('credentials'), message)
  }
})

test('the ID is taken from a sheet link', () => {
  const id = '1AbCdEfGhIjKlMnOpQrStUvWxYz_0123456789-abcd'
  assert.equal(parseSpreadsheetId(`https://docs.google.com/spreadsheets/d/${id}/edit?gid=0#gid=0`, 'X'), id)
  assert.throws(() => parseSpreadsheetId('https://example.com', 'CLASS_SHEET_1'), /CLASS_SHEET_1/)
})
