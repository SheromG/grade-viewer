import type { LoginResult, Role, User } from '../../../shared/types.ts'
import { LOGIN_LOCK_MS, MAX_LOGIN_ATTEMPTS } from '../../config/constants.ts'
import { HttpError } from '../../http/HttpError.ts'
import { ExpiringMap } from '../../utils/ExpiringMap.ts'
import type { ClassRecordService } from '../class-records/classRecordService.ts'
import type { Credential, CredentialRepository } from '../credentials/credentialRepository.ts'
import { createSessionTokens } from './sessionTokens.ts'
import { verifyPassword } from './verifyPassword.ts'

type Dependencies = { classRecords: ClassRecordService; credentials: CredentialRepository; sessionSecret: string }
type LoginAttempt = { device: string | undefined; username: unknown; password: unknown }

function isRole(role: string): role is Role {
  return role === 'admin' || role === 'student'
}

export function createAuthService({ classRecords, credentials, sessionSecret }: Dependencies) {
  const sessions = createSessionTokens(sessionSecret)
  const failedAttempts = new ExpiringMap<string, number>(LOGIN_LOCK_MS)

  function verifyAttempt(allCredentials: Credential[], device: string | undefined, username: string, password: string): User {
    const deviceAndUser = `${device} ${username}`
    const failures = failedAttempts.get(deviceAndUser) ?? 0
    if (failures >= MAX_LOGIN_ATTEMPTS) {
      throw new HttpError(429, 'Too many wrong tries. Wait 5 minutes, then try again.')
    }

    const credential = allCredentials.find((c) => c.username !== '' && c.username.toLowerCase() === username)
    if (!credential || !isRole(credential.role) || !verifyPassword(credential, password)) {
      failedAttempts.set(deviceAndUser, failures + 1)
      throw new HttpError(401, 'Wrong username or password.')
    }

    failedAttempts.delete(deviceAndUser)
    return { username: credential.username, name: credential.name, role: credential.role }
  }

  async function login({ device, username, password }: LoginAttempt): Promise<LoginResult> {
    if (typeof username !== 'string' || typeof password !== 'string') {
      throw new HttpError(400, 'Enter your username and password.')
    }

    const allCredentials = await credentials.findAll()
    const user = verifyAttempt(allCredentials, device, username.trim().toLowerCase(), password)
    if (user.role === 'student' && (await classRecords.isDroppedFromAllClasses(user.username))) {
      throw new HttpError(403, 'You are marked as dropped, so you cannot log in. Ask your teacher.')
    }

    return { token: sessions.issue(user), user }
  }

  function authenticate(token: string): User {
    const user = sessions.read(token)
    if (!user) throw new HttpError(401, 'Your session ended. Log in again.')
    return user
  }

  return { login, authenticate }
}
