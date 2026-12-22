import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SESSION_LIFETIME_MS } from '../src/server/config/constants.ts'
import { createSessionTokens } from '../src/server/modules/auth/sessionTokens.ts'
import type { User } from '../src/shared/types.ts'

const user: User = { username: '111', name: 'PEÑA, ANA', role: 'student' }

test('a login works on every server copy with the same secret', () => {
  const token = createSessionTokens('one').issue(user)
  assert.deepEqual(createSessionTokens('one').read(token), user)
  assert.equal(createSessionTokens('two').read(token), undefined)
})

test('a login expires', (context) => {
  context.mock.timers.enable({ apis: ['Date'], now: 0 })
  const tokens = createSessionTokens('one')
  const token = tokens.issue(user)
  context.mock.timers.tick(SESSION_LIFETIME_MS - 1)
  assert.deepEqual(tokens.read(token), user)
  context.mock.timers.tick(1)
  assert.equal(tokens.read(token), undefined)
})
