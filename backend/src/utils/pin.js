import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

// PIN di-hash dengan scrypt + salt acak. PIN mentah tidak pernah disimpan.
export function hashPin(pin) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(String(pin), salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPin(pin, stored) {
  const [salt, hash] = String(stored || '').split(':')
  if (!salt || !hash) return false
  const candidate = scryptSync(String(pin), salt, 64)
  const expected = Buffer.from(hash, 'hex')
  return candidate.length === expected.length && timingSafeEqual(candidate, expected)
}

// Salt terpisah untuk enkripsi catatan (AES-GCM) di frontend.
export const makeNoteSalt = () => randomBytes(16).toString('base64')
