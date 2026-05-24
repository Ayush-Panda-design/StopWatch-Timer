import { useState } from 'react'
import Stopwatch from './components/Stopwatch.jsx'
import Timer from './components/Timer.jsx'

export default function App() {
  const [tab, setTab] = useState('stopwatch')
  return (
    <div className="app">
      <div className="header">
        <h1>Stopwatch & Timer</h1>
        <p>Precise time tracking, beautifully simple.</p>
      </div>
      <div className="tabs" role="tablist">
        <button
          className={`tab ${tab === 'stopwatch' ? 'active' : ''}`}
          onClick={() => setTab('stopwatch')}
        >Stopwatch</button>
        <button
          className={`tab ${tab === 'timer' ? 'active' : ''}`}
          onClick={() => setTab('timer')}
        >Timer</button>
      </div>
      {tab === 'stopwatch' ? <Stopwatch /> : <Timer />}
      <div className="footer">Built with React + Vite</div>
    </div>
  )
}
