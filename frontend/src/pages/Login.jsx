import { useState } from 'react'
import { api, setToken } from '../lib/api'
import PinPad from '../components/PinPad'

// FR-01: daftar & login PIN 4-6 angka, diverifikasi backend Express + MySQL.
export default function Login({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [nama, setNama] = useState(''); const [nim, setNim] = useState('')
  const [pin, setPin] = useState(''); const [error, setError] = useState('')
  const [sibuk, setSibuk] = useState(false)

  async function kirim(e) {
    e?.preventDefault()
    if (pin.length < 4) return setError('PIN minimal 4 angka.')
    setSibuk(true); setError('')
    try {
      const { token, profil } = mode === 'daftar'
        ? await api.register(nama.trim(), nim.trim(), pin)
        : await api.login(nim.trim(), pin)
      setToken(token)
      onLogin(profil, pin)
    } catch (err) {
      setError(err.message); setPin('')
    } finally { setSibuk(false) }
  }

  const gantiMode = (m) => { setMode(m); setPin(''); setError('') }

  return (
    <div className="auth-shell">
      <aside className="auth-brand">
        <span className="brand-mark">Rp</span>
        <h1>Keuangan Mahasiswa</h1>
        <p>Budget &amp; Expense Log untuk mencatat pemasukan, pengeluaran, budget, dan target tabunganmu secara terstruktur.</p>
        <div className="auth-points"><span>Saldo otomatis dari backend dan MySQL</span><span>Budget per kategori dengan alert</span><span>Grafik Pie &amp; Bar pengeluaran</span></div>
      </aside>
    <main className="auth"><h2>{mode === 'daftar' ? 'Buat Profil' : 'Selamat Datang'}</h2>
      <p className="lead">{mode === 'daftar' ? 'Buat profil dulu ya.' : 'Masukkan NIM dan PIN kamu.'}</p>
      <form className="card form" onSubmit={kirim}>
        {mode === 'daftar' && (
          <label>Nama<input value={nama} onChange={(e) => setNama(e.target.value)} required /></label>
        )}
        <label>NIM<input value={nim} onChange={(e) => setNim(e.target.value)} required /></label>
        <label>{mode === 'daftar' ? 'Buat PIN (4-6 angka)' : 'PIN'}</label>
        <PinPad pin={pin} setPin={setPin} onSubmit={kirim} />
        {error && <p className="error">{error}</p>}
        <button className="btn-primary" type="submit" disabled={sibuk || pin.length < 4}>
          {sibuk ? 'Memproses…' : mode === 'daftar' ? 'Buat Profil & Masuk' : 'Masuk'}
        </button>
      </form>
      {mode === 'login'
        ? <p className="auth-switch">Belum punya profil? <button className="btn-link" onClick={() => gantiMode('daftar')}>Daftar</button></p>
        : <p className="auth-switch">Sudah punya profil? <button className="btn-link" onClick={() => gantiMode('login')}>Login</button></p>}
    </main>
    </div>
  )
}
