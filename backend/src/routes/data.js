import { Router } from 'express'
import pool from '../db.js'
import { wajibLogin } from '../middleware/auth.js'

// Route baca data milik pengguna yang login.
// Semua query difilter pengguna_id dari token — pengguna tidak bisa
// membaca data pengguna lain walau menebak id (anti IDOR).
const router = Router()
router.use(wajibLogin)

const SQL = {
  akun: `SELECT id, pengguna_id AS penggunaId, nama, jenis,
           saldo_awal AS saldoAwal, ikon FROM akun WHERE pengguna_id = ? ORDER BY id`,
  kategori: `SELECT id, pengguna_id AS penggunaId, nama, jenis, ikon
               FROM kategori WHERE pengguna_id = ? ORDER BY id`,
  transaksi: `SELECT id, pengguna_id AS penggunaId, akun_id AS akunId,
                kategori_id AS kategoriId, jenis, nominal, tanggal, catatan
                FROM transaksi WHERE pengguna_id = ? ORDER BY tanggal DESC, id DESC`,
  budget: `SELECT id, pengguna_id AS penggunaId, kategori_id AS kategoriId,
             bulan, batas FROM budget WHERE pengguna_id = ? ORDER BY id`,
  tagihan: `SELECT id, pengguna_id AS penggunaId, nama, nominal,
              tanggal_jatuh_tempo AS tanggalJatuhTempo, status
              FROM tagihan WHERE pengguna_id = ? ORDER BY tanggal_jatuh_tempo`,
  target: `SELECT id, pengguna_id AS penggunaId, nama, target, terkumpul,
             nabung_per_bulan AS nabungPerBulan
             FROM target_tabungan WHERE pengguna_id = ? ORDER BY id`
}

const KOLOM_ANGKA = ['nominal', 'saldoAwal', 'batas', 'target', 'terkumpul', 'nabungPerBulan']
async function ambil(nama, penggunaId) {
  const [rows] = await pool.execute(SQL[nama], [penggunaId])
  // BIGINT dari MySQL bisa kembali sebagai string — paksa jadi number.
  return rows.map((r) => {
    const out = { ...r }
    for (const k of KOLOM_ANGKA) if (k in out) out[k] = Number(out[k])
    return out
  })
}

for (const nama of Object.keys(SQL)) {
  const path = nama === 'target' ? '/target-tabungan' : `/${nama}`
  router.get(path, async (req, res, next) => {
    try { res.json(await ambil(nama, req.pengguna.id)) } catch (err) { next(err) }
  })
}

// GET /api/data — semua koleksi sekaligus (dipakai frontend saat login/refresh)
router.get('/data', async (req, res, next) => {
  try {
    const id = req.pengguna.id
    const [akun, kategori, transaksi, budget, tagihan, target] = await Promise.all([
      ambil('akun', id), ambil('kategori', id), ambil('transaksi', id),
      ambil('budget', id), ambil('tagihan', id), ambil('target', id)
    ])
    res.json({ akun, kategori, transaksi, budget, tagihan, target })
  } catch (err) { next(err) }
})

// GET /api/dashboard?bulan=YYYY-MM — saldo & ringkasan dihitung di server (SQL)
router.get('/dashboard', async (req, res, next) => {
  try {
    const bulan = /^\d{4}-\d{2}$/.test(req.query.bulan || '')
      ? req.query.bulan : new Date().toISOString().slice(0, 7)
    const id = req.pengguna.id
    const [perAkun] = await pool.execute(
      `SELECT a.id, a.nama, a.ikon,
              a.saldo_awal + COALESCE(SUM(CASE WHEN t.jenis='masuk' THEN t.nominal
                                               WHEN t.jenis='keluar' THEN -t.nominal END), 0) AS saldo
         FROM akun a LEFT JOIN transaksi t ON t.akun_id = a.id
        WHERE a.pengguna_id = ? GROUP BY a.id ORDER BY a.id`, [id])
    const [[ringkas]] = await pool.execute(
      `SELECT COALESCE(SUM(CASE WHEN jenis='masuk'  AND DATE_FORMAT(tanggal,'%Y-%m') = ? THEN nominal END), 0) AS masuk,
              COALESCE(SUM(CASE WHEN jenis='keluar' AND DATE_FORMAT(tanggal,'%Y-%m') = ? THEN nominal END), 0) AS keluar
         FROM transaksi WHERE pengguna_id = ?`, [bulan, bulan, id])
    const akun = perAkun.map((a) => ({ ...a, saldo: Number(a.saldo) }))
    res.json({
      bulan,
      totalSaldo: akun.reduce((s, a) => s + a.saldo, 0),
      perAkun: akun,
      pemasukanBulan: Number(ringkas.masuk),
      pengeluaranBulan: Number(ringkas.keluar)
    })
  } catch (err) { next(err) }
})

export default router
