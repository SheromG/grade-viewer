import { loadEnvironment } from '../config/environment.ts'
import type { DataStore } from './DataStore.ts'
import { createGoogleDataStore } from './google/googleDataStore.ts'
import { createSheetsClient } from './google/sheetsClient.ts'

export function connectDataStore(): DataStore {
  const { key, spreadsheets } = loadEnvironment()
  return createGoogleDataStore(createSheetsClient(key), spreadsheets)
}
