import type { ReactNode } from 'react'
import { useAuthStore } from '../features/auth/authStore'

export default function Header({ title, children }: { title: string; children?: ReactNode }) {
  const { user, signOut } = useAuthStore()

  return (
    <header className="bg-linear-to-r from-primary to-secondary text-primary-content print:hidden">
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap pb-5 items-center justify-between gap-3">
          <h1 className="text-3xl">{title}</h1>
          <div className="flex items-center gap-4">
            <span>{user?.name}</span>
            <button type="button" className="btn btn-sm" onClick={signOut}>Log out</button>
          </div>
        </div>
        {children}
      </div>
    </header>
  )
}
