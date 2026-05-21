import './DetailModal.css'

const typeColors = {
  'Anime': '#6c63ff',
  'Manga': '#ff6584',
  'Anime Film': '#f4a261',
  'Manga / Anime': '#43b89c',
  'Manga / Anime Film': '#43b89c',
}

export default function DetailModal({ item, onClose }) {
  if (!item) return null

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose} aria-label="Close">✕</button>

        <div className="modal-header">
          <span className="type-badge" style={{ background: typeColors[item.type] ?? '#888' }}>{item.type}</span>
          <h2>{item.title}</h2>
          <div className="modal-meta">
            <span>⭐ {item.rating}</span>
            <span>📅 {item.year}</span>
            <span>🎬 {item.studio}</span>
            <span>📺 {item.episodes}</span>
            <span>👤 Age {item.age}</span>
          </div>
          <p className="genre-tag">{item.genre}</p>
        </div>

        <div className="modal-body">
          <section>
            <h3>Plot Summary</h3>
            <p>{item.plot}</p>
          </section>

          <section>
            <h3>Where to Watch</h3>
            <div className="watch-list">
              {item.watch.map(w => (
                <span key={w} className="watch-badge">{w}</span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
