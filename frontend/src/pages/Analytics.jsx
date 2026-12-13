import { PieKategori, BarTren } from '../components/Charts'
import { pengeluaranPerKategori, tren6Bulan } from '../lib/calc'

// Analitik (Should Have, DFD 4.0): Pie per kategori + Bar tren 6 bulan.
// Target non-fungsional: grafik tampil < 2 detik (data dari MySQL via API, agregasi ringan).
export default function Analytics({ transaksi, kategoriList, bulan }) {
  const pie = pengeluaranPerKategori(transaksi, kategoriList, bulan)
  const tren = tren6Bulan(transaksi)
  return (
    <section>
      <div className="page-head"><h2>Grafik</h2><p>Visualisasi pengeluaran per kategori dan tren pemasukan-pengeluaran.</p></div>
      <div className="grid">
      <div className="card"><h3>Pengeluaran per Kategori — Bulan Ini</h3><div className="chart-box"><PieKategori data={pie} /></div></div>
      <div className="card"><h3>Tren 6 Bulan Terakhir</h3><BarTren labels={tren.labels} masuk={tren.masuk} keluar={tren.keluar} /></div>
      </div>
    </section>
  )
}
