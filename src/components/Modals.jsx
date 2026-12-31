import React, { useState } from 'react';
import { MISSIONS, VEHICLE_EDITIONS, I18N } from '../data/catalog.js';
import { UPGRADE_DEFS, ACHIEVEMENTS, DAILY_MISSIONS } from '../data/transit.js';

export function RoutesModal({ state, onPickRoute, onClose }) {
  const t = I18N[state.lang] || I18N.en;
  return (
    <div className="screen modal-backdrop">
      <div className="modal-card">
        <div className="modal-title">{t.routeModalTitle}</div>
        <div className="modal-sub">Pick any connected Delhi NCR route. GPS line &amp; bus stops update live!</div>
        <div className="routes-list">
          {MISSIONS.map((m, i) => (
            <button key={m.id} className="route-card" onClick={() => onPickRoute(i)}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800 }}>{m.shortFrom} &rarr; {m.shortTo}</div>
                <div style={{ fontSize: 11, opacity: 0.72 }}>{m.title} &bull; {m.sub}</div>
              </div>
              <span style={{ fontSize: 11, fontWeight: 900, padding: '4px 8px', borderRadius: 6, background: 'rgba(52,211,120,0.2)', color: '#6ee7b7' }}>Route {m.id}</span>
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

export function SettingsModal({ state, onSet, onClose }) {
  const t = I18N[state.lang] || I18N.en;
  return (
    <div className="screen modal-backdrop">
      <div className="modal-card">
        <div className="modal-title">{t.ctrlModalTitle}</div>
        <div className="setting-row"><span>Weather</span><div className="seg-group"><button className={`seg-btn ${state.timeMode === 'day' ? 'active' : ''}`} onClick={() => onSet({ timeMode: 'day' })}>Day</button><button className={`seg-btn ${state.timeMode === 'sunrise' ? 'active' : ''}`} onClick={() => onSet({ timeMode: 'sunrise' })}>Dawn</button><button className={`seg-btn ${state.timeMode === 'sunset' ? 'active' : ''}`} onClick={() => onSet({ timeMode: 'sunset' })}>Dusk</button><button className={`seg-btn ${state.timeMode === 'night' ? 'active' : ''}`} onClick={() => onSet({ timeMode: 'night' })}>Night</button><button className={`seg-btn ${state.timeMode === 'rain' ? 'active' : ''}`} onClick={() => onSet({ timeMode: 'rain' })}>Rain</button></div></div>
        <div className="setting-row"><span>Traffic</span><div className="seg-group"><button className={`seg-btn ${(state.trafficDensity || 'normal') === 'low' ? 'active' : ''}`} onClick={() => onSet({ trafficDensity: 'low' })}>Low</button><button className={`seg-btn ${(state.trafficDensity || 'normal') === 'normal' ? 'active' : ''}`} onClick={() => onSet({ trafficDensity: 'normal' })}>Normal</button><button className={`seg-btn ${(state.trafficDensity || 'normal') === 'high' ? 'active' : ''}`} onClick={() => onSet({ trafficDensity: 'high' })}>Dense</button></div></div>
        <div className="setting-row"><span>Quality</span><div className="seg-group"><button className={`seg-btn ${state.quality === 'mobile' ? 'active' : ''}`} onClick={() => onSet({ quality: 'mobile' })}>Smooth</button><button className={`seg-btn ${state.quality === 'high' ? 'active' : ''}`} onClick={() => onSet({ quality: 'high' })}>Ultra</button></div></div>
        <div className="setting-row"><span>Camera</span><div className="seg-group"><button className={`seg-btn ${state.camMode === 'chase' ? 'active' : ''}`} onClick={() => onSet({ camMode: 'chase' })}>Chase</button><button className={`seg-btn ${state.camMode === 'cockpit' ? 'active' : ''}`} onClick={() => onSet({ camMode: 'cockpit' })}>Cabin</button></div></div>
        <div style={{ fontSize: 11, color: 'rgba(214,226,240,0.72)', textAlign: 'center', lineHeight: 1.55 }}>
          <b>Keyboard:</b> W/A/S/D Drive &bull; O Bus Door &bull; Shift Nitro &bull; C Camera &bull; V Seat &bull; Q/E/H Signals &bull; Tab Garage &bull; Esc Career
        </div>
        <button className="btn btn-primary" onClick={onClose}>Done</button>
      </div>
    </div>
  );
}

// Sidebar "Drive Settings" & Career Economy Modal
export function PauseModal({ state, tel, career, onBuyUpgrade, onSet, onResume, onRestart, onGarage, onSeats, onPickRoute, onMenu }) {
  const [tab, setTab] = useState('drive');
  const ed = VEHICLE_EDITIONS.find(e => e.id === state.editionId) || VEHICLE_EDITIONS[0];
  const m = MISSIONS[tel.missionIdx] || MISSIONS[0];
  const fuelPct = Math.round((tel.fuel ?? 1) * 100);
  const upg = career?.upgrades || { engine: 0, brakes: 0, tank: 0, comfort: 0 };

  return (
    <div className="screen modal-backdrop">
      <div className="ds-modal">
        <aside className="ds-side">
          <div>
            <div className="ds-brand">
              <div className="ds-logo">NCR</div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 900, color: '#fff' }}>Delhi NCR Drive</div>
                <div style={{ fontSize: 9.5, color: 'rgba(214,226,240,0.68)' }}>Public Transit 2027</div>
              </div>
            </div>
            <div className="ds-tabs">
              {[
                ['drive', 'Drive'],
                ['career', 'Career & Upgrades'],
                ['routes', 'Routes'],
                ['controls', 'Controls']
              ].map(([id, label]) => (
                <button key={id} className={`ds-tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>{label}</button>
              ))}
            </div>
          </div>

          <div className="ds-active-box">
            <div style={{ fontSize: 9, letterSpacing: '0.14em', color: '#fbbf4c', fontWeight: 800 }}>WALLET BALANCE</div>
            <div style={{ fontSize: 'clamp(14px, 3vw, 20px)', fontWeight: 900, color: '#34d378' }}>&#8377;{career?.money ?? 1800}</div>
            <div style={{ fontSize: 10.5, color: 'rgba(214,226,240,0.72)', marginTop: 4 }}>{ed.name} &bull; {ed.pax} seats</div>
            <button className="cta-amber" style={{ marginTop: 10, padding: '10px 14px', fontSize: 13 }} onClick={onResume}>Resume &#8599;</button>
          </div>
        </aside>

        <div className="ds-main">
          <div className="ds-head">
            <div>
              <h2 style={{ fontSize: 'clamp(16px, 3.2vw, 22px)', fontWeight: 900 }}>{tab === 'career' ? 'Career & Upgrades' : 'Drive settings'}</h2>
              <div style={{ fontSize: 11, color: 'rgba(214,226,240,0.72)' }}>{m.shortFrom} &rarr; {m.shortTo} &middot; {fuelPct}% fuel &middot; {tel.onboardCount || 0}/{tel.pax || ed.pax} PAX</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn" style={{ padding: '7px 11px', fontSize: 11 }} onClick={onGarage}>&#128663; Showroom</button>
              <button className="btn" style={{ padding: '7px 11px', fontSize: 11 }} onClick={onRestart}>&#8635;</button>
              <button className="icon-btn" onClick={onResume}>&#10005;</button>
            </div>
          </div>

          {tab === 'drive' && (
            <>
              <div className="ds-stats">
                <div className="ds-stat"><span>ODOMETER</span><b>{tel.dist.toFixed(1)} km</b></div>
                <div className="ds-stat"><span>TICKET REV</span><b style={{ color: '#fbbf4c' }}>&#8377;{tel.ticketRev || 0}</b></div>
                <div className="ds-stat"><span>COMFORT</span><b style={{ color: (tel.comfort ?? 100) < 55 ? '#f87171' : '#34d378' }}>{tel.comfort ?? 100}%</b></div>
              </div>

              <div className="ds-section-label">On the road</div>
              <div className="ds-grid">
                <label className="ds-field">
                  <span>View</span>
                  <select value={state.camMode} onChange={e => onSet({ camMode: e.target.value })}>
                    <option value="chase">Chase Camera</option>
                    <option value="cockpit">Driver Cabin</option>
                  </select>
                </label>
                <label className="ds-field">
                  <span>Light &amp; weather</span>
                  <select value={state.timeMode} onChange={e => onSet({ timeMode: e.target.value })}>
                    <option value="day">Morning Daylight</option>
                    <option value="sunrise">Sunrise Dawn</option>
                    <option value="sunset">Golden Sunset</option>
                    <option value="night">Delhi Night</option>
                    <option value="rain">Monsoon Rain</option>
                  </select>
                </label>
                <label className="ds-field">
                  <span>Traffic</span>
                  <select value={state.trafficDensity || 'normal'} onChange={e => onSet({ trafficDensity: e.target.value })}>
                    <option value="low">Light</option>
                    <option value="normal">Normal (Cars, Buses, Autos)</option>
                    <option value="high">Heavy NCR Rush</option>
                  </select>
                </label>
                <label className="ds-field">
                  <span>Graphics</span>
                  <select value={state.quality} onChange={e => onSet({ quality: e.target.value })}>
                    <option value="high">Ultra (Balanced)</option>
                    <option value="mobile">Smooth (Mobile)</option>
                  </select>
                </label>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <button className="btn" onClick={onSeats}>&#128186; Cabin Seats</button>
                <button className="btn" onClick={onMenu}>Main Menu</button>
              </div>
            </>
          )}

          {tab === 'career' && (
            <>
              <div className="ds-stats">
                <div className="ds-stat"><span>PASSENGERS</span><b>{career?.totalPassengers || 0}</b></div>
                <div className="ds-stat"><span>DROPPED OFF</span><b style={{ color: '#34d378' }}>{career?.totalDropped || 0}</b></div>
                <div className="ds-stat"><span>STOPS SERVED</span><b style={{ color: '#fbbf4c' }}>{career?.completedStops || 0}</b></div>
              </div>

              <div className="ds-section-label">Vehicle Upgrades</div>
              <div className="ds-grid">
                {UPGRADE_DEFS.map(u => {
                  const lvl = upg[u.id] || 0;
                  const cost = u.baseCost * (lvl + 1);
                  const maxed = lvl >= u.maxLvl;
                  return (
                    <div key={u.id} className="upg-card">
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 800 }}>{u.name} <span style={{ color: '#fbbf4c' }}>Lv {lvl}/{u.maxLvl}</span></div>
                        <div style={{ fontSize: 10, color: 'rgba(214,226,240,0.7)' }}>{u.desc}</div>
                      </div>
                      <button className="btn btn-primary" style={{ padding: '6px 10px', fontSize: 10.5 }} disabled={maxed || (career?.money || 0) < cost} onClick={() => onBuyUpgrade(u.id, cost)}>
                        {maxed ? 'MAX' : `₹${cost}`}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="ds-section-label">Daily Missions</div>
              <div className="routes-list">
                {DAILY_MISSIONS.map(dm => {
                  const cur = Math.min(dm.goal, career?.[dm.key] || 0);
                  const done = cur >= dm.goal;
                  return (
                    <div key={dm.id} className="route-card" style={{ cursor: 'default', borderColor: done ? '#34d378' : undefined }}>
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 800 }}>{dm.title}</div>
                        <div style={{ fontSize: 10, opacity: 0.7 }}>{cur} / {dm.goal} completed</div>
                      </div>
                      <span style={{ fontSize: 10.5, fontWeight: 900, color: done ? '#34d378' : '#fbbf4c' }}>{done ? 'DONE ✓' : `+₹${dm.reward}`}</span>
                    </div>
                  );
                })}
              </div>

              <div className="ds-section-label">Achievements</div>
              <div className="ach-row">
                {ACHIEVEMENTS.map(a => {
                  const ok = a.check(career || {});
                  return (
                    <div key={a.id} className={`ach-badge ${ok ? 'unlocked' : ''}`}>
                      <b>{ok ? '🏆' : '🔒'} {a.title}</b>
                      <span>{a.desc}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'routes' && (
            <div className="routes-list">
              {MISSIONS.map((rt, i) => (
                <button key={rt.id} className="route-card" onClick={() => onPickRoute(i)}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 800 }}>{rt.shortFrom} &rarr; {rt.shortTo}</div>
                    <div style={{ fontSize: 10.5, opacity: 0.7 }}>{rt.title} &bull; {rt.sub}</div>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 900, padding: '3px 7px', borderRadius: 5, background: 'rgba(251,191,76,0.2)', color: '#fbbf4c' }}>GO</span>
                </button>
              ))}
            </div>
          )}

          {tab === 'controls' && (
            <div className="ds-controls-list">
              <div><b>W / ↑</b> Accelerate</div>
              <div><b>S / ↓</b> Brake / Reverse</div>
              <div><b>A / D or ← / →</b> Steer Left / Right</div>
              <div><b>O</b> Open / Close Bus Doors</div>
              <div><b>P / Space</b> Parking Brake</div>
              <div><b>Shift</b> Nitro Boost</div>
              <div><b>Q / E / H</b> Indicators &amp; Hazards</div>
              <div><b>C</b> Chase / Driver Cabin View</div>
              <div><b>V</b> Cycle Seat View</div>
              <div><b>Tab</b> 3D Garage &amp; Fleet Store</div>
              <div><b>Esc</b> Career &amp; Drive Settings</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function VictoryModal({ tel, onRestart, onGarage, onMenu }) {
  return (
    <div className="screen modal-backdrop">
      <div className="modal-card">
        <div className="modal-title" style={{ color: '#fbbf4c' }}>NCR Champion!</div>
        <div className="modal-sub">All 5 Delhi NCR transit routes completed!</div>
        <div className="stat-grid">
          <div className="summary-box"><div style={{ fontSize: 10, opacity: 0.7 }}>SCORE</div><div style={{ fontSize: 22, fontWeight: 900 }}>{tel.score}</div></div>
          <div className="summary-box"><div style={{ fontSize: 10, opacity: 0.7 }}>FARES</div><div style={{ fontSize: 22, fontWeight: 900, color: '#fbbf4c' }}>&#8377;{tel.fares || 0}</div></div>
          <div className="summary-box"><div style={{ fontSize: 10, opacity: 0.7 }}>DISTANCE</div><div style={{ fontSize: 22, fontWeight: 900 }}>{tel.dist.toFixed(2)} km</div></div>
          <div className="summary-box"><div style={{ fontSize: 10, opacity: 0.7 }}>COMFORT</div><div style={{ fontSize: 22, fontWeight: 900, color: '#34d378' }}>{tel.comfort ?? 100}%</div></div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-primary" onClick={onRestart}>&#9654; Play Again</button>
          <button className="btn" onClick={onGarage}>&#128663; Showroom</button>
          <button className="btn" onClick={onMenu}>&#8962; Main Menu</button>
        </div>
      </div>
    </div>
  );
}
