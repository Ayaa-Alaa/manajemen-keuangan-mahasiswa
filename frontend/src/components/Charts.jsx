import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js'
import { Pie, Bar } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)
const WARNA = ['#00b074','#f7c604','#2d9cdb','#ff5b5b','#5e6c93','#8b5cf6','#14b8a6','#f97316']

// Grafik Pie: pengeluaran per kategori (FR / Should Have)
export function PieKategori({ data }) {
  const labels = Object.keys(data)
  if (!labels.length) return <p className="kosong">Belum ada pengeluaran bulan ini.</p>
  return <Pie data={{ labels, datasets: [{ data: labels.map((l) => data[l]), backgroundColor: WARNA }] }} />
}
// Grafik Bar: tren pemasukan vs pengeluaran 6 bulan
export function BarTren({ labels, masuk, keluar }) {
  return <Bar data={{ labels, datasets: [
    { label: 'Pemasukan', data: masuk, backgroundColor: '#00b074', borderRadius: 6 },
    { label: 'Pengeluaran', data: keluar, backgroundColor: '#ff5b5b', borderRadius: 6 }
  ] }} options={{ responsive: true, scales: { y: { beginAtZero: true } } }} />
}
