import type { DataStore, TableName } from './DataStore.ts'

export function createTable(store: DataStore, name: TableName, columns: string[]) {
  async function readRows(): Promise<string[][]> {
    const [header, ...rows] = await store.readTable(name)
    if (!header) return []
    if (header.slice(0, columns.length).join() !== columns.join()) {
      throw new Error(`The ${name} sheet must have the columns ${columns.join(', ')}.`)
    }
    return rows.map((row) => columns.map((_, column) => String(row[column] ?? '')))
  }

  async function appendRows(rows: string[][]) {
    const isEmpty = (await store.readTable(name)).length === 0
    await store.appendToTable(name, isEmpty ? [columns, ...rows] : rows)
  }

  return { readRows, appendRows }
}
