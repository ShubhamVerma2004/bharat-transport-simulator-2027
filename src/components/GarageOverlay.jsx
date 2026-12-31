import React, { useRef } from 'react';
import { VEHICLE_EDITIONS, PAINT_SWATCHES, SEAT_LAYOUTS } from '../data/catalog.js';
import { VEHICLE_PRICES } from '../data/transit.js';

export default function GarageOverlay({ state, career, thumbs, onSelectEdition, onBuyVehicle, onPaint, onView, onToggleSpin, onOpenSeats, onToggleTime, onDrive, onBack, onLoadGlb, onExportGlb }) {
  const fileRef = useRef();
  const ed = VEHICLE_EDITIONS.find(e => e.id === state.editionId) || VEHICLE_EDITIONS[0];
  const lay = SEAT_LAYOUTS[state.seatLayout] || SEAT_LAYOUTS['5'];
  const ownedList = career?.ownedVehicles || ['aurelia', 'bus_siddhi'];
  const isOwned = ownedList.includes(ed.id);
  const price = VEHICLE_PRICES[ed.id] || 0;
  const wallet = career?.money ?? 1800;

  return (
    <div className="screen garage-screen">
      <div className="garage-top">
        <div>
          <div style={{ fontSize: 10, letterSpacing: '0.18em', color: '#fbbf4c', fontWeight: 800 }}>NCR MOTORS &bull; FLEET SHOWROOM &bull; WALLET &#8377;{wallet}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 style={{ fontSize: 'clamp(20px,2.8vw,30px)', fontWeight: 900 }}>3D GARAGE &amp; DEPOT</h2>
            <span className="garage-pill">Blender GLB Ready</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
          <input ref={fileRef} type="file" accept=".glb,.gltf" hidden onChange={e => e.target.files?.[0] && onLoadGlb(e.target.files[0])} />
          <button className="btn" onClick={onExportGlb}>&#11015; Export .GLB</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>&#128230; Load GLB</button>
          <button className="btn" onClick={onOpenSeats}>&#128186; Seats</button>
          <button className="btn" onClick={onToggleTime}>{state.timeMode === 'day' ? '☀ Day' : '🌅 Sunset'}</button>
          {isOwned ? (
            <button className="btn btn-primary" onClick={onDrive}>&#9654; Drive This {ed.kind === 'bus' ? 'Bus' : 'Car'}</button>
          ) : (
            <button className="btn btn-primary" disabled={wallet < price} onClick={() => onBuyVehicle(ed, price)}>
              Buy {ed.kind === 'bus' ? 'Bus' : 'Car'} (&#8377;{price})
            </button>
          )}
          <button className="btn" onClick={onBack}>&#8592; Menu</button>
        </div>
      </div>

      <div className="garage-mid-side">
        <button className={`g-tool-btn ${state.garageSpin ? 'active' : ''}`} onClick={onToggleSpin} title="Toggle Auto-Rotate">&#8635;</button>
      </div>

      <div className="garage-bottom">
        <div className="garage-spec-bar">
          <div className="spec-card glass">
            <div className="spec-name">{ed.name} {!isOwned && <span style={{ fontSize: 12, color: '#fbbf4c' }}>&#8377;{price}</span>}</div>
            <div className="spec-sub">{ed.desc}</div>
            <div className="spec-meta">
              <span><b>{ed.kind === 'bus' ? 'COACH BUS' : 'LUXURY CAR'}</b></span>
              <span><b>{ed.engine}</b></span>
              <span><b>{ed.bhp}</b> BHP</span>
              <span><b>{ed.kind === 'bus' ? ed.pax : lay.seats}</b> Seats</span>
              <span><b>{ed.topKmh}</b> km/h</span>
            </div>
            <div className="paint-strip">
              {PAINT_SWATCHES.map(sw => (
                <button key={sw.id} className={`paint-dot ${state.paintHex === sw.hex ? 'active' : ''}`} style={{ background: sw.css }} title={sw.name} onClick={() => onPaint(sw.hex)} />
              ))}
            </div>
          </div>
          <div className="view-pills">
            {['hero', 'front', 'rear', 'side', 'interior'].map(v => (
              <button key={v} className="btn" style={{ padding: '8px 12px', fontSize: 11 }} onClick={() => onView(v)}>
                {v === 'hero' ? '3/4 Hero' : v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="cards-row">
          {VEHICLE_EDITIONS.map(v => {
            const vOwned = ownedList.includes(v.id);
            const vPrice = VEHICLE_PRICES[v.id] || 0;
            return (
              <button key={v.id} className={`ed-card ${state.editionId === v.id ? 'selected' : ''}`} onClick={() => onSelectEdition(v)}>
                {vOwned ? (v.isNew && <span className="ed-badge-new">NEW</span>) : <span className="ed-badge-new" style={{ background: '#0ea5e9', color: '#fff' }}>&#8377;{vPrice}</span>}
                <span className="ed-badge-type">{v.tag}</span>
                <div className="ed-thumb">{thumbs[v.id] && <img src={thumbs[v.id]} alt={v.name} />}</div>
                <div className="ed-info">
                  <div className="ed-name">{v.name}</div>
                  <div className="ed-route">{vOwned ? `${v.engine} • ${v.pax} seats` : `Locked • ₹${vPrice}`}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
