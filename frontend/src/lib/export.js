import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { rupiah, formatTanggal } from './format'

// Export CSV (DFD 5.0) — dibuka di Excel / Google Sheets
export function exportCSV(transaksi, akunList, kategoriList) {
  const akun = new Map(akunList.map((a) => [a.id, a.nama]))
  const kat = new Map(kategoriList.map((k) => [k.id, k.nama]))
  const rows = [['Tanggal', 'Jenis', 'Kategori', 'Akun', 'Nominal (Rp)', 'Catatan']]
  for (const t of [...transaksi].sort((a, b) => a.tanggal.localeCompare(b.tanggal))) {
    rows.push([t.tanggal, t.jenis === 'masuk' ? 'Pemasukan' : 'Pengeluaran',
      kat.get(t.kategoriId) || '', akun.get(t.akunId) || '', t.nominal, (t.catatan || '').replaceAll('"', '""')])
  }
  const csv = rows.map((r) => r.map((c) => `"${c}"`).join(';')).join('\n')
  download(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), 'transaksi-keuangan.csv')
}

// Export PDF (DFD 5.0) — laporan bulanan siap dicetak / dikumpulkan
export function exportPDF(transaksi, akunList, kategoriList, profil, bulanLabel) {
  const akun = new Map(akunList.map((a) => [a.id, a.nama]))
  const kat = new Map(kategoriList.map((k) => [k.id, k.nama]))
  const doc = new jsPDF()
  doc.setFontSize(16); doc.text('Laporan Keuangan Mahasiswa', 14, 16)
  doc.setFontSize(11)
  doc.text(`${profil.nama} — NIM ${profil.nim}`, 14, 24)
  doc.text(`Periode: ${bulanLabel}`, 14, 31)
  autoTable(doc, {
    startY: 38,
    head: [['Tanggal', 'Jenis', 'Kategori', 'Akun', 'Nominal']],
    body: [...transaksi].sort((a, b) => a.tanggal.localeCompare(b.tanggal)).map((t) => [
      formatTanggal(t.tanggal), t.jenis === 'masuk' ? 'Masuk' : 'Keluar',
      kat.get(t.kategoriId) || '-', akun.get(t.akunId) || '-', rupiah(t.nominal)])
  })
  doc.save('laporan-keuangan.pdf')
}
function download(blob, nama) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = nama; a.click()
  URL.revokeObjectURL(url)
}
