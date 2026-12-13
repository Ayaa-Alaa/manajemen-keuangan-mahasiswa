import { useState } from 'react'
import { api } from '../lib/api'
import { rupiah, formatTanggal, parseNominal, todayISO } from '../lib/format'
import { exportCSV, exportPDF } from '../lib/export'

// Halaman Lainnya (Could Have, DFD 5.0):
// - Reminder tagihan (jatuh tempo + tandai lunas)
// - Simulasi target tabungan (target, terkumpul, sisa, perkiraan bulan)
// - Export CSV & PDF
export default function More({ profil, akunList, kategoriList, transaksi, tagihanList, targetList, onChanged }) {
  const [namaTagihan, setNamaTagihan] = useState(''); const [nominalTagihan, setNominalTagihan] = useState(''); const [tglTagihan, setTglTagihan] = useState(todayISO())
  const [namaTarget, setNamaTarget] = useState(''); const [nominalTarget, setNominalTarget] = useState(''); const [nabungPerBulan, setNabungPerBulan] = useState('')

  async function tambahTagihan(e) { e.preventDefault(); await api.tambahTagihan({ nama: namaTagihan, nominal: parseNominal(nominalTagihan), tanggalJatuhTempo: tglTagihan }); setNamaTagihan(''); setNominalTagihan(''); onChanged?.() }
  async function tambahTarget(e) { e.preventDefault(); await api.tambahTarget({ nama: namaTarget, target: parseNominal(nominalTarget), nabungPerBulan: parseNominal(nabungPerBulan) }); setNamaTarget(''); setNominalTarget(''); setNabungPerBulan(''); onChanged?.() }

  return (
    <section>
      <div className="page-head"><h2>Lainnya</h2><p>Pengingat tagihan, simulasi target tabungan, dan export laporan.</p></div>
      <div className="grid">
      <div className="card"><h3>🔔 Tagihan</h3>
        {tagihanList.map((t) => <div className="row" key={t.id}><span>{t.nama} — {formatTanggal(t.tanggalJatuhTempo)} — {rupiah(t.nominal)}</span>{t.status === 'lunas' ? <span>✅ Lunas</span> : <button onClick={async () => { await api.ubahStatusTagihan(t.id, 'lunas'); onChanged?.() }}>Tandai Lunas</button>}</div>)}
        <form className="form inline" onSubmit={tambahTagihan}>
          <input placeholder="Nama tagihan (cth: Kos)" value={namaTagihan} onChange={(e) => setNamaTagihan(e.target.value)} required />
          <input placeholder="Nominal" inputMode="numeric" value={nominalTagihan} onChange={(e) => setNominalTagihan(e.target.value)} required />
          <input type="date" value={tglTagihan} onChange={(e) => setTglTagihan(e.target.value)} required />
          <button className="btn-primary" type="submit">Tambah Tagihan</button>
        </form></div>

      <div className="card"><h3>🐷 Simulasi Target Tabungan</h3>
        {targetList.map((t) => { const sisa = t.target - (t.terkumpul || 0); const bulanLagi = t.nabungPerBulan > 0 ? Math.ceil(sisa / t.nabungPerBulan) : '-'; return (
          <div key={t.id} className="budget-row"><div className="row"><span>{t.nama}</span><span>{rupiah(t.terkumpul || 0)} / {rupiah(t.target)}</span></div>
          <p className="kosong">Sisa {rupiah(sisa)} — dengan nabung {rupiah(t.nabungPerBulan)}/bulan, tercapai ± {bulanLagi} bulan lagi.</p>
          <div className="bar"><div className="fill" style={{ width: Math.min(100, ((t.terkumpul || 0) / t.target) * 100) + '%' }} /></div></div>) })}
        <form className="form inline" onSubmit={tambahTarget}>
          <input placeholder="Nama target (cth: Laptop)" value={namaTarget} onChange={(e) => setNamaTarget(e.target.value)} required />
          <input placeholder="Target (Rp)" inputMode="numeric" value={nominalTarget} onChange={(e) => setNominalTarget(e.target.value)} required />
          <input placeholder="Nabung per bulan (Rp)" inputMode="numeric" value={nabungPerBulan} onChange={(e) => setNabungPerBulan(e.target.value)} required />
          <button className="btn-primary" type="submit">Tambah Target</button>
        </form></div>

      </div>
      <div className="card"><h3>📤 Export Laporan</h3>
        <div className="grid">
          <button className="btn-primary" onClick={() => exportCSV(transaksi, akunList, kategoriList)}>Download CSV</button>
          <button className="btn-primary" onClick={() => exportPDF(transaksi, akunList, kategoriList, profil, 'Semua periode')}>Download PDF</button>
        </div></div>
    </section>
  )
}
