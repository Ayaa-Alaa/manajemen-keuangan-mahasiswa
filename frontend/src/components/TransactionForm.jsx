import { useState } from 'react'
import { api } from '../lib/api'
import { todayISO, parseNominal } from '../lib/format'
import { encryptText } from '../lib/crypto'

// Form Tambah Transaksi (Wireframe Must Have).
// FR-03: tanggal BOLEH mundur — untuk mencatat yang lupa dicatat kemarin.
export default function TransactionForm({ profil, pin, akunList, kategoriList, onSaved }) {
  const [jenis, setJenis] = useState('keluar')
  const [nominal, setNominal] = useState('')
  const [akunId, setAkunId] = useState(akunList[0]?.id || '')
  const [kategoriId, setKategoriId] = useState('')
  const [tanggal, setTanggal] = useState(todayISO())
  const [catatan, setCatatan] = useState('')
  const [pesan, setPesan] = useState('')

  const kategoriTampil = kategoriList.filter((k) => k.jenis === jenis)
  async function simpan(e) {
    e.preventDefault()
    const nilai = parseNominal(nominal)
    if (nilai <= 0) return setPesan('Nominal harus lebih dari 0.')
    if (!akunId || !kategoriId) return setPesan('Pilih akun dan kategori dulu.')
    // Catatan dienkripsi AES-GCM sebelum dikirim ke backend (MySQL hanya menyimpan ciphertext)
    const catatanEnc = await encryptText(pin, profil.pinSalt, catatan)
    await api.tambahTransaksi({
      akunId: Number(akunId), kategoriId: Number(kategoriId),
      jenis, nominal: nilai, tanggal, catatan: catatanEnc
    })
    setNominal(''); setCatatan(''); setPesan('Transaksi tersimpan.')
    onSaved?.()
  }
  return (
    <form className="card form" onSubmit={simpan}>
      <h3>Tambah Transaksi</h3>
      <div className="seg">
        <button type="button" className={jenis === 'keluar' ? 'aktif' : ''} onClick={() => { setJenis('keluar'); setKategoriId('') }}>Pengeluaran</button>
        <button type="button" className={jenis === 'masuk' ? 'aktif' : ''} onClick={() => { setJenis('masuk'); setKategoriId('') }}>Pemasukan</button>
      </div>
      <label>Nominal (Rp)<input inputMode="numeric" value={nominal} onChange={(e) => setNominal(e.target.value)} placeholder="50000" required /></label>
      <label>Akun<select value={akunId} onChange={(e) => setAkunId(e.target.value)}>{akunList.map((a) => <option key={a.id} value={a.id}>{a.ikon} {a.nama}</option>)}</select></label>
      <label>Kategori<select value={kategoriId} onChange={(e) => setKategoriId(e.target.value)} required><option value="">— pilih —</option>{kategoriTampil.map((k) => <option key={k.id} value={k.id}>{k.ikon} {k.nama}</option>)}</select></label>
      <label>Tanggal (boleh mundur)<input type="date" value={tanggal} max={todayISO()} onChange={(e) => setTanggal(e.target.value)} required /></label>
      <label>Catatan<input value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="cth: makan siang" /></label>
      {pesan && <p className="pesan">{pesan}</p>}
      <button className="btn-primary" type="submit">Simpan Transaksi</button>
    </form>
  )
}
