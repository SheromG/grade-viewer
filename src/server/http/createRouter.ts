import type { IncomingMessage } from 'node:http'
import type { AdminOverview, Role, User } from '../../shared/types.ts'
import { createAuthService } from '../modules/auth/authService.ts'
import { createClassRecordService } from '../modules/class-records/classRecordService.ts'
import { createCredentialRepository } from '../modules/credentials/credentialRepository.ts'
import { createStudentService } from '../modules/students/studentService.ts'
import { createSubmissionRepository } from '../modules/submissions/submissionRepository.ts'
import type { DataStore } from '../storage/DataStore.ts'
import { HttpError } from './HttpError.ts'
import { readJsonBody } from './readJsonBody.ts'

export type RouterOptions = {
  store: DataStore
  sessionSecret: string
  readClientAddress?: (request: IncomingMessage) => string | undefined
}

type Context = { request: IncomingMessage; user: User }
type Route = { role: Role; handle: (context: Context) => unknown }

const BEARER_PREFIX = 'Bearer '

function readToken({ headers }: IncomingMessage) {
  return headers.authorization?.startsWith(BEARER_PREFIX) ? headers.authorization.slice(BEARER_PREFIX.length) : ''
}

const readSocketAddress = (request: IncomingMessage) => request.socket.remoteAddress

export function createRouter({ store, sessionSecret, readClientAddress = readSocketAddress }: RouterOptions) {
  const classRecords = createClassRecordService(store)
  const submissions = createSubmissionRepository(store)
  const students = createStudentService({ classRecords, submissions })
  const auth = createAuthService({ classRecords, credentials: createCredentialRepository(store), sessionSecret })

  async function login(request: IncomingMessage) {
    const { username, password } = await readJsonBody(request)
    return auth.login({ device: readClientAddress(request), username, password })
  }

  async function getAdminOverview(): Promise<AdminOverview> {
    const [sections, allSubmissions] = await Promise.all([classRecords.listSections(), submissions.findAll()])
    return { sections, submissions: allSubmissions }
  }

  const routes: Record<string, Route> = {
    'GET /api/admin': { role: 'admin', handle: getAdminOverview },
    'GET /api/student': { role: 'student', handle: ({ user }) => students.listRecords(user.username) },
    'POST /api/submissions': {
      role: 'student',
      handle: async ({ request, user }) => students.submitRemarks(user.username, await readJsonBody(request)),
    },
  }

  return async function route(request: IncomingMessage, path: string): Promise<unknown> {
    const endpoint = `${request.method} ${path}`
    if (endpoint === 'POST /api/login') return login(request)

    const user = auth.authenticate(readToken(request))
    const match = routes[endpoint]
    if (match?.role !== user.role) throw new HttpError(403, 'You cannot open this.')
    return match.handle({ request, user })
  }
}
