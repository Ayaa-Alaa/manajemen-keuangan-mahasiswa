import mysql from 'mysql2/promise'
import 'dotenv/config'

// Pool koneksi MySQL. Semua query memakai placeholder (?) —
// tidak ada string SQL yang digabung dari input pengguna (anti SQL injection).
export const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'keuangan_mahasiswa',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // tanggal kembali sebagai 'YYYY-MM-DD', tidak geser zona waktu
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
})

export default pool

