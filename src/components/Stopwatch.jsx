import { useEffect, useRef, useState } from 'react'

function format(ms) {
  const totalCs = Math.floor(ms / 10)
  const cs = totalCs % 100
  const totalSec = Math.floor(totalCs / 100)
  const s = totalSec % 60
  const m = Math.floor(totalSec / 60) % 60
  const h = Math.floor(totalSec / 3600)
  const pad = (n, w = 2) => String(n).padStart(w, '0')
  return { main: `${pad(h)}:${pad(m)}:${pad(s)}`, ms: pad(cs) }
}

export default function Stopwatch() {
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const [laps, setLaps] = useState([])
  const startRef = useRef(0)
  const rafRef = useRef(0)

  useEffect(() => {
    if (!running) return
    startRef.current = performance.now() - elapsed
    const tick = () => {
      setElapsed(performance.now() - startRef.current)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [running])

  const t = format(elapsed)

  const reset = () => { setRunning(false); setElapsed(0); setLaps([]) }
  const lap = () => setLaps((l) => [{ id: Date.now(), time: elapsed }, ...l])

  return (
    <div className="card">
      <div className="display">
        {t.main}<span className="ms">.{t.ms}</span>
      </div>
      <div className="controls">
        {!running ? (
          <button className="btn btn-primary" onClick={() => setRunning(true)}>
            {elapsed > 0 ? 'Resume' : 'Start'}
          </button>
        ) : (
          <button className="btn btn-warning" onClick={() => setRunning(false)}>Pause</button>
        )}
        <button className="btn btn-ghost" onClick={lap} disabled={!running}>Lap</button>
        <button className="btn btn-danger" onClick={reset} disabled={elapsed === 0}>Reset</button>
      </div>

      {laps.length > 0 && (
        <div className="laps">
          <h3>Laps</h3>
          {laps.map((l, i) => {
            const f = format(l.time)
            return (
              <div className="lap-row" key={l.id}>
                <span>Lap {laps.length - i}</span>
                <span>{f.main}.{f.ms}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
