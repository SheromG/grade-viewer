import { useEffect, useState } from 'react'

export function useRemoteData<Data>(load: () => Promise<Data>) {
  const [data, setData] = useState<Data>()
  const [error, setError] = useState('')

  useEffect(() => {
    load().then(setData, (reason: Error) => setError(reason.message))
  }, [load])

  return { data, setData, error }
}
