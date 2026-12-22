export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

export function hasErrorCode(error: unknown, code: string) {
  return error instanceof Error && 'code' in error && error.code === code
}
