import type { StudentRecord, Submission } from '../../../shared/types.ts'
import { MAX_REMARKS_LENGTH, TIME_ZONE } from '../../config/constants.ts'
import { HttpError } from '../../http/HttpError.ts'
import type { JsonBody } from '../../http/readJsonBody.ts'
import type { ClassRecordService } from '../class-records/classRecordService.ts'
import type { SubmissionRepository } from '../submissions/submissionRepository.ts'

type Dependencies = { classRecords: ClassRecordService; submissions: SubmissionRepository }

const formatTimestamp = (date: Date) =>
  date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: TIME_ZONE })

export function createStudentService({ classRecords, submissions }: Dependencies) {
  async function findActiveEnrollments(studentId: string) {
    return (await classRecords.findEnrollments(studentId)).filter(({ student }) => !student.dropped)
  }

  async function listRecords(studentId: string): Promise<StudentRecord[]> {
    const [enrollments, allSubmissions] = await Promise.all([findActiveEnrollments(studentId), submissions.findAll()])
    return enrollments.map(({ section, student }) => ({
      section,
      student,
      submission: allSubmissions.find((s) => s.studentId === studentId && s.section === section),
    }))
  }

  async function submitRemarks(studentId: string, { section, remarks, agreed }: JsonBody): Promise<Submission> {
    if (agreed !== true) throw new HttpError(400, 'Tick the confirmation before you submit.')
    if (typeof remarks !== 'string' || remarks.length > MAX_REMARKS_LENGTH) {
      throw new HttpError(400, `Remarks can have up to ${MAX_REMARKS_LENGTH} characters.`)
    }

    const enrollment = (await findActiveEnrollments(studentId)).find((e) => e.section === section)
    if (!enrollment) throw new HttpError(404, 'Class record not found.')

    const submission = {
      studentId,
      name: enrollment.student.name,
      section: enrollment.section,
      remarks: remarks.trim(),
      submittedAt: formatTimestamp(new Date()),
    }
    await submissions.add(submission)
    return submission
  }

  return { listRecords, submitRemarks }
}
