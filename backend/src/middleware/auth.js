import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'dev-secret-ganti-di-env'

export function buatToken(pengguna) {
  return jwt.sign({ id: pengguna.id, nim: pengguna.nim }, SECRET, { expiresIn: '7d' })
}

// Semua route data wajib membawa header: Authorization: Bearer <token>
export function wajibLogin(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) return res.status(401).json({ error: 'Belum login.' })
  try {
    req.pengguna = jwt.verify(token, SECRET) // { id, nim }
    next()
  } catch {
    return res.status(401).json({ error: 'Sesi berakhir, login lagi.' })
  }
}
