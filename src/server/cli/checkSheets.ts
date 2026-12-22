import { createClassRecordService } from '../modules/class-records/classRecordService.ts'
import { createCredentialRepository } from '../modules/credentials/credentialRepository.ts'
import { createSubmissionRepository } from '../modules/submissions/submissionRepository.ts'
import { connectDataStore } from '../storage/connectDataStore.ts'
import { errorMessage } from '../utils/errors.ts'

function reportProblem(message: string) {
  console.error(`PROBLEM  ${message}`)
  process.exitCode = 1
}

async function checkTable(name: string, unit: string, findAll: () => Promise<unknown[]>) {
  try {
    console.log(`OK       ${name}: ${(await findAll()).length} ${unit}`)
  } catch (error) {
    reportProblem(`${name}: ${errorMessage(error)}`)
  }
}

async function checkSheets() {
  const store = connectDataStore()
  await checkTable('Credentials', 'logins', createCredentialRepository(store).findAll)
  await checkTable('Submissions', 'submissions', createSubmissionRepository(store).findAll)
  for (const { name, students, error } of await createClassRecordService(store).listSections()) {
    if (error) reportProblem(`${name}: ${error}`)
    else console.log(`OK       ${name}: ${students.length} students`)
  }
}

checkSheets().catch((error) => reportProblem(errorMessage(error)))
