type Entry<Value> = { value: Value; expiresAt: number }

export class ExpiringMap<Key, Value> {
  readonly #entries = new Map<Key, Entry<Value>>()
  readonly #lifetimeMs: number

  constructor(lifetimeMs: number) {
    this.#lifetimeMs = lifetimeMs
  }

  get(key: Key) {
    const entry = this.#entries.get(key)
    return entry && entry.expiresAt > Date.now() ? entry.value : undefined
  }

  set(key: Key, value: Value) {
    this.#removeExpired()
    this.#entries.set(key, { value, expiresAt: Date.now() + this.#lifetimeMs })
  }

  delete(key: Key) {
    this.#entries.delete(key)
  }

  #removeExpired() {
    const now = Date.now()
    for (const [key, { expiresAt }] of this.#entries) {
      if (expiresAt <= now) this.#entries.delete(key)
    }
  }
}
