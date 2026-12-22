import type { ReactNode } from 'react'
import type { Student } from '../../../shared/types'
import GradeBreakdown from './GradeBreakdown'
import { formatGrade, hasPassed } from './grades'

type Props = { student: Student; section: string; action: ReactNode }

export default function GradeDetails({ student, section, action }: Props) {
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 bg-linear-to-r from-primary to-secondary p-5 text-primary-content sm:px-6">
        <div>
          <h2 className="text-2xl">{student.name}</h2>
          <p>{student.id}, {section}</p>
        </div>
        <dl className="flex gap-5 sm:gap-8">
          <div>
            <dt className="text-sm">Final grade</dt>
            <dd className="text-3xl">{formatGrade(student.finalGrade)}</dd>
          </div>
          <div>
            <dt className="text-sm">Equivalent</dt>
            <dd className="text-3xl">{formatGrade(student.equivalent)}</dd>
          </div>
          <div className="self-end">
            <dt className="sr-only">Result</dt>
            <dd className={`badge whitespace-nowrap ${hasPassed(student) ? 'badge-success' : 'badge-error'}`}>{hasPassed(student) ? 'Passed' : 'Not passed'}</dd>
          </div>
        </dl>
      </header>

      <div className="grid gap-8 p-5 sm:px-6 md:grid-cols-2">
        <GradeBreakdown side={student.lecture} />
        <GradeBreakdown side={student.laboratory} />
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-base-300 p-5 sm:px-6">
        <p className="uppercase">
          {formatGrade(student.lecture.weighted)} lecture + {formatGrade(student.laboratory.weighted)} laboratory ={' '}
          <strong>{formatGrade(student.finalGrade)} final grade</strong>
        </p>
        {action}
      </footer>
    </>
  )
}
