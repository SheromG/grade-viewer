import type { StudentRecord } from '../../../shared/types'
import GradeDetails from '../grades/GradeDetails'

type Props = { record: StudentRecord; onSubmitRemarks: () => void }

export default function RecordCard({ record: { section, student, submission }, onSubmitRemarks }: Props) {
  return (
    <article className="overflow-hidden rounded-box border border-base-300 bg-base-100 tabular-nums">
      <GradeDetails
        student={student}
        section={section}
        action={
          !submission && (
            <button type="button" className="btn btn-primary" onClick={onSubmitRemarks}>
              Submit remarks
            </button>
          )
        }
      />
      {submission && (
        <div className="border-t border-base-300 bg-base-200 p-5 sm:px-6">
          <p className="font-semibold">You confirmed seeing this grade on {submission.submittedAt}.</p>
          <p className="mt-1 break-words whitespace-pre-wrap">{submission.remarks || 'No remarks.'}</p>
        </div>
      )}
    </article>
  )
}
