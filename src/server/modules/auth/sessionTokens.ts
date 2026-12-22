import { createHmac, timingSafeEqual } from 'node:crypto'
import type { User } from '../../../shared/types.ts'
import { SESSION_LIFETIME_MS } from '../../config/constants.ts'

type Session = { user: User; expiresAt: number }

export function createSessionTokens(secret: string) {
  const sign = (payload: string) => createHmac('sha256', secret).update(payload).digest()

  function issue(user: User) {
    const session: Session = { user, expiresAt: Date.now() + SESSION_LIFETIME_MS }
    const payload = Buffer.from(JSON.stringify(session)).toString('base64url')
    return `${payload}.${sign(payload).toString('base64url')}`
  }

  function read(token: string): User | undefined {
    const [payload, signature = ''] = token.split('.')
    const expected = sign(payload)
    const actual = Buffer.from(signature, 'base64url')
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return undefined

    const { user, expiresAt }: Session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return expiresAt > Date.now() ? user : undefined
  }

  return { issue, read }
}
