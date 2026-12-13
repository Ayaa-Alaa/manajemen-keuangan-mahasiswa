// Keypad PIN 4-6 angka (Wireframe Login, Tahap 3)
export default function PinPad({ pin, setPin, onSubmit }) {
  const tekan = (k) => {
    if (k === 'del') return setPin(pin.slice(0, -1))
    if (k === 'ok') return onSubmit?.()
    if (pin.length < 6) setPin(pin + k)
  }
  return (
    <div className="pinpad">
      <div className="pin-dots" aria-label={`PIN ${pin.length} angka`}>
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className={i < pin.length ? 'dot filled' : 'dot'} />
        ))}
      </div>
      <div className="pin-grid">
        {['1','2','3','4','5','6','7','8','9','del','0','ok'].map((k) => (
          <button key={k} type="button" className="pin-key" onClick={() => tekan(k)}>
            {k === 'del' ? '⌫' : k === 'ok' ? '✓' : k}
          </button>
        ))}
      </div>
    </div>
  )
}
