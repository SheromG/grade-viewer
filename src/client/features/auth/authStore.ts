import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LoginResult, User } from '../../../shared/types'

type AuthState = {
  token: string | null
  user: User | null
  signIn: (login: LoginResult) => void
  signOut: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      signIn: ({ token, user }) => set({ token, user }),
      signOut: () => set({ token: null, user: null }),
    }),
    { name: 'grades-viewer-login' },
  ),
)
