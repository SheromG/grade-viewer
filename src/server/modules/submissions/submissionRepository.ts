import type { Submission } from '../../../shared/types.ts'
import { HttpError } from '../../http/HttpError.ts'
import type { DataStore } from '../../storage/DataStore.ts'
import { createTable } from '../../storage/createTable.ts'

export type SubmissionRepository = ReturnType<typeof createSubmissionRepository>

const COLUMNS = ['Student ID', 'Name', 'Section', 'Remarks', 'Submitted']

function toSubmission([studentId, name, section, remarks, submittedAt]: string[]): Submission {
  return { studentId, name, section, remarks, submittedAt }
}

export function createSubmissionRepository(store: DataStore) {
  const table = createTable(store, 'submissions', COLUMNS)
  let lastWrite: Promise<unknown> = Promise.resolve()

  async function findAll() {
    return (await table.readRows()).map(toSubmission)
  }

  async function addIfMissing({ studentId, name, section, remarks, submittedAt }: Submission) {
    const isDuplicate = (await findAll()).some((s) => s.studentId === studentId && s.section === section)
    if (isDuplicate) throw new HttpError(409, 'You already submitted. Refresh the page to see it.')
    await table.appendRows([[studentId, name, section, remarks, submittedAt]])
  }

  function add(submission: Submission) {
    const write = lastWrite.then(() => addIfMissing(submission))
    lastWrite = write.catch(() => undefined)
    return write
  }

  return { findAll, add }
}
