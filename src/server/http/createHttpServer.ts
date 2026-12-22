import { createServer, type ServerResponse } from 'node:http'
import { createRouter, type RouterOptions } from './createRouter.ts'
import { HttpError } from './HttpError.ts'
import { readStaticFile } from './readStaticFile.ts'

export const API_PREFIX = '/api/'

type Options = RouterOptions & { publicDirectory: string }

function sendJson(response: ServerResponse, status: number, body: unknown) {
  response
    .writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    .end(JSON.stringify(body))
}

function sendError(response: ServerResponse, error: unknown) {
  if (error instanceof HttpError) return sendJson(response, error.status, { error: error.message })
  console.error(error)
  sendJson(response, 500, { error: 'Something went wrong on the server. Tell your teacher.' })
}

export function createHttpServer({ publicDirectory, ...routerOptions }: Options) {
  const route = createRouter(routerOptions)

  return createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.setHeader('X-Frame-Options', 'DENY')
    try {
      const path = decodeURIComponent((request.url ?? '/').split('?')[0])
      if (path.startsWith(API_PREFIX)) {
        sendJson(response, 200, await route(request, path))
        return
      }
      const { content, contentType } = await readStaticFile(publicDirectory, path)
      response.writeHead(200, { 'Content-Type': contentType }).end(content)
    } catch (error) {
      sendError(response, error)
    }
  })
}
