import type { Cell, Part, Side, Student } from '../../../shared/types.ts'
import type { Row } from '../../storage/DataStore.ts'
import { COLUMNS, HEADERS, LABORATORY, LECTURE, type PartLayout, type SideLayout } from './classRecordLayout.ts'

function toCell(value: unknown): Cell {
  if (value === null || value === undefined || value === '') return null
  return typeof value === 'number' ? value : String(value)
}

function assertHeaders(titles: Row) {
  const column = HEADERS.findIndex((header, index) => String(titles[index] ?? '').trim() !== header)
  if (column === -1) return
  throw new Error(`Row 1, column ${column + 1} should be "${HEADERS[column]}" but is "${titles[column] ?? ''}".`)
}

function readLimit(limits: Row, column: number) {
  const value = limits[column]
  if (typeof value !== 'number') throw new Error(`Row 2, column ${column + 1} should be a number.`)
  return value
}

function parsePart(row: Row, limits: Row, { title, firstColumn, labels }: PartLayout): Part {
  const items = labels.map((label, index) => ({
    label,
    score: toCell(row[firstColumn + index]),
    max: readLimit(limits, firstColumn + index),
  }))
  const totalColumn = firstColumn + labels.length
  const averageColumn = totalColumn + 1
  const weightColumn = totalColumn + 2
  return {
    title,
    items,
    total: toCell(row[totalColumn]),
    max: items.reduce((sum, { max }) => sum + max, 0),
    average: toCell(row[averageColumn]),
    weight: readLimit(limits, weightColumn),
    weighted: toCell(row[weightColumn]),
  }
}

function parseSide(row: Row, limits: Row, { title, parts, totalColumn }: SideLayout): Side {
  const weightColumn = totalColumn + 1
  return {
    title,
    parts: parts.map((part) => parsePart(row, limits, part)),
    total: toCell(row[totalColumn]),
    weight: readLimit(limits, weightColumn),
    weighted: toCell(row[weightColumn]),
  }
}

function hasAnyScore({ parts }: Side) {
  return parts.some(({ items }) => items.some(({ max, score }) => max > 0 && score !== null))
}

function parseStudent(row: Row, limits: Row): Student {
  const lecture = parseSide(row, limits, LECTURE)
  const laboratory = parseSide(row, limits, LABORATORY)
  return {
    id: String(row[COLUMNS.studentId] ?? ''),
    name: String(row[COLUMNS.studentName] ?? '').trim(),
    lecture,
    laboratory,
    finalGrade: toCell(row[COLUMNS.finalGrade]),
    equivalent: toCell(row[COLUMNS.equivalent]),
    dropped: !hasAnyScore(lecture) && !hasAnyScore(laboratory),
  }
}

function isStudentRow(row: Row) {
  return toCell(row[COLUMNS.studentId]) !== null || toCell(row[COLUMNS.studentName]) !== null
}

function byDroppedLast(a: Student, b: Student) {
  return Number(a.dropped) - Number(b.dropped)
}

export function parseClassRecord([titles = [], limits = [], ...rows]: readonly Row[]): Student[] {
  assertHeaders(titles)
  return rows
    .filter(isStudentRow)
    .map((row) => parseStudent(row, limits))
    .sort(byDroppedLast)
}
