import type { Student } from '../../../shared/types'
import Modal from '../../components/Modal'
import GradeDetails from '../grades/GradeDetails'

export default function StudentDialog({ student, section, onClose }: { student: Student; section: string; onClose: () => void }) {
  return (
    <Modal label={student.name} className="max-w-4xl p-0 tabular-nums" onClose={onClose}>
      <GradeDetails
        student={student}
        section={section}
        action={
          <form method="dialog">
            <button className="btn btn-primary">Close</button>
          </form>
        }
      />
    </Modal>
  )
}
