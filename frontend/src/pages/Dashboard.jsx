import { rupiah, formatTanggal, todayISO } from '../lib/format'
import { saldoAkun, totalSaldo, ringkasanBulan, sudahCatatHariIni } from '../lib/calc'

// Dashboard: stat cards, saldo per akun, transaksi terakhir,
// dan banner FR-09 (pengingat harian bila hari ini belum ada catatan).
export default function Dashboard({ profil, akunList, kategoriList, transaksi, bulan }) {
  const ringkas = ringkasanBulan(transaksi, bulan)
  const terakhir = [...transaksi].sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id).slice(0, 5)
  const catatHariIni = sudahCatatHariIni(transaksi, todayISO())
  const namaKat = (id) => kategoriList?.find((k) => k.id === id)?.nama || '-'
  const namaAkun = (id) => akunList.find((a) => a.id === id)?.nama || '-'
  const stats = [
    ['green', '◉', 'Total Saldo', rupiah(totalSaldo(akunList, transaksi))],
    ['blue', '↓', 'Pemasukan Bulan Ini', rupiah(ringkas.masuk)],
    ['red', '↑', 'Pengeluaran Bulan Ini', rupiah(ringkas.keluar)],
    ['yellow', '≡', 'Arus Bersih Bulan Ini', rupiah(ringkas.bersih)],
  ]
  return (
    <section>
      <div className="page-head"><h2>Halo, {profil.nama}</h2><p>Ringkasan keuanganmu bulan ini, terhitung otomatis dari backend dan database MySQL.</p></div>
      {!catatHariIni
        ? <div className="banner warning">🔔 Hari ini belum ada catatan. Yuk catat pengeluaranmu biar tidak lupa!</div>
        : <div className="banner ok">✅ Hari ini sudah ada catatan. Pertahankan!</div>}
      <div className="grid-4">
        {stats.map(([warna, ikon, label, nilai]) => (
          <div className="card stat-card" key={label}><span className={`stat-icon ${warna}`}>{ikon}</span><span><p>{label}</p><strong>{nilai}</strong></span></div>
        ))}
      </div>
      <div className="grid">
        {akunList.map((a) => <div className="card account-card" key={a.id}><p>{a.ikon} {a.nama}</p><strong>{rupiah(saldoAkun(a, transaksi))}</strong></div>)}
      </div>
      <div className="card"><h3>Transaksi Terakhir</h3>
        {!terakhir.length && <p className="kosong">Belum ada transaksi.</p>}
        {terakhir.map((t) => <div className="row" key={t.id}><span>{formatTanggal(t.tanggal)} — {namaKat(t.kategoriId)} • {namaAkun(t.akunId)} • {t.jenis === 'masuk' ? 'Masuk' : 'Keluar'}</span><strong className={t.jenis === 'masuk' ? 'hijau' : 'merah'}>{t.jenis === 'masuk' ? '+' : '-'}{rupiah(t.nominal)}</strong></div>)}
      </div>
    </section>
  )
}
