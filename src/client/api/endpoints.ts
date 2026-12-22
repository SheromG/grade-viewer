import type { AdminOverview, LoginResult, StudentRecord, Submission } from '../../shared/types'
import { apiGet, apiPost } from './client'

export type LoginForm = { username: string; password: string }
export type SubmissionForm = { section: string; remarks: string; agreed: boolean }

export const login = (form: LoginForm) => apiPost<LoginResult>('login', form)
export const fetchAdminOverview = () => apiGet<AdminOverview>('admin')
export const fetchStudentRecords = () => apiGet<StudentRecord[]>('student')
export const submitRemarks = (form: SubmissionForm) => apiPost<Submission>('submissions', form)
