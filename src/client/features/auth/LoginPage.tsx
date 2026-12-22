import { useState, type FormEvent } from 'react'
import { login } from '../../api/endpoints'
import { useAuthStore } from './authStore'

export default function LoginPage() {
  const signIn = useAuthStore((state) => state.signIn)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      signIn(await login({ username: String(form.get('username')), password: String(form.get('password')) }))
    } catch (reason) {
      setError((reason as Error).message)
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-linear-to-br from-primary via-secondary to-tertiary p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-box bg-base-100 p-6 sm:p-8">
        <h1 className="text-3xl">Class records</h1>
        <p className="mt-1">Enter your credentials to log in.</p>
        <label className="mt-6 block font-semibold" htmlFor="username">Username</label>
        <input id="username" name="username" required autoFocus autoComplete="username" className="input mt-1 w-full" />
        <label className="mt-4 block font-semibold" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input mt-1 w-full" />
        {error && <p role="alert" className="mt-4 text-error">{error}</p>}
        <button className="btn btn-primary mt-6 w-full" disabled={busy}>Log in</button>
      </form>
    </main>
  )
}
