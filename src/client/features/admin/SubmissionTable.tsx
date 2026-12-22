import type { Student, Submission } from '../../../shared/types'

type Props = { section: string; students: Student[]; submissions: Submission[] }

export default function SubmissionTable({ section, students, submissions }: Props) {
  const byStudent = new Map(submissions.map((s) => [s.studentId, s]))
  const active = students.filter((s) => !s.dropped)
  const submitted = active.filter((s) => byStudent.has(s.id)).length
  return (
    <>
      <h2 className="mb-3 hidden text-2xl print:block">{section} submission report</h2>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          <strong className="text-2xl">{submitted} of {active.length}</strong> submitted,{' '}
          {active.length - submitted} haven't submitted yet
        </p>
        <button type="button" className="btn btn-primary print:hidden" onClick={() => window.print()}>Print report</button>
      </div>
      <div className="mt-5 overflow-x-auto rounded-box border border-base-300 bg-base-100 print:overflow-visible">
        <table className="table tabular-nums">
          <thead className="bg-secondary text-secondary-content print:text-base-content">
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Status</th>
              <th>Date</th>
              <th className="print:hidden">Remarks</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student, i) => {
              const submission = byStudent.get(student.id)
              return (
                <tr key={`${student.id}-${i}`} className={student.dropped ? 'bg-base-200' : ''}>
                  <td>{student.id}</td>
                  <td className="font-semibold">{student.name}</td>
                  <td>
                    {student.dropped ? (
                      <span className="badge badge-error print:text-base-content">DROPPED</span>
                    ) : (
                      <span className={`badge whitespace-nowrap print:text-base-content ${submission ? 'badge-primary' : 'badge-outline'}`}>
                        {submission ? 'Submitted' : 'Pending'}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap">{submission?.submittedAt}</td>
                  <td className="min-w-48 break-words whitespace-pre-wrap print:hidden">{submission && (submission.remarks || 'No remarks')}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
