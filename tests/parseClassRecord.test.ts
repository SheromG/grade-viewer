import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseClassRecord } from '../src/server/modules/class-records/parseClassRecord.ts'

const TITLES = ['', '', 'Quiz', '', '', '', '', 'Total', 'Average', 'Weight', 'Midterm Exam', 'Final Exam', 'Total', 'Average', 'Weight',
  'Lecture Total', 'Lecture Weight', 'Laboratory', '', '', '', '', 'Total', 'Average', 'Weight', 'Midterm Laboratory',
  'Final Laboratory', 'Total', 'Average', 'Weight', 'Laboratory Total', 'Laboratory Weight', 'Final Grade', 'Equivalent']
const LIMITS = ['Student ID', 'Student Name', 10, 20, 15, 10, 15, '', '', 0.4, 70, 100, '', '', 0.6, 1, 0.6,
  100, 100, 100, 100, 100, '', '', 0.6, 100, 100, '', '', 0.4, 1, 0.4]
const STUDENT = [111, 'CRUZ, BEN', 8, 16, 12, 8, 12, 56, 80, 32, 35, 67, 102, 60, 36, 68, 40.8,
  91, 92, 90, 88, 89, 450, 90, 54, 80, 90, 170, 85, 34, 88, 35.2, 76, 2.75]

test('every column is read into the right place', () => {
  const [student] = parseClassRecord([TITLES, LIMITS, STUDENT])
  const read = [student.lecture, student.laboratory].flatMap((side) => [
    ...side.parts.flatMap((part) => [...part.items.map((item) => item.score), part.total, part.average, part.weighted]),
    side.total,
    side.weighted,
  ])
  assert.equal(student.id, '111')
  assert.deepEqual([student.name, ...read, student.finalGrade, student.equivalent], STUDENT.slice(1))
  assert.deepEqual([student.lecture, student.laboratory].flatMap((s) => [...s.parts.map((p) => p.max), s.weight]), [70, 170, 0.6, 500, 200, 0.4])
})

test('students without scores are dropped and listed last', () => {
  const students = parseClassRecord([TITLES, LIMITS, [222, 'AMIL, JO'], STUDENT, [333, 'BO, LEE', 0]])
  assert.deepEqual(students.map((s) => [s.id, s.dropped]), [['111', false], ['333', false], ['222', true]])
})

test('rejects a sheet with different columns', () => {
  assert.throws(() => parseClassRecord([['Name', 'Grade']]), /Row 1, column 1/)
})
