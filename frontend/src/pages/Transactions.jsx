import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { rupiah, formatTanggal } from '../lib/format'
import { decryptText } from '../lib/crypto'
import TransactionForm from '../components/TransactionForm'

// Daftar transaksi + form tambah + hapus.
// Catatan ditampilkan setelah didekripsi AES-GCM pakai PIN sesi ini.
export default function Transactions({ profil, pin, akunList, kategoriList, transaksi, onChanged }) {
  const [catatanMap, setCatatanMap] = useState({})
  useEffect(() => {
    let aktif = true
    ;(async () => {
      const out = {}
      for (const t of transaksi) out[t.id] = await decryptText(pin, profil.pinSalt, t.catatan)
      if (aktif) setCatatanMap(out)
    })()
    return () => { aktif = false }
  }, [transaksi, pin, profil])
  const namaKat = (id) => kategoriList.find((k) => k.id === id)?.nama || '-'
  const namaAkun = (id) => akunList.find((a) => a.id === id)?.nama || '-'
  const urut = [...transaksi].sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id)
  async function hapus(id) { await api.hapusTransaksi(id); onChanged?.() }
  return (
    <section>
      <div className="page-head"><h2>Transaksi</h2><p>Catat pemasukan dan pengeluaran, tanggal boleh mundur kalau lupa mencatat.</p></div>
      <div className="two-col">
      <TransactionForm profil={profil} pin={pin} akunList={akunList} kategoriList={kategoriList} onSaved={onChanged} />
      <div className="card"><h3>Semua Transaksi</h3>
        {!urut.length && <p className="kosong">Belum ada transaksi.</p>}
        {urut.map((t) => <div className="row" key={t.id}>
          <span>{formatTanggal(t.tanggal)} • {namaKat(t.kategoriId)} • {namaAkun(t.akunId)}{catatanMap[t.id] ? ` • ${catatanMap[t.id]}` : ''}</span>
          <span><strong className={t.jenis === 'masuk' ? 'hijau' : 'merah'}>{t.jenis === 'masuk' ? '+' : '-'}{rupiah(t.nominal)}</strong>{' '}
          <button className="btn-hapus" onClick={() => hapus(t.id)}>Hapus</button></span>
        </div>)}
      </div>
      </div>
    </section>
  )
}
