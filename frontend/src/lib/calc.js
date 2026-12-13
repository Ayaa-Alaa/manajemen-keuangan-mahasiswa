import { monthKey } from './format'

// Logika inti (DFD 2.0 & 3.0):
// Saldo akun = saldo_awal + total pemasukan - total pengeluaran.
// Karena dihitung dari SEMUA transaksi, input tanggal mundur (FR-03)
// otomatis menghitung ulang saldo, grafik, dan budget.
export function saldoAkun(akun, transaksi) {
  let saldo = akun.saldoAwal || 0
  for (const t of transaksi) {
    if (t.akunId !== akun.id) continue
    saldo += t.jenis === 'masuk' ? t.nominal : -t.nominal
  }
  return saldo
}
export const totalSaldo = (akunList, transaksi) =>
  akunList.reduce((s, a) => s + saldoAkun(a, transaksi), 0)

export function ringkasanBulan(transaksi, bulan) {
  let masuk = 0, keluar = 0
  for (const t of transaksi) {
    if (monthKey(t.tanggal) !== bulan) continue
    if (t.jenis === 'masuk') masuk += t.nominal; else keluar += t.nominal
  }
  return { masuk, keluar, bersih: masuk - keluar }
}

// Pemakaian budget per kategori pada satu bulan (DFD 3.0 Budget & Alert)
export function pemakaianBudget(budgetList, transaksi, bulan) {
  return budgetList
    .filter((b) => b.bulan === bulan)
    .map((b) => {
      const terpakai = transaksi
        .filter((t) => t.jenis === 'keluar' && t.kategoriId === b.kategoriId && monthKey(t.tanggal) === bulan)
        .reduce((s, t) => s + t.nominal, 0)
      const persen = b.batas > 0 ? Math.round((terpakai / b.batas) * 100) : 0
      return { ...b, terpakai, persen, lewat: terpakai > b.batas, sisa: b.batas - terpakai }
    })
}

// Agregasi untuk grafik (DFD 4.0 Analitik)
export function pengeluaranPerKategori(transaksi, kategoriList, bulan) {
  const map = new Map(kategoriList.map((k) => [k.id, k.nama]))
  const hasil = {}
  for (const t of transaksi) {
    if (t.jenis !== 'keluar' || monthKey(t.tanggal) !== bulan) continue
    const nama = map.get(t.kategoriId) || 'Lainnya'
    hasil[nama] = (hasil[nama] || 0) + t.nominal
  }
  return hasil
}
export function tren6Bulan(transaksi) {
  const labels = [], masuk = [], keluar = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    labels.push(d.toLocaleDateString('id-ID', { month: 'short' }))
    const r = ringkasanBulan(transaksi, key)
    masuk.push(r.masuk); keluar.push(r.keluar)
  }
  return { labels, masuk, keluar }
}
// FR-09: apakah hari ini sudah ada catatan?
export const sudahCatatHariIni = (transaksi, today) =>
  transaksi.some((t) => t.tanggal === today)
