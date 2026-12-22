import type { Student } from '../../../shared/types'
import { hasPassed } from '../grades/grades'

export default function GradeSummary({ students }: { students: Student[] }) {
  const active = students.filter((s) => !s.dropped)
  const grades = active.map((s) => s.finalGrade).filter((g) => typeof g === 'number')
  const passing = active.filter(hasPassed).length
  const facts: [string, string | number][] = [
    ['Students', students.length],
    ['Class average', grades.length ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2) : '—'],
    ['Passed', passing],
    ['Not passed', active.length - passing],
    ['Dropped', students.length - active.length],
  ]
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-3">
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm">{label}</dt>
          <dd className="text-2xl">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
