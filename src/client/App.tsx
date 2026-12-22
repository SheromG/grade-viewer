import AdminPage from './features/admin/AdminPage'
import { useAuthStore } from './features/auth/authStore'
import LoginPage from './features/auth/LoginPage'
import StudentPage from './features/student/StudentPage'

export default function App() {
  const user = useAuthStore((state) => state.user)
  if (!user) return <LoginPage />
  return user.role === 'admin' ? <AdminPage /> : <StudentPage />
}
