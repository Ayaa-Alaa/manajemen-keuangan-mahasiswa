// Klien API ke backend Node Express (port 5000).
// Di mode dev, Vite mem-proxy /api ke backend (lihat vite.config.js),
// jadi frontend cukup memanggil path relatif /api/...
const BASE = import.meta.env.VITE_API_URL || '' // kosong = pakai proxy Vite /api
const KUNCI_TOKEN = 'keuangan_token'

export const getToken = () => localStorage.getItem(KUNCI_TOKEN)
export const setToken = (t) => (t ? localStorage.setItem(KUNCI_TOKEN, t) : localStorage.removeItem(KUNCI_TOKEN))

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(BASE + path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
        ...options.headers
      }
    })
  } catch {
    throw new Error('Tidak bisa menghubungi backend. Pastikan backend jalan (npm run dev di folder backend).')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Permintaan gagal (${res.status}).`)
  return data
}

const kirim = (method) => (path, body) =>
  request(path, { method, body: body ? JSON.stringify(body) : undefined })

export const api = {
  register: (nama, nim, pin) => kirim('POST')('/api/auth/register', { nama, nim, pin }),
  login: (nim, pin) => kirim('POST')('/api/auth/login', { nim, pin }),
  me: () => request('/api/auth/me'),
  data: () => request('/api/data'),
  dashboard: (bulan) => request(`/api/dashboard?bulan=${bulan}`),
  tambahTransaksi: (t) => kirim('POST')('/api/transaksi', t),
  hapusTransaksi: (id) => kirim('DELETE')(`/api/transaksi/${id}`),
  simpanBudget: (b) => kirim('PUT')('/api/budget', b),
  tambahTagihan: (t) => kirim('POST')('/api/tagihan', t),
  ubahStatusTagihan: (id, status) => kirim('PATCH')(`/api/tagihan/${id}`, { status }),
  tambahTarget: (t) => kirim('POST')('/api/target-tabungan', t)
}
