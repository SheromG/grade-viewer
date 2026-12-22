import { useAuthStore } from '../features/auth/authStore'

async function sendRequest<Result>(path: string, options: RequestInit): Promise<Result> {
  const { token, signOut } = useAuthStore.getState()
  const response = await fetch(`/api/${path}`, {
    ...options,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  }).catch(() => {
    throw new Error('Cannot reach the server. Check your connection, then try again.')
  })
  const result = await response
    .json()
    .catch(() => ({ error: `The server gave an unexpected answer (${response.status}).` }))

  if (response.status === 401 && token) signOut()
  if (!response.ok || result.error) throw new Error(result.error)
  return result
}

export const apiGet = <Result>(path: string) => sendRequest<Result>(path, { method: 'GET' })

export const apiPost = <Result>(path: string, body: object) =>
  sendRequest<Result>(path, { method: 'POST', body: JSON.stringify(body) })
