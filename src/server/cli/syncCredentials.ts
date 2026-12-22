import { randomBytes } from 'node:crypto'
import { createClassRecordService } from '../modules/class-records/classRecordService.ts'
import { createCredentialRepository, type Credential } from '../modules/credentials/credentialRepository.ts'
import { extractSurname } from '../modules/credentials/surname.ts'
import { connectDataStore } from '../storage/connectDataStore.ts'
import { errorMessage } from '../utils/errors.ts'

function createAdmin(): Credential {
  return { username: 'admin', password: randomBytes(5).toString('hex'), role: 'admin', name: 'Administrator' }
}

async function syncCredentials() {
  const store = connectDataStore()
  const credentials = createCredentialRepository(store)
  const existing = await credentials.findAll()
  const sections = await createClassRecordService(store).listSections()

  const unreadable = sections.find(({ error }) => error)
  if (unreadable) throw new Error(`${unreadable.name}: ${unreadable.error}`)

  const knownUsernames = new Set(existing.map(({ username }) => username))
  const added = existing.length === 0 ? [createAdmin()] : []
  for (const { id, name } of sections.flatMap(({ students }) => students)) {
    if (!id || knownUsernames.has(id)) continue
    knownUsernames.add(id)
    added.push({ username: id, password: extractSurname(name), role: 'student', name })
  }

  if (added.length === 0) {
    console.log('No new students. Nothing was changed.')
    return
  }
  await credentials.addAll(added)
  console.log(`Added ${added.length} logins.`)
}

syncCredentials().catch((error) => {
  console.error(`Logins were not updated. ${errorMessage(error)}`)
  process.exitCode = 1
})
