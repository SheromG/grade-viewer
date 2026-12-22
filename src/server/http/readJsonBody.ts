import type { IncomingMessage } from 'node:http'
import { MAX_REQUEST_BYTES } from '../config/constants.ts'
import { HttpError } from './HttpError.ts'

export type JsonBody = Record<string, unknown>

async function readText(request: IncomingMessage) {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > MAX_REQUEST_BYTES) throw new HttpError(413, 'That is too long.')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

export async function readJsonBody(request: IncomingMessage): Promise<JsonBody> {
  const body = parseJson(await readText(request))
  if (!body || typeof body !== 'object') throw new HttpError(400, 'The request is not valid.')
  return body as JsonBody
}
