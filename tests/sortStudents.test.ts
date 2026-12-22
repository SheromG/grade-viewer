import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sortStudents } from '../src/client/features/admin/sortStudents.ts'
import type { Student } from '../src/shared/types.ts'

const students = [
  { name: 'Cruz', finalGrade: 80, dropped: false },
  { name: 'Abad', finalGrade: null, dropped: true },
  { name: 'Bautista', finalGrade: 95, dropped: false },
  { name: 'Diaz', finalGrade: null, dropped: false },
] as Student[]

const names = (by: 'name' | 'finalGrade', descending: boolean) =>
  sortStudents(students, { by, descending }).map((s) => s.name)

test('sorts by name with dropped students last', () => {
  assert.deepEqual(names('name', false), ['Bautista', 'Cruz', 'Diaz', 'Abad'])
  assert.deepEqual(names('name', true), ['Diaz', 'Cruz', 'Bautista', 'Abad'])
})

test('sorts by final grade with missing grades after real ones', () => {
  assert.deepEqual(names('finalGrade', true), ['Bautista', 'Cruz', 'Diaz', 'Abad'])
  assert.deepEqual(names('finalGrade', false), ['Cruz', 'Bautista', 'Diaz', 'Abad'])
})
