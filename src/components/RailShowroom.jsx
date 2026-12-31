/* =========================================================================
 * BHARAT TRANSPORT SIMULATOR 2027 — Metro & Indian Railways Showrooms
 * Official DMRC + NCR Operator Lines & 6-Category Indian Railways Fleet
 * ========================================================================= */
import React, { useState } from 'react';
import { METRO_LINES } from '../data/metroData.js';
import { RAIL_CATEGORIES, INDIAN_TRAINS, RAILWAY_ROUTES } from '../data/railData.js';

export function MetroShowroom({ selectedLineId, onSelectLine, onDriveMetro, onBack }) {
  const [operatorFilter, setOperatorFilter] = useState('ALL');
  const line = METRO_LINES.find(l => l.id === selectedLineId) || METRO_LINES[1]; // Default Yellow Line
  const filtered = METRO_LINES.filter(l => operatorFilter === 'ALL' ? true : operatorFilter === 'DMRC' ? l.operator === 'DMRC' : l.operator !== 'DMRC');

  return (
    <div className="screen rail-modal">
      <div className="rail-hdr">
        <div>
          <div className="ct-hdr">BHARAT TRANSPORT SIMULATOR 2027 &bull; METRO NETWORK</div>
          <h2>Delhi NCR Metro Showroom</h2>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`seg-btn ${operatorFilter === 'ALL' ? 'active' : ''}`} onClick={() => setOperatorFilter('ALL')}>All ({METRO_LINES.length})</button>
          <button className={`seg-btn ${operatorFilter === 'DMRC' ? 'active' : ''}`} onClick={() => setOperatorFilter('DMRC')}>DMRC (10)</button>
          <button className={`seg-btn ${operatorFilter === 'NCR' ? 'active' : ''}`} onClick={() => setOperatorFilter('NCR')}>NCR Operators (2)</button>
          <button className="btn" onClick={onBack}>&#8592; Menu</button>
        </div>
      </div>

      <div className="rail-body">
        {/* Left Corridor List */}
        <div className="rail-list">
          {filtered.map(l => (
            <button key={l.id} className={`metro-line-card ${line.id === l.id ? 'active' : ''}`} onClick={() => onSelectLine(l.id)} style={{ borderLeftColor: l.color, borderLeftWidth: 5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ color: '#fff', fontSize: 13 }}>{l.name}</strong>
                <span className="op-badge">{l.operator}</span>
              </div>
              <div style={{ fontSize: 11, color: 'rgba(214,226,240,0.78)' }}>{l.from} &rarr; {l.to}</div>
              <div style={{ fontSize: 10, color: l.color, fontWeight: 800 }}>{l.distanceKm} km &bull; {l.stations.length} stops &bull; {l.maxKmh} km/h</div>
            </button>
          ))}
        </div>

        {/* Right Selected Line Route Map & Complete Bilingual Station Sequence */}
        <div className="rail-detail glass">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <span className="op-badge" style={{ background: line.color, color: '#fff' }}>{line.operator} &bull; {line.status}</span>
              <h3 style={{ fontSize: 'clamp(15px, 3vw, 22px)', fontWeight: 900, marginTop: 4 }}>{line.name}</h3>
              <div style={{ fontSize: 12.5, color: 'rgba(226,236,248,0.85)' }}>{line.from} &rarr; {line.to} &bull; {line.distanceKm} km &bull; {line.hasPSD ? 'PSD Enabled' : 'Open Platform'}</div>
            </div>
            <button className="cta-amber" style={{ width: 'auto', padding: '12px 22px' }} onClick={() => onDriveMetro(line)}>Drive Metro &#8594;</button>
          </div>

          {/* Line Diagram */}
          <div className="metro-stations-map">
            {line.stations.map((st, idx) => (
              <div key={st.en + idx} className="st-node">
                <i className="st-dot" style={{ borderColor: line.color, background: idx === 0 || idx === line.stations.length - 1 ? line.color : '#091522' }} />
                <div className="st-text">
                  <b>{st.en}</b> <span>({st.hi})</span>
                  {st.interchange && <em className="ix-tag">⇄ {st.interchange.join(', ')}</em>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const TYPE_BADGE_STYLES = {
  Premium:   { bg: 'rgba(251,191,76,0.22)',  color: '#fde68a', border: 'rgba(251,191,76,0.55)' },
  RRTS:      { bg: 'rgba(14,165,233,0.22)',  color: '#bae6fd', border: 'rgba(56,189,248,0.6)' },
  Express:   { bg: 'rgba(239,68,68,0.2)',    color: '#fecaca', border: 'rgba(248,113,113,0.45)' },
  Intercity: { bg: 'rgba(168,85,247,0.2)',   color: '#e9d5ff', border: 'rgba(192,132,252,0.45)' },
  Passenger: { bg: 'rgba(52,211,153,0.18)',  color: '#a7f3d0', border: 'rgba(52,211,153,0.45)' },
  Local:     { bg: 'rgba(245,158,11,0.2)',   color: '#fed7aa', border: 'rgba(251,146,60,0.45)' }
};

export function RailwayShowroom({ selectedTrainId, selectedRouteId, onSelectTrain, onSelectRoute, onStartJourney, onBack }) {
  const [cat, setCat] = useState('all');
  const [search, setSearch] = useState('');
  const q = search.trim().toLowerCase();
  const trains = INDIAN_TRAINS.filter(t => {
    const matchCat = cat === 'all' ? true : t.cat === cat;
    const matchQ = !q || t.name.toLowerCase().includes(q) || t.loco.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
  const tr = INDIAN_TRAINS.find(t => t.id === selectedTrainId) || INDIAN_TRAINS[0];
  const rt = RAILWAY_ROUTES.find(r => r.id === selectedRouteId) || RAILWAY_ROUTES[0];
  const corridorTrains = rt.corridorTrains || [];

  return (
    <div className="screen rail-modal">
      <div className="rail-hdr">
        <div>
          <div className="ct-hdr">BHARAT TRANSPORT SIMULATOR 2027 &bull; INDIAN RAILWAYS</div>
          <h2>Indian Railways <span style={{ fontSize: 'clamp(10px, 1.8vw, 13px)', fontWeight: 700, opacity: 0.72 }}>({INDIAN_TRAINS.length} Trains &bull; {RAILWAY_ROUTES.length} Routes)</span></h2>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            type="search"
            placeholder="Search train (e.g. Taj, Namo, MEMU)..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              padding: '7px 12px', borderRadius: 9, border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(9,19,32,0.88)', color: '#fff', fontSize: 12, minWidth: 200, outline: 'none'
            }}
          />
          <button className="btn" onClick={onBack}>&#8592; Menu</button>
        </div>
      </div>

      {/* Categories */}
      <div className="cat-tabs">
        {RAIL_CATEGORIES.map(c => {
          const count = c.id === 'all' ? INDIAN_TRAINS.length : INDIAN_TRAINS.filter(t => t.cat === c.id).length;
          return (
            <button key={c.id} className={`seg-btn ${cat === c.id ? 'active' : ''}`} onClick={() => setCat(c.id)}>
              {c.label} <span style={{ opacity: 0.68, fontSize: 10 }}>({count})</span>
            </button>
          );
        })}
      </div>

      <div className="rail-body">
        {/* Train Collection */}
        <div className="rail-list">
          {trains.length === 0 && (
            <div style={{ fontSize: 12, opacity: 0.65, padding: 12 }}>No trains match &ldquo;{search}&rdquo;.</div>
          )}
          {trains.map(t => (
            <button key={t.id} className={`metro-line-card ${tr.id === t.id ? 'active' : ''}`} onClick={() => onSelectTrain(t.id)} style={{ borderLeftColor: '#' + t.color.toString(16).padStart(6, '0'), borderLeftWidth: 5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                <strong style={{ color: '#fff', fontSize: 13 }}>{t.name}</strong>
                <span className="op-badge">{t.loco}</span>
              </div>
              <div style={{ fontSize: 10.5, color: 'rgba(214,226,240,0.75)' }}>{t.desc}</div>
              <div style={{ fontSize: 10, color: '#fbbf4c', fontWeight: 800 }}>{t.topKmh} km/h &bull; {t.coaches} coaches &bull; {t.mass}T</div>
            </button>
          ))}
        </div>

        {/* Route Selection & Start */}
        <div className="rail-detail glass">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div>
              <span className="op-badge" style={{ background: '#c21807', color: '#fff' }}>{tr.cat.toUpperCase()}</span>
              <h3 style={{ fontSize: 'clamp(15px, 2.8vw, 21px)', fontWeight: 900, marginTop: 4 }}>{tr.name}</h3>
              <div style={{ fontSize: 11.5, opacity: 0.8 }}>{tr.loco} &bull; Max {tr.topKmh} km/h &bull; Weight {tr.mass} tonnes &bull; {tr.style === 'doubledecker' ? 'Double-Decker Rake' : tr.style === 'namo' ? 'RRTS Aerodynamic' : tr.style.toUpperCase()}</div>
            </div>
            <button className="cta-amber" style={{ width: 'auto', padding: '12px 22px' }} onClick={() => onStartJourney(tr, rt)}>Start Journey &#8594;</button>
          </div>

          <div className="ds-section-label" style={{ marginTop: 8 }}>
            Corridor Trains ({corridorTrains.length}) &mdash; Click any train to select
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {corridorTrains.map(item => {
              const st = TYPE_BADGE_STYLES[item.type] || TYPE_BADGE_STYLES.Express;
              const isSelected = item.trainId === tr.id;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => onSelectTrain(item.trainId)}
                  style={{
                    cursor: 'pointer',
                    padding: '4px 9px',
                    borderRadius: 99,
                    fontSize: 10.5,
                    fontWeight: 700,
                    background: isSelected ? st.border : st.bg,
                    color: isSelected ? '#0b1220' : st.color,
                    border: `1px solid ${isSelected ? '#fff' : st.border}`,
                    transition: 'transform 0.1s ease'
                  }}
                >
                  &#128646; {item.name} <span style={{ opacity: 0.78, fontSize: 9, fontWeight: 600 }}>({item.type})</span>
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: 9.5, opacity: 0.62, marginTop: -4 }}>
            * Candidate game train-name catalogue; verify exact train numbers &amp; stoppages on NTES / IRCTC.
          </div>

          <div className="ds-section-label" style={{ marginTop: 6 }}>
            Select Real Corridor ({rt.name} &bull; {rt.stations.length} stops)
          </div>
          <div className="routes-list" style={{ maxHeight: '24vh', overflowY: 'auto' }}>
            {RAILWAY_ROUTES.map(r => (
              <button key={r.id} className={`route-card ${rt.id === r.id ? 'active-rt' : ''}`} onClick={() => onSelectRoute(r.id)}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800 }}>{r.name}</div>
                  <div style={{ fontSize: 10, opacity: 0.72 }}>{r.stations.length} stations &bull; {r.corridorTrains?.length || r.featuredTrains?.length || 0} trains</div>
                </div>
                <span className="op-badge">{r.distanceKm} km</span>
              </button>
            ))}
          </div>
          <div className="ds-section-label" style={{ marginTop: 4 }}>Route Stations ({rt.stations.length})</div>
          <div className="cabin-manifest" style={{ maxHeight: '15vh', overflowY: 'auto' }}>
            {rt.stations.map((s, idx) => (
              <span key={s.en + idx} className="man-chip" style={{ fontSize: 9.5 }}>
                <b>{idx + 1}.</b> {s.en}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
