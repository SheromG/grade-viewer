import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import type { ServiceAccountKey } from '../storage/google/accessToken.ts'
import type { SpreadsheetIds } from '../storage/google/googleDataStore.ts'
import { hasErrorCode } from '../utils/errors.ts'

const CLASS_SHEET_PREFIX = 'CLASS_SHEET_'
const MIN_SESSION_SECRET_LENGTH = 32
const SPREADSHEET_ID_PATTERN = /\/d\/([\w-]{20,})/

export type Environment = { key: ServiceAccountKey; spreadsheets: SpreadsheetIds }

export function parseSpreadsheetId(link: string, setting: string) {
  const id = link.match(SPREADSHEET_ID_PATTERN)?.[1]
  if (!id) throw new Error(`${setting} in .env is not a Google Sheets link.`)
  return id
}

function loadEnvironmentFile() {
  try {
    process.loadEnvFile()
  } catch (error) {
    if (!hasErrorCode(error, 'ENOENT')) throw error
  }
}

function readServiceAccountKey(): ServiceAccountKey {
  const { GOOGLE_KEY_JSON, GOOGLE_KEY_FILE } = process.env
  if (!GOOGLE_KEY_JSON && !GOOGLE_KEY_FILE) {
    throw new Error('Set GOOGLE_KEY_FILE in .env, or GOOGLE_KEY_JSON on Vercel. See docs/google-sheets.md.')
  }
  const source = GOOGLE_KEY_JSON ? 'GOOGLE_KEY_JSON' : `the Google key file ${GOOGLE_KEY_FILE}`
  let key: Partial<ServiceAccountKey>
  try {
    key = JSON.parse(GOOGLE_KEY_JSON || readFileSync(GOOGLE_KEY_FILE!, 'utf8'))
  } catch {
    throw new Error(`Cannot read ${source}.`)
  }
  const { client_email, private_key } = key
  if (!client_email || !private_key) throw new Error(`There is no service account key in ${source}.`)
  return { client_email, private_key }
}

function readClassSpreadsheetIds() {
  const ids = Object.entries(process.env).flatMap(([setting, link]) =>
    setting.startsWith(CLASS_SHEET_PREFIX) && link ? [parseSpreadsheetId(link, setting)] : [],
  )
  if (ids.length === 0) throw new Error(`Add at least one class record link to .env, such as ${CLASS_SHEET_PREFIX}1.`)
  return ids
}

export function loadEnvironment(): Environment {
  loadEnvironmentFile()
  const { CREDENTIALS_SHEET = '', SUBMISSIONS_SHEET = '' } = process.env

  return {
    spreadsheets: {
      classes: readClassSpreadsheetIds(),
      credentials: parseSpreadsheetId(CREDENTIALS_SHEET, 'CREDENTIALS_SHEET'),
      submissions: parseSpreadsheetId(SUBMISSIONS_SHEET, 'SUBMISSIONS_SHEET'),
    },
    key: readServiceAccountKey(),
  }
}

export function requireSessionSecret() {
  const { SESSION_SECRET = '' } = process.env
  if (SESSION_SECRET.length < MIN_SESSION_SECRET_LENGTH) {
    throw new Error(`Set SESSION_SECRET to at least ${MIN_SESSION_SECRET_LENGTH} random characters.`)
  }
  return SESSION_SECRET
}

export function createTemporarySessionSecret() {
  return randomBytes(MIN_SESSION_SECRET_LENGTH).toString('base64url')
}
