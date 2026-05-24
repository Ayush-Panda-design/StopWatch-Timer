import { useEffect, useRef, useState } from 'react'

const pad = (n) => String(n).padStart(2, '0')

export default function Timer() {
  const [h, setH] = useState(0)
  const [m, setM] = useState(5)
  const [s, setS] = useState(0)
  const [remaining, setRemaining] = useState(0)
  const [total, setTotal] = useState(0)
  const [running, setRunning] = useState(false)
  const endRef = useRef(0)
  const rafRef = useRef(0)

  useEffect(() => {
    if (!running) return
    endRef.current = performance.now() + remaining
    const tick = () => {
      const left = Math.max(0, endRef.current - performance.now())
      setRemaining(left)
      if (left <= 0) {
        setRunning(false)
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)()
          const o = ctx.createOscillator(); const g = ctx.createGain()
          o.connect(g); g.connect(ctx.destination)
          o.frequency.value = 880; g.gain.value = 0.2
          o.start(); setTimeout(() => { o.stop(); ctx.close() }, 600)
        } catch {}
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [running])

  const start = () => {
    if (remaining > 0) { setRunning(true); return }
    const ms = ((h * 3600) + (m * 60) + s) * 1000
    if (ms <= 0) return
    setTotal(ms); setRemaining(ms); setRunning(true)
  }
  const pause = () => setRunning(false)
  const reset = () => { setRunning(false); setRemaining(0); setTotal(0) }
  const setPreset = (mins) => {
    setRunning(false); setH(Math.floor(mins / 60)); setM(mins % 60); setS(0)
    setRemaining(0); setTotal(0)
  }

  const showMs = remaining > 0 || running
  const totalSec = Math.ceil(remaining / 1000)
  const dh = showMs ? Math.floor(totalSec / 3600) : h
  const dm = showMs ? Math.floor((totalSec % 3600) / 60) : m
  const ds = showMs ? totalSec % 60 : s
  const progress = total > 0 ? ((total - remaining) / total) * 100 : 0

  const num = (v, setter, max) => (e) => {
    const n = Math.max(0, Math.min(max, parseInt(e.target.value || '0', 10)))
    setter(isNaN(n) ? 0 : n)
  }

  return (
    <div className="card">
      <div className="display">{pad(dh)}:{pad(dm)}:{pad(ds)}</div>

      {total > 0 && (
        <div className="progress"><div className="progress-bar" style={{ width: `${progress}%` }} /></div>
      )}

      {!showMs && (
        <>
          <div className="inputs">
            <div className="field">
              <label>Hours</label>
              <input type="number" min="0" max="23" value={h} onChange={num(h, setH, 23)} />
            </div>
            <div className="field">
              <label>Minutes</label>
              <input type="number" min="0" max="59" value={m} onChange={num(m, setM, 59)} />
            </div>
            <div className="field">
              <label>Seconds</label>
              <input type="number" min="0" max="59" value={s} onChange={num(s, setS, 59)} />
            </div>
          </div>
          <div className="presets">
            {[1, 3, 5, 10, 15, 25].map((p) => (
              <button key={p} className="preset" onClick={() => setPreset(p)}>{p} min</button>
            ))}
          </div>
        </>
      )}

      <div className="controls">
        {!running ? (
          <button className="btn btn-primary" onClick={start} disabled={!showMs && h === 0 && m === 0 && s === 0}>
            {remaining > 0 ? 'Resume' : 'Start'}
          </button>
        ) : (
          <button className="btn btn-warning" onClick={pause}>Pause</button>
        )}
        <button className="btn btn-danger" onClick={reset} disabled={total === 0}>Reset</button>
      </div>
    </div>
  )
}
