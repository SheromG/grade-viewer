import type { IncomingMessage, ServerResponse } from 'node:http'
import { BUILD_DIRECTORY } from './config/constants.ts'
import { requireSessionSecret } from './config/environment.ts'
import { createHttpServer } from './http/createHttpServer.ts'
import { connectDataStore } from './storage/connectDataStore.ts'

const server = createHttpServer({
  store: connectDataStore(),
  publicDirectory: BUILD_DIRECTORY,
  sessionSecret: requireSessionSecret(),
  readClientAddress: ({ headers }) => headers['x-real-ip']?.toString(),
})

export default function handler(request: IncomingMessage, response: ServerResponse) {
  server.emit('request', request, response)
}
