import Stopwatch from './Stopwatch.jsx'
import Timer from './Timer.jsx'
import './App.css'

function App() {
  return (
    <main className="page">
      <header className="top">
        <div className="brand">
          <div className="logoMark" aria-hidden="true" />
          <div>
            <h1 className="title">Stopwatch & Timer</h1>
            <p className="subtitle">Accurate time handling with smooth controls.</p>
          </div>
        </div>

        <div className="badges" aria-label="Features">
          <span className="badge">Start / Pause / Reset</span>
          <span className="badge">Responsive UI</span>
          <span className="badge">Accurate ticking</span>
        </div>
      </header>

      <section className="grid" aria-label="Stopwatch and Timer">
        <Stopwatch />
        <Timer />
      </section>

      <footer className="footer">
        <span>Tip: Use keyboard navigation (Tab + Enter/Space) to operate controls.</span>
      </footer>
    </main>
  )
}

export default App

