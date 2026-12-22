import { errorMessage } from '../../utils/errors.ts'
import type { ClassSheet, DataStore, TableName } from '../DataStore.ts'
import type { SheetsClient } from './sheetsClient.ts'

export type SpreadsheetIds = Record<TableName, string> & { classes: string[] }

function toSectionName(title: string) {
  return title.replace(/\.xlsx$/, '').replace(/ Class Records$/, '')
}

export function createGoogleDataStore(client: SheetsClient, spreadsheets: SpreadsheetIds): DataStore {
  async function readClassSheet(id: string, index: number): Promise<ClassSheet> {
    let name = `Class sheet ${index + 1}`
    try {
      name = toSectionName(await client.readTitle(id))
      return { name, rows: await client.readRows(id) }
    } catch (error) {
      return { name, error: errorMessage(error) }
    }
  }

  return {
    readClassSheets: async () => {
      const sheets = await Promise.all(spreadsheets.classes.map(readClassSheet))
      return sheets.sort((a, b) => a.name.localeCompare(b.name))
    },
    readTable: (table) => client.readRows(spreadsheets[table]),
    appendToTable: (table, rows) => client.appendRows(spreadsheets[table], rows),
  }
}
