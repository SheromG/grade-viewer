import { GOOGLE_READ_CACHE_MS, GOOGLE_REQUEST_TIMEOUT_MS, GOOGLE_TOKEN_CACHE_MS } from '../../config/constants.ts'
import { PromiseCache } from '../../utils/PromiseCache.ts'
import type { Row } from '../DataStore.ts'
import { requestAccessToken, type ServiceAccountKey } from './accessToken.ts'
import { describeSheetsError } from './describeSheetsError.ts'

const SHEETS_URL = 'https://sheets.googleapis.com/v4/spreadsheets'
const FIRST_TAB_COLUMNS = 'A:AH'
const FIRST_TAB_START = 'A1'

export type SheetsClient = ReturnType<typeof createSheetsClient>

const titlePath = (id: string) => `${id}?fields=properties.title`
const valuesPath = (id: string) => `${id}/values/${FIRST_TAB_COLUMNS}?valueRenderOption=UNFORMATTED_VALUE`
const appendPath = (id: string) =>
  `${id}/values/${FIRST_TAB_START}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`

export function createSheetsClient(key: ServiceAccountKey) {
  const tokens = new PromiseCache(GOOGLE_TOKEN_CACHE_MS)
  const reads = new PromiseCache(GOOGLE_READ_CACHE_MS)

  async function send(path: string, options: RequestInit = {}) {
    const token = await tokens.getOrLoad('access-token', () => requestAccessToken(key))
    const response = await fetch(`${SHEETS_URL}/${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(GOOGLE_REQUEST_TIMEOUT_MS),
    })
    if (!response.ok) {
      const details = await response.text()
      throw new Error(describeSheetsError({ status: response.status, details, serviceAccountEmail: key.client_email }))
    }
    return response.json()
  }

  async function readTitle(id: string): Promise<string> {
    const { properties } = await reads.getOrLoad(titlePath(id), () => send(titlePath(id)))
    return properties.title
  }

  async function readRows(id: string): Promise<Row[]> {
    const { values = [] } = await reads.getOrLoad(valuesPath(id), () => send(valuesPath(id)))
    return values
  }

  async function appendRows(id: string, rows: string[][]) {
    try {
      await send(appendPath(id), { method: 'POST', body: JSON.stringify({ values: rows }) })
    } finally {
      reads.invalidate(valuesPath(id))
    }
  }

  return { readTitle, readRows, appendRows }
}
