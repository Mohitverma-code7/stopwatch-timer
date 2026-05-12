import { useEffect, useMemo, useRef, useState } from 'react'
import { formatHMSms } from './timerUtils'

function Stopwatch() {
  const [running, setRunning] = useState(false)
  const [elapsedMs, setElapsedMs] = useState(0)

  const rafRef = useRef(/** @type {number | null} */ (null))
  const startPerfRef = useRef(0)
  const elapsedAtStartRef = useRef(0)

  const display = useMemo(() => formatHMSms(elapsedMs), [elapsedMs])

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const tick = () => {
    // eslint-disable-next-line react-hooks/purity
    const now = performance.now()




    const nextElapsed = elapsedAtStartRef.current + (now - startPerfRef.current)

    setElapsedMs(nextElapsed)
    rafRef.current = requestAnimationFrame(tick)
  }


  const start = () => {
    if (running) return
    setRunning(true)
    startPerfRef.current = performance.now()

    elapsedAtStartRef.current = elapsedMs
    rafRef.current = requestAnimationFrame(tick)
  }


  const pause = () => {
    if (!running) return
    setRunning(false)
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
  }

  const reset = () => {
    setRunning(false)
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    setElapsedMs(0)
    elapsedAtStartRef.current = 0
    startPerfRef.current = 0
  }

  return (
    <section className="card" aria-label="Stopwatch">
      <div className="cardHeader">
        <h2>Stopwatch</h2>
        <span className={`pill ${running ? 'pillLive' : 'pillPaused'}`}>
          {running ? 'Running' : 'Paused'}
        </span>
      </div>

      <div className="timeDisplay" role="status" aria-live="polite">
        {display}
      </div>

      <div className="controls">
        <button className="btn primary" onClick={start} disabled={running}>
          Start
        </button>
        <button className="btn" onClick={pause} disabled={!running}>
          Pause
        </button>
        <button className="btn danger" onClick={reset} disabled={elapsedMs === 0 && !running}>
          Reset
        </button>
      </div>
    </section>
  )
}

export default Stopwatch

