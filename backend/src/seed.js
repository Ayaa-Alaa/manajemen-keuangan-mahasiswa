// Data awal saat pengguna baru daftar: 4 akun default + kategori dasar.
// Bukan data transaksi contoh — transaksi diisi sendiri oleh pengguna.
export const AKUN_DEFAULT = [
  ['Tunai', 'tunai', 0, '💵'],
  ['Bank', 'bank', 0, '🏦'],
  ['E-Wallet', 'ewallet', 0, '📱'],
  ['Tabungan', 'tabungan', 0, '🐷']
]

export const KATEGORI_DEFAULT = [
  ['Makanan', 'keluar', '🍜'],
  ['Kos & Tempat Tinggal', 'keluar', '🏠'],
  ['Transportasi', 'keluar', '🚌'],
  ['Edukasi', 'keluar', '📚'],
  ['Hiburan', 'keluar', '🎮'],
  ['Kesehatan', 'keluar', '💊'],
  ['Belanja', 'keluar', '🛍️'],
  ['Lainnya', 'keluar', '📦'],
  ['Uang Saku / Kiriman', 'masuk', '👨‍👩‍👧'],
  ['Beasiswa', 'masuk', '🎓'],
  ['Pekerjaan / Freelance', 'masuk', '💼'],
  ['Lainnya', 'masuk', '📦']
]

export async function seedUntukPengguna(conn, penggunaId) {
  for (const [nama, jenis, saldoAwal, ikon] of AKUN_DEFAULT) {
    await conn.execute(
      'INSERT INTO akun (pengguna_id, nama, jenis, saldo_awal, ikon) VALUES (?, ?, ?, ?, ?)',
      [penggunaId, nama, jenis, saldoAwal, ikon]
    )
  }
  for (const [nama, jenis, ikon] of KATEGORI_DEFAULT) {
    await conn.execute(
      'INSERT INTO kategori (pengguna_id, nama, jenis, ikon) VALUES (?, ?, ?, ?)',
      [penggunaId, nama, jenis, ikon]
    )
  }
}
