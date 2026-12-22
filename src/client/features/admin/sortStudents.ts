import type { Student } from '../../../shared/types'

export type Sort = { by: 'name' | 'finalGrade'; descending: boolean }

export function sortStudents(students: Student[], sort?: Sort) {
  if (!sort) return students
  const { by, descending } = sort
  const direction = descending ? -1 : 1
  const rank = (s: Student) => {
    if (s.dropped) return 2
    return by === 'finalGrade' && typeof s.finalGrade !== 'number' ? 1 : 0
  }
  return [...students].sort((a, b) => {
    const difference = by === 'name' ? a.name.localeCompare(b.name) : Number(a.finalGrade) - Number(b.finalGrade)
    return rank(a) - rank(b) || direction * difference
  })
}
