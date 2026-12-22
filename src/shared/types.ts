export type Cell = number | string | null

export type Item = { label: string; score: Cell; max: number }

export type Part = {
  title: string
  items: Item[]
  total: Cell
  max: number
  average: Cell
  weight: number
  weighted: Cell
}

export type Side = {
  title: string
  parts: Part[]
  total: Cell
  weight: number
  weighted: Cell
}

export type Student = {
  id: string
  name: string
  lecture: Side
  laboratory: Side
  finalGrade: Cell
  equivalent: Cell
  dropped: boolean
}

export type Section = { name: string; students: Student[]; error?: string }

export type Role = 'admin' | 'student'

export type User = { username: string; name: string; role: Role }

export type LoginResult = { token: string; user: User }

export type Submission = { studentId: string; name: string; section: string; remarks: string; submittedAt: string }

export type AdminOverview = { sections: Section[]; submissions: Submission[] }

export type StudentRecord = { section: string; student: Student; submission?: Submission }
