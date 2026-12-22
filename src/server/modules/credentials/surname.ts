const NAME_SUFFIX = /\s+(JR|SR|II|III|IV)\.?$/i

export function extractSurname(fullName: string) {
  return fullName.split(',')[0].trim().replace(NAME_SUFFIX, '')
}

export function normalizeSurname(surname: string) {
  return extractSurname(surname).normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '')
}
