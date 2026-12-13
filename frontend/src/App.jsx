import { useCallback, useState } from 'react'
import { api, setToken } from './lib/api'
import { currentMonth, todayISO } from './lib/format'
import { pemakaianBudget, sudahCatatHariIni } from './lib/calc'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Budget from './pages/Budget'
import Analytics from './pages/Analytics'
import More from './pages/More'

const MENU = [
  ['dashboard', 'Dashboard', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
  ['transaksi', 'Transaksi', 'M7 4v13M4 14l3 3 3-3M17 20V7M14 10l3-3 3 3'],
  ['budget', 'Budget', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z'],
  ['grafik', 'Grafik', 'M5 20V10M12 20V4M19 20v-7'],
  ['lainnya', 'Lainnya', 'M5 12h.01M12 12h.01M19 12h.01'],
]
const JUDUL = { dashboard: 'Dashboard', transaksi: 'Transaksi', budget: 'Budget', grafik: 'Grafik', lainnya: 'Lainnya' }

function Ikon({ path }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
}

// App utama: layout dashboard sidebar + topbar. Data dimuat dari backend
// Express (MySQL) lewat GET /api/data, lalu dibagi ke tiap halaman.
export default function App() {
  const [profil, setProfil] = useState(null)
  const [pin, setPin] = useState('')
  const [tab, setTab] = useState('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const [cari, setCari] = useState('')
  const [data, setData] = useState({ akun: [], kategori: [], transaksi: [], budget: [], tagihan: [], target: [] })
  const bulan = currentMonth()

  const muat = useCallback(async () => { setData(await api.data()) }, [])
  function onLogin(p, pinSesi) { setProfil(p); setPin(pinSesi); muat() }
  const refresh = () => profil && muat()
  function keluar() { setToken(null); setProfil(null); setPin(''); setTab('dashboard'); setMenuOpen(false) }
  function pindah(k) { setTab(k); setMenuOpen(false) }

  if (!profil) return <Login onLogin={onLogin} />
  const umum = { profil, pin, akunList: data.akun, kategoriList: data.kategori, transaksi: data.transaksi, bulan, onChanged: refresh }
  const budgetLewat = pemakaianBudget(data.budget, data.transaksi, bulan).filter((b) => b.lewat).length
  const notif = budgetLewat + (sudahCatatHariIni(data.transaksi, todayISO()) ? 0 : 1)
  const inisial = (profil.nama || 'M').trim().split(/\s+/).slice(0, 2).map((s) => s[0]).join('').toUpperCase()

  return (
    <div className="app-shell">
      {menuOpen && <button className="scrim" aria-label="Tutup menu" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar${menuOpen ? ' open' : ''}`}>
        <div className="brand"><span className="brand-mark">Rp</span><span><strong>Keuangan Mahasiswa</strong><small>Budget &amp; Expense Log</small></span></div>
        <nav className="side-nav" aria-label="Menu utama">
          {MENU.map(([k, label, path]) => (
            <button key={k} className={tab === k ? 'aktif' : ''} onClick={() => pindah(k)}><Ikon path={path} />{label}</button>
          ))}
        </nav>
        <div className="side-foot"><strong>Catat tiap hari ya.</strong><br />Saldo, budget, dan grafikmu terhitung otomatis dari data MySQL.</div>
      </aside>
      <div className="main-wrap">
        <header className="topbar">
          <button className="icon-btn menu-toggle" aria-label="Buka menu" onClick={() => setMenuOpen(true)}><Ikon path="M4 7h16M4 12h16M4 17h16" /></button>
          <div><h2>{JUDUL[tab]}</h2><p className="sub">Manajemen Keuangan Mahasiswa</p></div>
          <label className="search"><Ikon path="m21 21-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" />
            <input value={cari} onChange={(e) => setCari(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') pindah('transaksi') }} placeholder="Cari transaksi…" aria-label="Cari transaksi" />
          </label>
          <button className="icon-btn" aria-label={`${notif} pengingat`} title={notif ? 'Ada pengingat harian / alert budget' : 'Tidak ada pengingat'} onClick={() => pindah(budgetLewat ? 'budget' : 'dashboard')}>
            <Ikon path="M18 9a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7ZM10 20a2 2 0 0 0 4 0" />
            {notif > 0 && <span className="badge">{notif}</span>}
          </button>
          <div className="user-chip"><span className="avatar">{inisial}</span><span className="user-text"><small>Halo,</small><strong>{profil.nama}</strong></span></div>
          <button className="btn-keluar" onClick={keluar}>Keluar</button>
        </header>
        <main>
          {tab === 'dashboard' && <Dashboard {...umum} />}
          {tab === 'transaksi' && <Transactions {...umum} />}
          {tab === 'budget' && <Budget {...umum} budgetList={data.budget} />}
          {tab === 'grafik' && <Analytics {...umum} />}
          {tab === 'lainnya' && <More {...umum} tagihanList={data.tagihan} targetList={data.target} />}
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Menu bawah">
        {MENU.map(([k, label]) => (
          <button key={k} className={tab === k ? 'aktif' : ''} onClick={() => pindah(k)}>{label}</button>
        ))}
      </nav>
    </div>
  )
}
