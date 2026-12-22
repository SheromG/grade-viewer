import { useState } from 'react'
import type { Section, Student } from '../../../shared/types'
import { formatGrade, hasPassed } from '../grades/grades'
import GradeSummary from './GradeSummary'
import SortHeader from './SortHeader'
import { sortStudents, type Sort } from './sortStudents'
import StudentDialog from './StudentDialog'

type Props = { section: Section; sort?: Sort; onSort: (sort: Sort) => void }

export default function GradeTable({ section, sort, onSort }: Props) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Student>()
  const query = search.trim().toLowerCase()
  const matches = section.students.filter((s) => s.name.toLowerCase().includes(query) || s.id.includes(query))
  const shown = sortStudents(matches, sort)

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <GradeSummary students={section.students} />
        <input
          type="search"
          aria-label="Search by name or student ID"
          placeholder="Search name or student ID"
          className="input w-full sm:w-72"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="mt-5 overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table tabular-nums">
          <thead className="bg-secondary text-secondary-content">
            <tr>
              <th>Student ID</th>
              <SortHeader label="Name" by="name" sort={sort} onSort={onSort} />
              <th className="hidden text-right sm:table-cell">Lecture weight</th>
              <th className="hidden text-right sm:table-cell">Laboratory weight</th>
              <SortHeader label="Final grade" by="finalGrade" sort={sort} onSort={onSort} className="text-right" />
              <th className="text-right">Equivalent</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((s, i) => (
              <tr
                key={`${s.id}-${i}`}
                className={s.dropped ? 'bg-base-200' : 'cursor-pointer hover:bg-base-200'}
                onClick={s.dropped ? undefined : () => setSelected(s)}
              >
                <td>{s.id}</td>
                <td>
                  {s.dropped ? (
                    <span className="font-semibold">{s.name}</span>
                  ) : (
                    <button type="button" className="cursor-pointer text-left font-semibold hover:underline">
                      {s.name}
                    </button>
                  )}
                </td>
                <td className="hidden text-right sm:table-cell">{formatGrade(s.lecture.weighted)}</td>
                <td className="hidden text-right sm:table-cell">{formatGrade(s.laboratory.weighted)}</td>
                <td className="text-right font-semibold">{formatGrade(s.finalGrade)}</td>
                <td className={`text-right text-lg ${hasPassed(s) ? '' : 'text-error'}`}>
                  {s.dropped ? <span className="badge badge-error">DROPPED</span> : formatGrade(s.equivalent)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <p className="p-6">{query ? `No student in ${section.name} matches "${search}".` : 'This class record has no students.'}</p>
        )}
      </div>
      {selected && <StudentDialog student={selected} section={section.name} onClose={() => setSelected(undefined)} />}
    </>
  )
}
