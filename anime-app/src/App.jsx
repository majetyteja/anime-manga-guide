import { useState, useMemo } from 'react'
import { data1 } from './data1'
import { data2 } from './data2'
import DetailModal from './DetailModal'
import './App.css'

const allItems = [...data1, ...data2]

const typeColors = {
  'Anime': '#6c63ff',
  'Manga': '#ff6584',
  'Anime Film': '#f4a261',
  'Manga / Anime': '#43b89c',
  'Manga / Anime Film': '#43b89c',
}

export default function App() {
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [health, setHealth] = useState(null)
  const [checking, setChecking] = useState(false)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return allItems.filter(a => {
      const matchType = filter === 'All' || a.type.includes(filter)
      const matchSearch = !q || a.title.toLowerCase().includes(q) || a.genre.toLowerCase().includes(q)
      return matchType && matchSearch
    })
  }, [filter, search])

  async function checkHealth() {
    setChecking(true)
    try {
      const res = await fetch('/health')
      const data = await res.json()
      setHealth({ ok: res.ok, ...data })
    } catch {
      setHealth({ ok: false, status: 'unreachable' })
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-content">
          <span className="badge">🎌 100 All-Time Favourites</span>
          <h1>Anime &amp; Manga Guide</h1>
          <p className="subtitle">The ultimate starter list — 100 must-watch picks for fans under 16.</p>
          <button
            className={`health-btn ${health ? (health.ok ? 'ok' : 'fail') : ''}`}
            onClick={checkHealth}
            disabled={checking}
          >
            {checking ? '⏳ Checking…' : health ? (health.ok ? `✅ ${health.status}` : `❌ ${health.status}`) : '🩺 Check App Health'}
          </button>
        </div>
      </header>

      <main>
        <div className="controls">
          <div className="filters">
            {['All', 'Anime', 'Manga', 'Anime Film'].map(f => (
              <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
          <input
            className="search"
            type="search"
            placeholder="Search title or genre…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <p className="count">{filtered.length} titles · click any card for details</p>

        <div className="grid">
          {filtered.map((item, i) => (
            <div className="card" key={item.id} onClick={() => setSelected(item)} role="button" tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && setSelected(item)}>
              <div className="card-rank">#{i + 1}</div>
              <div className="card-body">
                <span className="type-badge" style={{ background: typeColors[item.type] ?? '#888' }}>{item.type}</span>
                <h2>{item.title}</h2>
                <p className="genre">{item.genre}</p>
                <p className="desc">{item.plot.slice(0, 90)}…</p>
                <div className="card-footer">
                  <span className="rating">⭐ {item.rating}</span>
                  <span className="more">More info →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer>
        <p>Made with ❤️ for young anime fans · All ages &lt; 16 friendly · 100 titles</p>
      </footer>

      <DetailModal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
