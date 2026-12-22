import type { DataStore } from '../../storage/DataStore.ts'
import { createTable } from '../../storage/createTable.ts'

export type Credential = { username: string; password: string; role: string; name: string }

export type CredentialRepository = ReturnType<typeof createCredentialRepository>

const COLUMNS = ['Username', 'Password', 'Role', 'Name']

function toCredential(row: string[]): Credential {
  const [username, password, role, name] = row.map((value) => value.trim())
  return { username, password, role: role.toLowerCase(), name }
}

export function createCredentialRepository(store: DataStore) {
  const table = createTable(store, 'credentials', COLUMNS)

  return {
    findAll: async () => (await table.readRows()).map(toCredential),
    addAll: (credentials: Credential[]) =>
      table.appendRows(credentials.map(({ username, password, role, name }) => [username, password, role, name])),
  }
}
