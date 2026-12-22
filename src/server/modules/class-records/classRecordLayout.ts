export type PartLayout = { title: string; firstColumn: number; labels: string[] }
export type SideLayout = { title: string; parts: PartLayout[]; totalColumn: number }

export const HEADERS = [
  '', '', 'Quiz', '', '', '', '', 'Total', 'Average', 'Weight',
  'Midterm Exam', 'Final Exam', 'Total', 'Average', 'Weight', 'Lecture Total', 'Lecture Weight',
  'Laboratory', '', '', '', '', 'Total', 'Average', 'Weight',
  'Midterm Laboratory', 'Final Laboratory', 'Total', 'Average', 'Weight', 'Laboratory Total', 'Laboratory Weight',
  'Final Grade', 'Equivalent',
]

export const COLUMNS = { studentId: 0, studentName: 1, finalGrade: 32, equivalent: 33 }

export const LECTURE: SideLayout = {
  title: 'Lecture',
  parts: [
    { title: 'Quizzes', firstColumn: 2, labels: ['Quiz 1', 'Quiz 2', 'Quiz 3', 'Quiz 4', 'Quiz 5'] },
    { title: 'Exams', firstColumn: 10, labels: ['Midterm', 'Final'] },
  ],
  totalColumn: 15,
}

export const LABORATORY: SideLayout = {
  title: 'Laboratory',
  parts: [
    { title: 'Laboratories', firstColumn: 17, labels: ['Lab 1', 'Lab 2', 'Lab 3', 'Lab 4', 'Lab 5'] },
    { title: 'Laboratory exams', firstColumn: 25, labels: ['Midterm', 'Final'] },
  ],
  totalColumn: 30,
}
