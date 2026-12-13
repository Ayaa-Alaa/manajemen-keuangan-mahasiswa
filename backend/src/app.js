import express from 'express'
import cors from 'cors'
import pool from './db.js'
import authRoutes from './routes/auth.js'
import dataRoutes from './routes/data.js'
import transaksiRoutes from './routes/transaksi.js'
import lainnyaRoutes from './routes/lainnya.js'

const app = express()
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

// Cek server + koneksi MySQL: GET http://localhost:5000/api/health
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ ok: true, database: 'terhubung' })
  } catch {
    res.status(500).json({ ok: false, database: 'tidak terhubung — cek MySQL & backend/.env' })
  }
})

app.use('/api/auth', authRoutes)
app.use('/api/transaksi', transaksiRoutes)
app.use('/api', dataRoutes)    // /api/data, /api/akun, /api/dashboard, dst.
app.use('/api', lainnyaRoutes) // /api/budget, /api/tagihan, /api/target-tabungan

app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan.' }))
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Terjadi kesalahan di server.' })
})

export default app
