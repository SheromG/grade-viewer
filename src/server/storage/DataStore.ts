export type TableName = 'credentials' | 'submissions'

export type Row = readonly unknown[]

export type ClassSheet = { name: string; rows: Row[] } | { name: string; error: string }

export type DataStore = {
  readClassSheets: () => Promise<ClassSheet[]>
  readTable: (table: TableName) => Promise<Row[]>
  appendToTable: (table: TableName, rows: string[][]) => Promise<void>
}
