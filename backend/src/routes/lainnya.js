import { Router } from 'express'
import pool from '../db.js'
import { wajibLogin } from '../middleware/auth.js'

// Budget, tagihan, dan target tabungan.
const router = Router()
router.use(wajibLogin)
const nominalPositif = (v) => {
  const n = Math.round(Number(v))
  return Number.isFinite(n) && n > 0 ? n : null
}

// PUT /api/budget { kategoriId, bulan, batas } — buat baru atau perbarui (upsert)
router.put('/budget', async (req, res, next) => {
  try {
    const { kategoriId, bulan } = req.body || {}
    const batas = nominalPositif(req.body?.batas)
    if (!/^\d{4}-\d{2}$/.test(bulan || '') || !batas) {
      return res.status(400).json({ error: 'Bulan (YYYY-MM) dan batas wajib valid.' })
    }
    const [[kategori]] = await pool.execute(
      "SELECT id FROM kategori WHERE id = ? AND pengguna_id = ? AND jenis = 'keluar'",
      [kategoriId, req.pengguna.id])
    if (!kategori) return res.status(400).json({ error: 'Kategori pengeluaran tidak ditemukan.' })
    await pool.execute(
      `INSERT INTO budget (pengguna_id, kategori_id, bulan, batas) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE batas = VALUES(batas)`,
      [req.pengguna.id, kategoriId, bulan, batas])
    res.json({ ok: true })
  } catch (err) { next(err) }
})

// POST /api/tagihan { nama, nominal, tanggalJatuhTempo }
router.post('/tagihan', async (req, res, next) => {
  try {
    const nama = String(req.body?.nama || '').trim()
    const nominal = nominalPositif(req.body?.nominal)
    const tanggal = req.body?.tanggalJatuhTempo
    if (!nama || !nominal || !/^\d{4}-\d{2}-\d{2}$/.test(tanggal || '')) {
      return res.status(400).json({ error: 'Nama, nominal, dan tanggal jatuh tempo wajib valid.' })
    }
    const [hasil] = await pool.execute(
      `INSERT INTO tagihan (pengguna_id, nama, nominal, tanggal_jatuh_tempo, status)
       VALUES (?, ?, ?, ?, 'belum')`, [req.pengguna.id, nama, nominal, tanggal])
    res.status(201).json({ id: hasil.insertId })
  } catch (err) { next(err) }
})

// PATCH /api/tagihan/:id { status: 'lunas' | 'belum' }
router.patch('/tagihan/:id', async (req, res, next) => {
  try {
    if (!['lunas', 'belum'].includes(req.body?.status)) {
      return res.status(400).json({ error: 'Status harus lunas/belum.' })
    }
    const [hasil] = await pool.execute(
      'UPDATE tagihan SET status = ? WHERE id = ? AND pengguna_id = ?',
      [req.body.status, req.params.id, req.pengguna.id])
    if (!hasil.affectedRows) return res.status(404).json({ error: 'Tagihan tidak ditemukan.' })
    res.json({ ok: true })
  } catch (err) { next(err) }
})

// POST /api/target-tabungan { nama, target, nabungPerBulan }
router.post('/target-tabungan', async (req, res, next) => {
  try {
    const nama = String(req.body?.nama || '').trim()
    const target = nominalPositif(req.body?.target)
    const nabung = Math.max(0, Math.round(Number(req.body?.nabungPerBulan) || 0))
    if (!nama || !target) return res.status(400).json({ error: 'Nama dan target wajib valid.' })
    const [hasil] = await pool.execute(
      `INSERT INTO target_tabungan (pengguna_id, nama, target, terkumpul, nabung_per_bulan)
       VALUES (?, ?, ?, 0, ?)`, [req.pengguna.id, nama, target, nabung])
    res.status(201).json({ id: hasil.insertId })
  } catch (err) { next(err) }
})

export default router
