// Format Rupiah: nominal SELALU integer (tanpa desimal), sesuai ERD Tahap 3.
export const rupiah = (n) =>
  'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID')

export const parseNominal = (v) => {
  const n = parseInt(String(v).replace(/[^0-9-]/g, ''), 10)
  return Number.isFinite(n) ? n : 0
}

// Tanggal lokal YYYY-MM-DD (bukan UTC, supaya tidak geser hari)
export const toISODate = (d = new Date()) => {
  const x = new Date(d)
  const p = (v) => String(v).padStart(2, '0')
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`
}
export const todayISO = () => toISODate(new Date())
export const monthKey = (iso) => String(iso).slice(0, 7) // YYYY-MM
export const currentMonth = () => monthKey(todayISO())

export const formatTanggal = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
