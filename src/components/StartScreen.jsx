import React from 'react';
import { VEHICLE_EDITIONS, SEAT_THEMES, SEAT_LAYOUTS, SEAT_POSITIONS, MISSIONS, I18N } from '../data/catalog.js';

export default function StartScreen({ state, thumbs, isInstalled, onInstallApp, onPlay, onOpenGarage, onOpenMetro, onOpenRailway, onOpenBSB, onOpenSeats, onOpenRoutes, onOpenSettings, onToggleLang, onToggleTime, onToggleMute, onSelectEdition, onRouteStep, onPreview }) {
  const t = I18N[state.lang] || I18N.en;
  const ed = VEHICLE_EDITIONS.find(e => e.id === state.editionId) || VEHICLE_EDITIONS[0];
  const th = SEAT_THEMES[state.seatTheme] || SEAT_THEMES.tan;
  const lay = SEAT_LAYOUTS[state.seatLayout] || SEAT_LAYOUTS['5'];
  const seat = SEAT_POSITIONS[state.seatId] || SEAT_POSITIONS.driver;
  const m = MISSIONS[state.routeIdx] || MISSIONS[0];

  return (
    <div className="screen start-screen">
      <header className="top-nav">
        <div className="nav-loc">
          <span className="pin">&#128205;</span>
          <span>Delhi NCR</span>
          <span style={{ opacity: 0.3 }}>|</span>
          <span className="country">INDIA</span>
        </div>
        <nav className="top-nav-links">
          <button className="nav-link" onClick={onOpenGarage}>&#128652; Bus/Taxi</button>
          <button className="nav-link" onClick={onOpenMetro}>&#128647; Metro</button>
          <button className="nav-link" onClick={onOpenRailway}>&#128646; Railways</button>
          <button className="nav-link" onClick={onOpenBSB}>&#127963; BSB 3D</button>
          <button className="nav-link" onClick={onOpenRoutes}>&#128506; {t.navRoutes}</button>
          <button className="nav-link" onClick={onOpenSeats}>&#128186; {t.navSeats}</button>
          <button className="nav-link" onClick={onOpenSettings}>&#127918; {t.navControls}</button>
          <button className="nav-link lang-toggle" onClick={onToggleLang}>{t.langBtn}</button>
        </nav>
      </header>

      <div className="hero-area">
        <div className="hero-left">
          <svg className="crest-logo" viewBox="0 0 320 230" aria-label="Delhi NCR Drive 2027">
            <defs>
              <linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffd56b" />
                <stop offset="60%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#b91c1c" />
              </linearGradient>
              <linearGradient id="goldR" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff4d6" />
                <stop offset="100%" stopColor="#f5c063" />
              </linearGradient>
            </defs>
            <circle cx="160" cy="96" r="78" fill="url(#sunG)" stroke="#ffe8a3" strokeWidth="4" />
            <path d="M98 118 V82 H116 V118 M120 118 V58 H142 V118 M146 118 V38 H172 V118 M176 118 V66 H200 V118 M204 118 V78 H224 V118" fill="#7c2d12" opacity="0.72" />
            <path d="M36 124 H284 L296 156 L284 188 H36 L24 156 Z" fill="#101827" stroke="#f59e0b" strokeWidth="4" />
            <text x="160" y="156" textAnchor="middle" fontSize="29" fontWeight="900" fill="url(#goldR)" letterSpacing="1.2">BHARAT</text>
            <text x="160" y="179" textAnchor="middle" fontSize="14" fontWeight="900" fill="#e2e8f0" letterSpacing="2.4">TRANSPORT SIM</text>
            <rect x="116" y="186" width="88" height="28" rx="6" fill="#dc2626" stroke="#fde68a" strokeWidth="2.5" />
            <text x="160" y="206" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff" letterSpacing="2">2027</text>
          </svg>
          <button className="cta-amber" onClick={onPlay}>{t.playNow} &#8594;</button>
          <div className="mode-hub-grid">
            <button className="hub-btn" onClick={onOpenMetro}>&#128647; Metro</button>
            <button className="hub-btn" onClick={onOpenRailway}>&#128646; Railways</button>
          </div>
          {!isInstalled && (
            <button className="cta-install" onClick={onInstallApp}>
              &#128242; Install App
            </button>
          )}
          <button className="cta-emerald" onClick={onOpenSeats}>
            <span className="main">&#128186; {t.seatOptionBtn}</span>
            <span className="sub">{th.name} &bull; {lay.seats} Seats &bull; {seat.label}</span>
          </button>
          <button className="cta-ghost" onClick={onPreview}>&#9654; {t.watchPreview}</button>
        </div>

        <div className="hero-route-showcase">
          <div>
            <div className="route-title">{m.shortFrom} &rarr; {m.shortTo}</div>
            <div className="route-meta">{m.sub} &bull; {ed.kind === 'bus' ? `${ed.pax} seats` : `${lay.seats} seats`} &bull; {ed.name} &#8599;</div>
          </div>
          <div className="route-arrows">
            <button className="circle-arrow" onClick={() => onRouteStep(-1)}>&#8592;</button>
            <button className="circle-arrow" onClick={() => onRouteStep(1)}>&#8594;</button>
          </div>
        </div>
      </div>

      <section className="bottom-strip">
        <div className="strip-header">
          <div><span className="strip-title">{t.stripTitle}</span><span className="strip-sub">{t.stripSub}</span></div>
          <button className="strip-all" onClick={onOpenGarage}>{t.allBtn}</button>
        </div>
        <div className="cards-row">
          {VEHICLE_EDITIONS.map(v => (
            <button key={v.id} className={`ed-card ${state.editionId === v.id ? 'selected' : ''}`} onClick={() => onSelectEdition(v)}>
              {v.isNew && <span className="ed-badge-new">NEW</span>}
              <span className="ed-badge-type">{v.tag}</span>
              <div className="ed-thumb">{thumbs[v.id] && <img src={thumbs[v.id]} alt={v.name} />}</div>
              <div className="ed-info">
                <div className="ed-name">{v.name}</div>
                <div className="ed-route">{v.engine} &bull; {v.bhp} BHP</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <footer className="start-footer-bar">
        <div className="footer-brand">
          <div className="footer-avatar">R3F</div>
          <div>
            <div style={{ fontSize: 9.5, opacity: 0.72 }}>React + Three.js + Drei + Node API</div>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#fff' }}>Bharat Transport Simulator 2027</div>
          </div>
        </div>
        <div className="footer-stats">
          <span><b>13</b> {t.footerStat1}</span>
          <span><b>5</b> {t.footerStat2}</span>
          <span><b>3</b> {t.footerStat3}</span>
        </div>
        <div className="footer-links">
          <button className="footer-link-btn" onClick={onToggleTime}>{state.timeMode === 'day' ? '☀ Daylight' : '🌅 Sunset'}</button>
          <button className="footer-link-btn" onClick={onToggleMute}>{state.muted ? '🔇 Muted' : '🔊 Sound'}</button>
          <button className="footer-link-btn" onClick={onOpenSettings}>⚙ Settings</button>
        </div>
      </footer>
    </div>
  );
}
