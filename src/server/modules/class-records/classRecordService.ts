import type { Section } from '../../../shared/types.ts'
import type { ClassSheet, DataStore } from '../../storage/DataStore.ts'
import { errorMessage } from '../../utils/errors.ts'
import { parseClassRecord } from './parseClassRecord.ts'

export type ClassRecordService = ReturnType<typeof createClassRecordService>

function toSection(sheet: ClassSheet): Section {
  const { name } = sheet
  if ('error' in sheet) return { name, students: [], error: sheet.error }
  try {
    return { name, students: parseClassRecord(sheet.rows) }
  } catch (error) {
    return { name, students: [], error: errorMessage(error) }
  }
}

export function createClassRecordService(store: DataStore) {
  async function listSections() {
    return (await store.readClassSheets()).map(toSection)
  }

  async function findEnrollments(studentId: string) {
    return (await listSections()).flatMap(({ name, students }) =>
      students.filter(({ id }) => id === studentId).map((student) => ({ section: name, student })),
    )
  }

  async function isDroppedFromAllClasses(studentId: string) {
    const enrollments = await findEnrollments(studentId)
    return enrollments.length > 0 && enrollments.every(({ student }) => student.dropped)
  }

  return { listSections, findEnrollments, isDroppedFromAllClasses }
}
