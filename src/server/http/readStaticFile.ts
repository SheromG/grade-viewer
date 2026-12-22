import { readFile } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { HttpError } from './HttpError.ts'

const DEFAULT_CONTENT_TYPE = 'application/octet-stream'
const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
}

export async function readStaticFile(directory: string, urlPath: string) {
  const root = resolve(directory)
  const file = resolve(join(root, urlPath === '/' ? 'index.html' : urlPath))
  if (!file.startsWith(root + sep)) throw new HttpError(404, 'Not found.')

  const content = await readFile(file).catch(() => {
    throw new HttpError(404, 'Not found.')
  })
  return { content, contentType: CONTENT_TYPES[extname(file)] ?? DEFAULT_CONTENT_TYPE }
}
