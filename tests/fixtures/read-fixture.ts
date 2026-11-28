import { parse } from 'csv-parse'
import { createReadStream } from 'node:fs'
import path from 'node:path'

const readCSV = async (filePath: string) => {
  const rows: Array<Array<string>> = []
  return new Promise<Array<Array<string>>>((resolve, reject) => {
    createReadStream(filePath)
      .pipe(parse({ delimiter: ';', fromLine: 2 })) // Skip the header
      .on('data', (row: Array<string>) => rows.push(row.filter(Boolean)))
      .on('end', () => resolve(rows))
      .on('error', reject)
  })
}

export const readFixture = async (fileName: string) => {
  const filePath = path.join(import.meta.dirname, fileName)
  const rows = await readCSV(filePath)
  return rows
}
