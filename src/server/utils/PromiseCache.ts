import { ExpiringMap } from './ExpiringMap.ts'

export class PromiseCache {
  readonly #pending: ExpiringMap<string, Promise<unknown>>

  constructor(lifetimeMs: number) {
    this.#pending = new ExpiringMap(lifetimeMs)
  }

  getOrLoad<Value>(key: string, load: () => Promise<Value>): Promise<Value> {
    const cached = this.#pending.get(key) as Promise<Value> | undefined
    if (cached) return cached

    const loading = load()
    this.#pending.set(key, loading)
    loading.catch(() => this.#pending.delete(key))
    return loading
  }

  invalidate(key: string) {
    this.#pending.delete(key)
  }
}
