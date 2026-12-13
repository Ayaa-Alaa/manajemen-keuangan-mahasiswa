import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import mysql from 'mysql2/promise'
import 'dotenv/config'

// npm run db:init — membuat database + 7 tabel dari database/schema.sql.
// Aman dijalankan berulang (semua CREATE memakai IF NOT EXISTS).
const schemaPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'database', 'schema.sql')

const sql = await readFile(schemaPath, 'utf8')
const conn = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
})
try {
  await conn.query(sql)
  console.log(`Database "${process.env.DB_NAME || 'keuangan_mahasiswa'}" siap: 7 tabel dibuat.`)
} finally {
  await conn.end()
}

