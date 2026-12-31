import React from 'react';
import { SEAT_THEMES, SEAT_LAYOUTS, I18N } from '../data/catalog.js';

export default function SeatModal({ state, onTheme, onLayout, onSeat, onPreviewCabin, onDone }) {
  const t = I18N[state.lang] || I18N.en;
  return (
    <div className="screen modal-backdrop">
      <div className="modal-card">
        <div className="modal-title">{t.seatModalTitle}</div>
        <div className="modal-sub">Customize leather upholstery, cabin layout, and select your seat camera view.</div>

        <div>
          <div className="seat-label">1. Seat Leather Upholstery</div>
          <div className="swatch-row">
            {Object.values(SEAT_THEMES).map(th => (
              <button key={th.id} className={`swatch-btn ${state.seatTheme === th.id ? 'active' : ''}`} onClick={() => onTheme(th.id)}>
                <span className="swatch-dot" style={{ background: th.swatch }} />
                <span>{th.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="seat-label">2. Cabin Seat Layout</div>
          <div className="layout-row">
            {Object.values(SEAT_LAYOUTS).map(ly => (
              <button key={ly.id} className={`layout-btn ${state.seatLayout === ly.id ? 'active' : ''}`} onClick={() => onLayout(ly.id)}>
                <div style={{ fontSize: 'clamp(13px, 2.8vw, 18px)', fontWeight: 900, color: '#34d378' }}>{ly.seats}</div>
                <div style={{ fontSize: 10.5, fontWeight: 800 }}>{ly.label}</div>
                <div style={{ fontSize: 9, opacity: 0.7 }}>{ly.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="seat-label">3. Active Seat Camera (Press V in-game)</div>
          <div className="cabin-map">
            <div className="cabin-windshield">FRONT WINDSHIELD &bull; RHD</div>
            <div className="seat-row">
              <button className={`seat-slot ${state.seatId === 'codriver' ? 'active' : ''}`} onClick={() => onSeat('codriver')}><span>Co-Driver</span><span style={{ fontSize: 8, opacity: 0.7 }}>FRONT LEFT</span></button>
              <button className={`seat-slot ${state.seatId === 'driver' ? 'active' : ''}`} onClick={() => onSeat('driver')}><span>Driver</span><span style={{ fontSize: 8, opacity: 0.7 }}>RHD RIGHT</span></button>
            </div>
            <div className="seat-row">
              <button className={`seat-slot ${state.seatId === 'rearL' ? 'active' : ''}`} onClick={() => onSeat('rearL')}><span>Rear L</span><span style={{ fontSize: 8, opacity: 0.7 }}>VIP LOUNGE</span></button>
              {state.seatLayout !== '4' && (
                <button className={`seat-slot ${state.seatId === 'rearC' ? 'active' : ''}`} onClick={() => onSeat('rearC')}><span>Center</span><span style={{ fontSize: 8, opacity: 0.7 }}>BENCH</span></button>
              )}
              <button className={`seat-slot ${state.seatId === 'rearR' ? 'active' : ''}`} onClick={() => onSeat('rearR')}><span>Rear R</span><span style={{ fontSize: 8, opacity: 0.7 }}>VIP LOUNGE</span></button>
            </div>
          </div>
        </div>

        <div className="modal-actions row">
          <button className="btn" onClick={onPreviewCabin}>&#128065; Preview Cabin</button>
          <button className="btn btn-primary" onClick={onDone}>Apply &amp; Done</button>
        </div>
      </div>
    </div>
  );
}
