import { useEffect, useMemo, useRef, useState } from 'react'
import { clampNumber, formatTimerHHMMSS, formatHMSms, pad2 } from './timerUtils'

// Timer supports input in seconds (numeric) and/or HH:MM:SS.
// Internally we store targetSeconds and remainingMs.
function Timer() {
  const [running, setRunning] = useState(false)
  const [inputMode, setInputMode] = useState('hms') // 'seconds' | 'hms'

  const [targetSeconds, setTargetSeconds] = useState(300) // default 05:00
  const [remainingMs, setRemainingMs] = useState(300000)

  const [draftHMS, setDraftHMS] = useState('00:05:00')
  const [draftSeconds, setDraftSeconds] = useState('300')

  const rafRef = useRef(/** @type {number | null} */ (null))
  const startPerfRef = useRef(0)
  const remainingAtStartRef = useRef(0)

  const maxSeconds = 24 * 3600 // 24h

  const parseHms = (hms) => {
    // Accept HH:MM:SS with flexible leading zeros.
    const parts = String(hms).trim().split(':')
    if (parts.length !== 3) return null
    const [hStr, mStr, sStr] = parts
    const h = Number(hStr)
    const m = Number(mStr)
    const s = Number(sStr)
    if ([h, m, s].some((n) => Number.isNaN(n) || n < 0)) return null
    if (m > 59 || s > 59) return null
    const total = h * 3600 + m * 60 + s
    return clampNumber(total, 0, maxSeconds)
  }

  const syncDraftFromTarget = () => {
    setRemainingMs(targetSeconds * 1000)
    const seconds = targetSeconds
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    setDraftHMS(`${pad2(h)}:${pad2(m)}:${pad2(s)}`)
    setDraftSeconds(String(seconds))
  }

  // Initialize drafts based on defaults without using an effect.
  // (The initial states below already match targetSeconds.)

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const tick = () => {

    // eslint-disable-next-line react-hooks/purity
    const now = performance.now()

    const nextRemaining = remainingAtStartRef.current - (now - startPerfRef.current)
    const clamped = Math.max(0, nextRemaining)
    setRemainingMs(clamped)

    if (clamped <= 0) {
      setRunning(false)
      rafRef.current = null
      return
    }

    rafRef.current = requestAnimationFrame(tick)
  }

  const start = () => {
    if (running) return
    if (remainingMs <= 0) {
      // If time is cleared, load target.
      syncDraftFromTarget()
    }
    setRunning(true)
    remainingAtStartRef.current = remainingMs
    startPerfRef.current = performance.now()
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
    setRemainingMs(targetSeconds * 1000)
  }

  const applyInput = () => {
    if (running) return

    if (inputMode === 'seconds') {
      const n = Number(draftSeconds)
      if (Number.isNaN(n) || n < 0) return
      const nextTarget = clampNumber(Math.floor(n), 0, maxSeconds)
      setTargetSeconds(nextTarget)
      setRemainingMs(nextTarget * 1000)
      setDraftHMS(formatTimerHHMMSS(nextTarget))
      return
    }

    const parsed = parseHms(draftHMS)
    if (parsed == null) return
    setTargetSeconds(parsed)
    setRemainingMs(parsed * 1000)
    setDraftSeconds(String(parsed))
  }


  const display = useMemo(() => formatHMSms(remainingMs), [remainingMs])

  const canStart = !running && remainingMs > 0
  const canPause = running
    const canReset = !running ? remainingMs !== targetSeconds * 1000 : true


  return (
    <section className="card" aria-label="Timer">
      <div className="cardHeader">
        <h2>Timer</h2>
        <span className={`pill ${running ? 'pillLive' : 'pillPaused'}`}>
          {running ? 'Counting down' : 'Ready'}
        </span>
      </div>

      <div className="timeDisplay" role="status" aria-live="polite">
        {display}
      </div>

      <div className="timerInput">
        <div className="segmented" role="tablist" aria-label="Timer input mode">
          <button
            type="button"
            className={`segBtn ${inputMode === 'hms' ? 'active' : ''}`}
            onClick={() => setInputMode('hms')}
            disabled={running}
            role="tab"
            aria-selected={inputMode === 'hms'}
          >
            HH:MM:SS
          </button>
          <button
            type="button"
            className={`segBtn ${inputMode === 'seconds' ? 'active' : ''}`}
            onClick={() => setInputMode('seconds')}
            disabled={running}
            role="tab"
            aria-selected={inputMode === 'seconds'}
          >
            Seconds
          </button>
        </div>

        {inputMode === 'hms' ? (
          <label className="field">
            <span className="label">Set time</span>
            <input
              className="input"
              inputMode="numeric"
              value={draftHMS}
              onChange={(e) => setDraftHMS(e.target.value)}
              placeholder="00:05:00"
              disabled={running}
              onBlur={applyInput}
            />
          </label>
        ) : (
          <label className="field">
            <span className="label">Set seconds</span>
            <input
              className="input"
              inputMode="numeric"
              value={draftSeconds}
              onChange={(e) => setDraftSeconds(e.target.value)}
              placeholder="300"
              disabled={running}
              onBlur={applyInput}
            />
          </label>
        )}

        <div className="timerMeta">
          <div className="muted">
            Clear shows at <b>00:00:00.000</b>. Max 24:00:00.
          </div>
          <button type="button" className="btn small" onClick={applyInput} disabled={running}>
            Apply
          </button>
        </div>
      </div>

      <div className="controls">
        <button className="btn primary" onClick={start} disabled={!canStart}>
          Start
        </button>
        <button className="btn" onClick={pause} disabled={!canPause}>
          Pause
        </button>
        <button className="btn danger" onClick={reset} disabled={!canReset}>
          Reset
        </button>
      </div>

      <div className="hintRow">
        <span className="hint">Target: {formatTimerHHMMSS(targetSeconds)}</span>
      </div>
    </section>
  )
}

export default Timer

