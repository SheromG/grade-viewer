import { createHash, timingSafeEqual } from 'node:crypto'
import type { Credential } from '../credentials/credentialRepository.ts'
import { normalizeSurname } from '../credentials/surname.ts'

const hash = (text: string) => createHash('sha256').update(text).digest()

export function verifyPassword({ role, password }: Credential, attempt: string) {
  const normalize = role === 'student' ? normalizeSurname : (text: string) => text
  const expected = normalize(password)
  return expected !== '' && timingSafeEqual(hash(expected), hash(normalize(attempt)))
}
