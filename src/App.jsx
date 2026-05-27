import { useState, useEffect } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const SITES = [
  { key: 'citrix', label: 'Citrix', sub: 'Partner Locator' },
  { key: 'parallels', label: 'Parallels', sub: 'RAS Partner Network' },
  { key: 'omnissa', label: 'Omnissa', sub: 'ex-VMware EUC' },
]

const COUNTRIES = ['FR', 'BE', 'CH', 'LU', 'DE', 'ES', 'IT', 'UK']

function App() {
  const [site, setSite] = useState('citrix')
  const [country, setCountry] = useState('FR')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState([])
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('')
  const [stats, setStats] = useState(null)
  const [elapsed, setElapsed] = useState(0)

  // Compteur de temps écoulé pendant le scraping
  useEffect(() => {
    if (!loading) return
    const start = Date.now()
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(id)
  }, [loading])

  const launch = async () => {
    setLoading(true)
    setError(null)
    setResults([])
    setStats(null)
    setElapsed(0)
    try {
      const res = await fetch(`${API_URL}/scrape?site=${site}&country=${country}`, {
        method: 'POST',
      })
      if (!res.ok) {
        const txt = await res.text()
        throw new Error(`Backend ${res.status} : ${txt.slice(0, 200)}`)
      }
      const data = await res.json()
      setResults(data.partners || [])
      setStats({
        count: data.count,
        site: data.site_name,
        country: data.country,
      })
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const downloadCSV = () => {
    if (!results.length) return
    const headers = ['name', 'level', 'address', 'city', 'postcode', 'country', 'phone', 'website', 'source']
    const escape = (v) => `"${String(v || '').replace(/"/g, '""')}"`
    const rows = results.map(r => headers.map(h => escape(r[h])).join(','))
    const csv = '\ufeff' + [headers.join(','), ...rows].join('\n') // BOM pour Excel
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const ts = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')
    a.download = `${site}_${country}_${ts}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const filtered = results.filter(r => {
    if (!filter) return true
    const q = filter.toLowerCase()
    return ['name', 'city', 'level', 'address'].some(k =>
      String(r[k] || '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="app">
      {/* Header éditorial asymétrique */}
      <header className="hero">
        <div className="hero-meta">
          <span className="kicker">CHANNEL TOOLS / EDITION 01</span>
          <span className="dot">●</span>
          <span className="kicker">{new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
        </div>
        <h1 className="hero-title">
          Prospect<br/>
          <span className="hero-title-accent">Scraper</span>
          <span className="hero-title-sup">∗</span>
        </h1>
        <p className="hero-sub">
          Extraction des revendeurs partenaires depuis les annuaires<br/>
          publics des éditeurs concurrents — <em>pour TSplus</em>.
        </p>
      </header>

      {/* Bloc contrôles */}
      <section className="panel">
        <div className="panel-head">
          <span className="panel-num">01</span>
          <span className="panel-label">Source &amp; Périmètre</span>
        </div>

        <div className="controls">
          <div className="control-group">
            <label className="control-label">Annuaire</label>
            <div className="site-grid">
              {SITES.map(s => (
                <button
                  key={s.key}
                  className={`site-card ${site === s.key ? 'active' : ''}`}
                  onClick={() => setSite(s.key)}
                  disabled={loading}
                >
                  <span className="site-name">{s.label}</span>
                  <span className="site-sub">{s.sub}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <label className="control-label">Pays</label>
            <div className="country-row">
              {COUNTRIES.map(c => (
                <button
                  key={c}
                  className={`country-chip ${country === c ? 'active' : ''}`}
                  onClick={() => setCountry(c)}
                  disabled={loading}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="action-row">
            <button className="btn-primary" onClick={launch} disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" />
                  <span>Extraction · {elapsed}s</span>
                </>
              ) : (
                <>Lancer l'extraction <span className="arrow">→</span></>
              )}
            </button>
            {stats && (
              <button className="btn-secondary" onClick={downloadCSV}>
                ↓ Export CSV ({results.length})
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Messages d'état */}
      {loading && (
        <div className="status info">
          <strong>Extraction en cours.</strong> Premier appel ? Le backend Render se réveille (cold start ~30s), puis le scraping prend 30 à 90s selon l'annuaire. Reste sur la page.
        </div>
      )}
      {error && (
        <div className="status error">
          <strong>Erreur.</strong> {error}
        </div>
      )}

      {/* Résultats */}
      {stats && (
        <section className="panel">
          <div className="panel-head">
            <span className="panel-num">02</span>
            <span className="panel-label">Résultats</span>
            <span className="panel-meta">
              {stats.site} · {stats.country} · <strong>{stats.count}</strong> partenaires
            </span>
          </div>

          {results.length > 0 ? (
            <>
              <div className="filter-row">
                <input
                  className="filter-input"
                  placeholder="Filtrer par nom, ville, niveau…"
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                />
                <span className="filter-count">
                  {filtered.length} / {results.length} affichés
                </span>
              </div>

              <div className="table-wrap">
                <table className="results">
                  <thead>
                    <tr>
                      <th className="col-num">#</th>
                      <th>Société</th>
                      <th>Niveau</th>
                      <th>Ville</th>
                      <th>Téléphone</th>
                      <th>Site</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r, i) => (
                      <tr key={i}>
                        <td className="col-num mono">{String(i + 1).padStart(3, '0')}</td>
                        <td className="col-name">{r.name || '—'}</td>
                        <td>{r.level ? <span className="tag">{r.level}</span> : <span className="muted">—</span>}</td>
                        <td>{r.city || <span className="muted">—</span>}</td>
                        <td className="mono">{r.phone || <span className="muted">—</span>}</td>
                        <td>
                          {r.website ? (
                            <a href={r.website} target="_blank" rel="noreferrer" className="link">
                              {new URL(r.website).hostname.replace('www.', '')} ↗
                            </a>
                          ) : <span className="muted">—</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="empty">
              Aucun partenaire extrait. Possibles raisons : les sélecteurs CSS de l'annuaire ont changé,
              ou le filtre pays n'a pas matché. Vérifie le backend Render dans les logs.
            </div>
          )}
        </section>
      )}

      <footer className="footer">
        <span>Prospect Scraper</span>
        <span className="footer-dot">·</span>
        <span>Channel Intelligence Tool</span>
        <span className="footer-dot">·</span>
        <span className="mono">v1.0</span>
      </footer>
    </div>
  )
}

export default App
