import 'dotenv/config'
import app from './app.js'

const PORT = Number(process.env.PORT || 5000)
app.listen(PORT, () => {
  console.log(`Backend jalan di http://localhost:${PORT}`)
  console.log(`Cek koneksi MySQL: http://localhost:${PORT}/api/health`)
})
