// Catatan transaksi dienkripsi AES-GCM (Web Crypto API) di browser
// sebelum dikirim ke backend, jadi MySQL hanya menyimpan ciphertext.
// Verifikasi PIN login dilakukan backend (hash scrypt di tabel pengguna).

const enc = new TextEncoder()
const dec = new TextDecoder()
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)))
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

// Kunci AES-GCM diturunkan dari PIN (PBKDF2)
async function deriveKey(pin, saltB64) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: unb64(saltB64), iterations: 100000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  )
}
export async function encryptText(pin, salt, plain) {
  if (!plain) return ''
  const key = await deriveKey(pin, salt)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plain))
  return `${b64(iv)}.${b64(cipher)}`
}
export async function decryptText(pin, salt, packed) {
  if (!packed || !packed.includes('.')) return packed || ''
  try {
    const [ivB64, dataB64] = packed.split('.')
    const key = await deriveKey(pin, salt)
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(ivB64) }, key, unb64(dataB64))
    return dec.decode(plain)
  } catch { return '' }
}
