import { Router } from 'express'
import pool from '../db.js'
import { wajibLogin } from '../middleware/auth.js'

const router = Router()
router.use(wajibLogin)

// POST /api/transaksi { akunId, kategoriId, jenis, nominal, tanggal, catatan }
// catatan = ciphertext AES-GCM dari frontend (server tidak membaca isinya).
// Tanggal boleh mundur (FR-03), tidak boleh melewati hari ini.
router.post('/', async (req, res, next) => {
  try {
    const { akunId, kategoriId, jenis, tanggal, catatan } = req.body || {}
    const nominal = Math.round(Number(req.body?.nominal))
    if (!['masuk', 'keluar'].includes(jenis)) return res.status(400).json({ error: 'Jenis harus masuk/keluar.' })
    if (!Number.isFinite(nominal) || nominal <= 0) return res.status(400).json({ error: 'Nominal harus lebih dari 0.' })
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal || '')) return res.status(400).json({ error: 'Tanggal tidak valid.' })
    if (tanggal > new Date().toISOString().slice(0, 10)) return res.status(400).json({ error: 'Tanggal tidak boleh di masa depan.' })

    // Akun & kategori harus milik pengguna ini, jenis kategori harus cocok.
    const [[akun]] = await pool.execute(
      'SELECT id FROM akun WHERE id = ? AND pengguna_id = ?', [akunId, req.pengguna.id])
    const [[kategori]] = await pool.execute(
      'SELECT id, jenis FROM kategori WHERE id = ? AND pengguna_id = ?', [kategoriId, req.pengguna.id])
    if (!akun) return res.status(400).json({ error: 'Akun tidak ditemukan.' })
    if (!kategori || kategori.jenis !== jenis) return res.status(400).json({ error: 'Kategori tidak cocok dengan jenis transaksi.' })

    const [hasil] = await pool.execute(
      `INSERT INTO transaksi (pengguna_id, akun_id, kategori_id, jenis, nominal, tanggal, catatan)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.pengguna.id, akunId, kategoriId, jenis, nominal, tanggal, catatan || '']
    )
    res.status(201).json({ id: hasil.insertId })
  } catch (err) { next(err) }
})

// DELETE /api/transaksi/:id — hanya transaksi milik sendiri
router.delete('/:id', async (req, res, next) => {
  try {
    const [hasil] = await pool.execute(
      'DELETE FROM transaksi WHERE id = ? AND pengguna_id = ?', [req.params.id, req.pengguna.id])
    if (!hasil.affectedRows) return res.status(404).json({ error: 'Transaksi tidak ditemukan.' })
    res.json({ ok: true })
  } catch (err) { next(err) }
})

export default router
