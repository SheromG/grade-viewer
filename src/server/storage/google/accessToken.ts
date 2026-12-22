import { createSign } from 'node:crypto'
import { GOOGLE_REQUEST_TIMEOUT_MS } from '../../config/constants.ts'

export type ServiceAccountKey = { client_email: string; private_key: string }

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets'
const JWT_GRANT_TYPE = 'urn:ietf:params:oauth:grant-type:jwt-bearer'
const TOKEN_LIFETIME_SECONDS = 3600

const encodeSegment = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')

function createAssertion({ client_email, private_key }: ServiceAccountKey) {
  const issuedAt = Math.floor(Date.now() / 1000)
  const header = encodeSegment({ alg: 'RS256', typ: 'JWT' })
  const claims = encodeSegment({
    iss: client_email,
    scope: SHEETS_SCOPE,
    aud: TOKEN_URL,
    iat: issuedAt,
    exp: issuedAt + TOKEN_LIFETIME_SECONDS,
  })
  const unsigned = `${header}.${claims}`
  const signature = createSign('RSA-SHA256').update(unsigned).sign(private_key, 'base64url')
  return `${unsigned}.${signature}`
}

export async function requestAccessToken(key: ServiceAccountKey): Promise<string> {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({ grant_type: JWT_GRANT_TYPE, assertion: createAssertion(key) }),
    signal: AbortSignal.timeout(GOOGLE_REQUEST_TIMEOUT_MS),
  })
  if (!response.ok) {
    throw new Error('Google did not accept the key file. Check the clock on this computer, or create a new key.')
  }
  const { access_token } = await response.json()
  return access_token
}
