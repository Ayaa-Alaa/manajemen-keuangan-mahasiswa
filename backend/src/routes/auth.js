import { Router } from 'express'
import pool from '../db.js'
import { hashPin, verifyPin, makeNoteSalt } from '../utils/pin.js'
import { buatToken, wajibLogin } from '../middleware/auth.js'
import { seedUntukPengguna } from '../seed.js'

const router = Router()
const pinValid = (pin) => /^\d{4,6}$/.test(String(pin || ''))
const profilPublik = (p) => ({ id: p.id, nama: p.nama, nim: p.nim, pinSalt: p.pin_salt })

// POST /api/auth/register { nama, nim, pin }
router.post('/register', async (req, res, next) => {
  const nama = String(req.body?.nama || '').trim()
  const nim = String(req.body?.nim || '').trim()
  const pin = String(req.body?.pin || '')
  if (!nama || !nim) return res.status(400).json({ error: 'Nama dan NIM wajib diisi.' })
  if (!pinValid(pin)) return res.status(400).json({ error: 'PIN harus 4-6 angka.' })

  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [hasil] = await conn.execute(
      'INSERT INTO pengguna (nama, nim, pin_hash, pin_salt) VALUES (?, ?, ?, ?)',
      [nama, nim, hashPin(pin), makeNoteSalt()]
    )
    await seedUntukPengguna(conn, hasil.insertId)
    await conn.commit()
    const [[profil]] = await conn.execute('SELECT * FROM pengguna WHERE id = ?', [hasil.insertId])
    res.status(201).json({ token: buatToken(profil), profil: profilPublik(profil) })
  } catch (err) {
    await conn.rollback()
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'NIM sudah terdaftar, silakan login.' })
    next(err)
  } finally {
    conn.release()
  }
})

// POST /api/auth/login { nim, pin }
router.post('/login', async (req, res, next) => {
  try {
    const nim = String(req.body?.nim || '').trim()
    const pin = String(req.body?.pin || '')
    const [[profil]] = await pool.execute('SELECT * FROM pengguna WHERE nim = ?', [nim])
    if (!profil || !verifyPin(pin, profil.pin_hash)) {
      return res.status(401).json({ error: 'NIM atau PIN salah.' })
    }
    res.json({ token: buatToken(profil), profil: profilPublik(profil) })
  } catch (err) { next(err) }
})

// GET /api/auth/me — profil pemilik token
router.get('/me', wajibLogin, async (req, res, next) => {
  try {
    const [[profil]] = await pool.execute('SELECT * FROM pengguna WHERE id = ?', [req.pengguna.id])
    if (!profil) return res.status(404).json({ error: 'Pengguna tidak ditemukan.' })
    res.json({ profil: profilPublik(profil) })
  } catch (err) { next(err) }
})

export default router
