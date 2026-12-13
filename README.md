# Manajemen Keuangan Mahasiswa — Node Express + MySQL

Aplikasi Budget & Expense Log untuk mahasiswa, sekarang **full-stack**:

| Lapisan | Teknologi | Port lokal |
|---|---|---|
| Frontend | React + Vite (+ Chart.js, jsPDF, PWA) | http://localhost:5173 |
| Backend | Node.js + Express (REST API, JWT) | http://localhost:5000 |
| Database | MySQL 8 (7 tabel sesuai ERD) | 3306 |

Data **tidak lagi** disimpan di browser (IndexedDB versi lama sudah dibuang).
Semua pengguna, akun, kategori, transaksi, budget, tagihan, dan target
tabungan tersimpan di MySQL lewat API backend. Catatan transaksi tetap
dienkripsi AES-GCM di browser sebelum dikirim, jadi database hanya
menyimpan ciphertext. PIN di-hash scrypt di server, tidak disimpan mentah.

## Tampilan (revisi dashboard)

Tampilan frontend memakai gaya dashboard admin: sidebar kiri putih
(logo "Keuangan Mahasiswa" + menu Dashboard, Transaksi, Budget, Grafik,
Lainnya), topbar dengan pencarian, indikator pengingat, dan sapaan
pengguna, background abu muda, kartu putih radius 14px, stat cards
dengan lingkaran ikon berwarna, dan warna primary hijau `#00b074`.
Halaman Login/Daftar memakai split layout (panel brand hijau + form
NIM/PIN). Di HP sidebar menjadi menu yang bisa dibuka/tutup dan ada
bottom nav. Revisi ini hanya tampilan — backend, database, dan semua
fitur (login PIN, transaksi tanggal mundur, budget + alert, grafik,
pengingat harian, tagihan, simulasi, export) tetap sama.

## Struktur folder

```
manajemen-keuangan-mahasiswa/
├── frontend/          React + Vite (tampilan)
│   └── src/
│       ├── pages/     Login, Dashboard, Transactions, Budget, Analytics, More
│       ├── components/ PinPad, TransactionForm, Charts
│       └── lib/       api.js (klien API), calc.js, crypto.js, export.js, format.js
├── backend/           Node.js + Express (API)
│   └── src/
│       ├── routes/    auth.js, data.js, transaksi.js, lainnya.js
│       ├── middleware/auth.js   verifikasi token JWT
│       ├── utils/pin.js         hash PIN scrypt
│       ├── db.js      pool koneksi MySQL (mysql2)
│       ├── seed.js    akun & kategori default pengguna baru
│       └── init-db.js membuat database + tabel dari schema.sql
├── database/
│   └── schema.sql     skema 7 tabel: pengguna, akun, kategori, transaksi,
│                      budget, tagihan, target_tabungan
├── docker-compose.yml MySQL 8 via Docker (opsional)
└── package.json       script gabungan (install:all, db:init, dev)
```

## Cara menjalankan (Windows, PowerShell)

Prasyarat: Node.js 18+ dan MySQL yang sedang jalan — paling gampang
**Laragon** atau **XAMPP** (Start MySQL), atau Docker (`docker compose up -d`).

```powershell
# 1. Ekstrak ZIP, masuk ke folder proyek
cd manajemen-keuangan-mahasiswa

# 2. Install semua dependency (root + backend + frontend)
npm install
npm run install:all

# 3. Siapkan konfigurasi backend
Copy-Item backend\.env.example backend\.env
#    Buka backend\.env, sesuaikan DB_USER / DB_PASSWORD dengan MySQL kamu
#    (Laragon/XAMPP lokal biasanya root + password kosong),
#    dan ganti JWT_SECRET dengan teks acak panjang.

# 4. Buat database + 7 tabel di MySQL
npm run db:init

# 5. Jalankan backend + frontend sekaligus
npm run dev
```

Lalu buka **http://localhost:5173**, klik **Daftar**, buat profil
(nama, NIM, PIN 4–6 angka). Akun & kategori default dibuat otomatis
oleh backend. Cek backend + koneksi MySQL: http://localhost:5000/api/health

Kalau mau jalan terpisah (dua terminal PowerShell):
`npm run dev:backend` dan `npm run dev:frontend`.

## API Backend

Semua endpoint data wajib header `Authorization: Bearer <token>`
(token didapat dari register/login). Setiap query difilter `pengguna_id`
dari token, jadi pengguna tidak bisa membaca/mengubah data pengguna lain.

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/health` | Cek server + koneksi MySQL |
| POST | `/api/auth/register` | Daftar `{nama, nim, pin}` → token + profil |
| POST | `/api/auth/login` | Login `{nim, pin}` → token + profil |
| GET | `/api/auth/me` | Profil pemilik token |
| GET | `/api/data` | Semua koleksi pengguna (akun, kategori, transaksi, budget, tagihan, target) |
| GET | `/api/akun` `/api/kategori` `/api/transaksi` `/api/budget` `/api/tagihan` `/api/target-tabungan` | Koleksi satu per satu |
| GET | `/api/dashboard?bulan=YYYY-MM` | Total saldo, saldo per akun, pemasukan/pengeluaran bulan — dihitung SQL di server |
| POST | `/api/transaksi` | Tambah transaksi (tanggal boleh mundur, tidak boleh masa depan) |
| DELETE | `/api/transaksi/:id` | Hapus transaksi milik sendiri |
| PUT | `/api/budget` | Atur budget per kategori+bulan (upsert) |
| POST | `/api/tagihan` | Tambah tagihan |
| PATCH | `/api/tagihan/:id` | Ubah status tagihan (`lunas`/`belum`) |
| POST | `/api/target-tabungan` | Tambah target tabungan |

Semua query memakai placeholder `?` (prepared statement mysql2),
tidak ada SQL yang digabung dari input pengguna.

## Fitur (sesuai Tahap 3)

- Login PIN 4–6 angka (FR-01), multi-akun: Tunai, Bank, E-Wallet, Tabungan
- Transaksi pemasukan/pengeluaran, tanggal boleh mundur (FR-03)
- Dashboard saldo total + per akun, ringkasan bulan, pengingat catat harian (FR-09)
- Budget bulanan per kategori + alert lewat batas
- Grafik Pie pengeluaran per kategori & Bar tren 6 bulan (Chart.js)
- Reminder tagihan + tandai lunas, simulasi target tabungan
- Export laporan CSV & PDF

## Catatan presentasi / publish

- **Lokal (paling aman untuk presentasi):** nyalakan MySQL (Laragon/XAMPP),
  `npm run dev`, buka http://localhost:5173. Siapkan profil + data demo
  sebelum presentasi.
- **Online:** frontend hasil `npm run build` bisa di-hosting statis
  (Vercel/Netlify), tetapi backend Express + MySQL butuh hosting server
  (Render, Railway, VPS, dsb.). Isi `VITE_API_URL` di `frontend/.env`
  dengan alamat backend, dan `CORS_ORIGIN` di `backend/.env` dengan
  alamat frontend.
- File `backend/.env` berisi password database — jangan di-commit/dibagikan
  (sudah masuk `.gitignore`).
