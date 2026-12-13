import { useState } from 'react'
import { api } from '../lib/api'
import { rupiah, parseNominal } from '../lib/format'
import { pemakaianBudget } from '../lib/calc'

// FR Budget (Should Have, DFD 3.0): budget bulanan per kategori + alert lewat batas
export default function Budget({ kategoriList, budgetList, transaksi, bulan, onChanged }) {
  const [kategoriId, setKategoriId] = useState(''); const [batas, setBatas] = useState('')
  const pakai = pemakaianBudget(budgetList, transaksi, bulan)
  const namaKat = (id) => kategoriList.find((k) => k.id === id)?.nama || '-'
  async function simpanBaru(e) {
    e.preventDefault()
    // Backend melakukan upsert: kategori+bulan yang sama diperbarui, bukan diduplikat.
    await api.simpanBudget({ kategoriId: Number(kategoriId), bulan, batas: parseNominal(batas) })
    setBatas(''); onChanged?.()
  }
  return (
    <section>
      <div className="page-head"><h2>Budget</h2><p>Atur batas bulanan per kategori dan pantau alert kalau lewat batas.</p></div>
      {pakai.filter((b) => b.lewat).map((b) => <div className="banner warning" key={b.id}>⚠️ Budget {namaKat(b.kategoriId)} LEWAT batas: {rupiah(b.terpakai)} dari {rupiah(b.batas)}</div>)}
      <div className="two-col"><div className="card"><h3>Budget Bulan Ini</h3>
        {!pakai.length && <p className="kosong">Belum ada budget. Tambahkan di bawah.</p>}
        {pakai.map((b) => <div key={b.id} className="budget-row"><div className="row"><span>{namaKat(b.kategoriId)}</span><span>{rupiah(b.terpakai)} / {rupiah(b.batas)} ({b.persen}%)</span></div><div className="bar"><div className={b.lewat ? 'fill over' : 'fill'} style={{ width: Math.min(100, b.persen) + '%' }} /></div></div>)}
      </div>
      <form className="card form" onSubmit={simpanBaru}>
        <h3>Atur Budget</h3>
        <label>Kategori<select value={kategoriId} onChange={(e) => setKategoriId(e.target.value)} required><option value="">— pilih —</option>{kategoriList.filter((k) => k.jenis === 'keluar').map((k) => <option key={k.id} value={k.id}>{k.ikon} {k.nama}</option>)}</select></label>
        <label>Batas (Rp)<input inputMode="numeric" value={batas} onChange={(e) => setBatas(e.target.value)} required /></label>
        <button className="btn-primary" type="submit">Simpan Budget</button>
      </form></div>
    </section>
  )
}
