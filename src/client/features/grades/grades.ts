import type { Cell, Student } from '../../../shared/types'

const LOWEST_PASSING_EQUIVALENT = 3
const BLANK = '—'

export function hasPassed({ equivalent }: Student) {
  return typeof equivalent === 'number' && equivalent <= LOWEST_PASSING_EQUIVALENT
}

export function formatGrade(value: Cell) {
  if (value === null) return BLANK
  return typeof value === 'number' ? value.toFixed(2) : value
}

export function formatScore(value: Cell) {
  if (value === null) return BLANK
  return typeof value === 'number' ? String(Number(value.toFixed(2))) : value
}

export function formatPercent(weight: number) {
  return `${Number((weight * 100).toFixed(2))}%`
}
