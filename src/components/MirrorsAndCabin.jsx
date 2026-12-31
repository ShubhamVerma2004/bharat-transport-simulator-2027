/* =========================================================================
 * Live 60FPS Perspective Side & Rear-View Mirrors (Left/Right road + traffic!)
 * + Inside Passenger Cabin View showing every onboard passenger seated live!
 * ========================================================================= */
import React, { useEffect, useRef } from 'react';
import { clamp } from '../data/catalog.js';

function drawMirrorCanvas(canvas, tel, side) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const horizonY = H * 0.42;

  // Sky & warm horizon haze
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, '#5a94c8');
  sky.addColorStop(1, '#c9dfef');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizonY);

  // Distant ground / grass shoulders
  ctx.fillStyle = '#3f5a2d';
  ctx.fillRect(0, horizonY, W, H - horizonY);

  // Perspective asphalt road trapezoid behind us
  const vanishX = side === 'left' ? W * 0.72 : side === 'right' ? W * 0.28 : W * 0.5;
  ctx.fillStyle = '#2d323a';
  ctx.beginPath();
  ctx.moveTo(vanishX - 10, horizonY);
  ctx.lineTo(vanishX + 10, horizonY);
  ctx.lineTo(W + (side === 'left' ? 40 : 12), H);
  ctx.lineTo(side === 'right' ? -40 : -12, H);
  ctx.closePath();
  ctx.fill();

  // Roadside footpath / concrete curb edge
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(vanishX - 10, horizonY);
  ctx.lineTo(side === 'right' ? -40 : -12, H);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(vanishX + 10, horizonY);
  ctx.lineTo(W + (side === 'left' ? 40 : 12), H);
  ctx.stroke();

  // Animated dashed center lane lines scrolling with player speed
  const scroll = ((tel.dist || 0) * 1000) % 14;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    const t0 = clamp(((i * 14 + scroll) % 84) / 84, 0.04, 0.96);
    const t1 = clamp(t0 + 0.08, 0.05, 0.99);
    const p0 = t0 * t0, p1 = t1 * t1;
    const x0 = vanishX + (W * 0.5 - vanishX) * p0;
    const y0 = horizonY + (H - horizonY) * p0;
    const x1 = vanishX + (W * 0.5 - vanishX) * p1;
    const y1 = horizonY + (H - horizonY) * p1;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }

  // Roadside poles / trees scrolling in the left/right shoulder
  ctx.fillStyle = '#1e3a1e';
  for (let i = 0; i < 4; i++) {
    const t = clamp(((i * 21 + scroll * 1.4) % 84) / 84, 0.08, 0.95);
    const p = t * t;
    const ty = horizonY + (H - horizonY) * p;
    const rad = 3 + p * 11;
    const tx = side === 'left' ? (vanishX - 18) * (1 - p) : side === 'right' ? vanishX + 18 + (W - vanishX) * p : (i % 2 === 0 ? 12 : W - 12);
    ctx.beginPath(); ctx.arc(tx, ty - rad * 0.8, rad, 0, Math.PI * 2); ctx.fill();
  }

  // Project REAL live traffic vehicles behind / beside player into mirror perspective!
  const px = tel.x || 0, pz = tel.z || 0, yaw = tel.yaw || 0;
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  const rx = Math.cos(yaw), rz = -Math.sin(yaw);

  const blips = (tel.trafficBlips || []).map(b => {
    const dx = b.x - px, dz = b.z - pz;
    const behind = -(dx * fx + dz * fz); // positive = behind player
    const lat = dx * rx + dz * rz;       // negative = left, positive = right
    return { ...b, behind, lat };
  }).filter(b => {
    if (b.behind < -6 || b.behind > 85) return false;
    if (side === 'left') return b.lat < 0.8 && b.lat > -18;
    if (side === 'right') return b.lat > -0.8 && b.lat < 18;
    return Math.abs(b.lat) < 12;
  }).sort((a, b) => b.behind - a.behind);

  blips.forEach(b => {
    const d = Math.max(4, b.behind + 6);
    const scale = clamp(1 - d / 92, 0.14, 0.98);
    const y = horizonY + (H - horizonY) * (scale * 0.92);
    const latShift = side === 'left' ? (b.lat + 4) * 3.8 : side === 'right' ? (b.lat - 4) * 3.8 : b.lat * 5.6;
    const x = W * 0.5 + latShift * scale;
    const vw = (b.isBus ? 28 : 18) * scale;
    const vh = (b.isBus ? 26 : 12) * scale;

    ctx.fillStyle = b.isBus ? '#0284c7' : b.isTruck ? '#ea580c' : b.isAuto ? '#16a34a' : '#e2e8f0';
    ctx.fillRect(x - vw / 2, y - vh, vw, vh);
    // Windshield & headlights facing toward mirror
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - vw * 0.4, y - vh * 0.82, vw * 0.8, vh * 0.36);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x - vw * 0.4, y - vh * 0.25, vw * 0.22, vh * 0.16);
    ctx.fillRect(x + vw * 0.18, y - vh * 0.25, vw * 0.22, vh * 0.16);
  });

  // Own vehicle flank hint in side wing mirrors
  if (side === 'left' || side === 'right') {
    ctx.fillStyle = '#0f172a';
    if (side === 'left') ctx.fillRect(W - 10, horizonY - 4, 12, H - horizonY + 4);
    else ctx.fillRect(-2, horizonY - 4, 12, H - horizonY + 4);
  }

  // Subtle mirror glass reflection gloss
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.45, 0); ctx.lineTo(0, H * 0.55); ctx.closePath(); ctx.fill();
}

export function SideMirrors({ indL, indR }) {
  // Transparent metallic mirror frames aligned 1:1 with the real 3D WebGL scissor viewports in Scene3D.jsx!
  return (
    <div className="mirrors-layer">
      {/* LEFT SIDE WING MIRROR (left: 18, top: 224, 148x108) */}
      <div className={`real-mirror-frame left-m ${indL ? 'blink-ind' : ''}`}>
        <div className="rmf-glass" />
        <div className="rmf-tag">
          <span>◄ LEFT</span>
          <i className={`m-ind ${indL ? 'on' : ''}`} />
        </div>
      </div>

      {/* CENTER REAR-VIEW MIRROR (center, top: 70, 220x68) */}
      <div className="real-mirror-frame center-m">
        <div className="rmf-glass" />
        <div className="rmf-tag center-tag">REAR VIEW • LIVE 3D</div>
      </div>

      {/* RIGHT SIDE WING MIRROR (right: 18, top: 178, 148x108) */}
      <div className={`real-mirror-frame right-m ${indR ? 'blink-ind' : ''}`}>
        <div className="rmf-glass" />
        <div className="rmf-tag">
          <i className={`m-ind ${indR ? 'on' : ''}`} />
          <span>RIGHT ►</span>
        </div>
      </div>
    </div>
  );
}

// Inside Passenger Cabin View: Inspect WHO is onboard, seats, tickets & destinations!
export function PassengerCabinOverlay({ tel, isBus, onClose }) {
  const list = tel.onboardList || [];
  const totalSeats = isBus ? 20 : (tel.pax || 5); // clean visual 2+2 cabin grid preview

  return (
    <div className="cabin-overlay">
      <div className="cabin-card glass">
        <div className="cabin-hdr">
          <div>
            <div className="ct-hdr">{isBus ? 'INSIDE COACH CABIN • 2+2 SEATING' : 'INSIDE LUXURY CABIN'}</div>
            <div style={{ fontSize: 15, fontWeight: 900, color: '#fff' }}>
              Onboard Passengers: <span style={{ color: '#34d378' }}>{tel.onboardCount || 0}</span> / {tel.pax || 44}
            </div>
          </div>
          <button className="btn" style={{ padding: '6px 11px', fontSize: 11 }} onClick={onClose}>Back to Drive</button>
        </div>

        {/* Visual Aisle & Seat Map with real onboard commuters */}
        <div className="cabin-aisle-grid">
          {Array.from({ length: totalSeats }, (_, idx) => {
            const p = list[idx];
            const seatNo = `${String.fromCharCode(65 + Math.floor(idx / 4))}${(idx % 4) + 1}`;
            const bgHex = p ? '#' + (p.outfit || 0x38bdf8).toString(16).padStart(6, '0') : null;
            return (
              <div key={idx} className={`cab-seat ${p ? 'occupied' : 'empty'}`}>
                <div className="cab-seat-top">
                  <span>{seatNo}</span>
                  {p && <b>₹{p.fare}</b>}
                </div>
                {p ? (
                  <div className="cab-person">
                    <i className="cp-head" style={{ background: '#' + (p.skin || 0xc68652).toString(16).padStart(6, '0') }} />
                    <i className="cp-body" style={{ background: bgHex }} />
                    <div className="cp-info">
                      <strong>{p.name.split(' ')[0]}</strong>
                      <small>→ {p.destName}</small>
                    </div>
                  </div>
                ) : (
                  <div className="cab-empty-lbl">Vacant</div>
                )}
              </div>
            );
          })}
        </div>

        {list.length === 0 ? (
          <div className="cabin-empty-note">No passengers onboard yet. Pull into a blue <b>Bus Stop</b> (e.g. Cyber City Gate) and press <b>O</b> or stop to board commuters!</div>
        ) : (
          <div className="cabin-manifest">
            {list.map(p => (
              <span key={p.uid} className="man-chip">
                <b>{p.name}</b> • {p.ticketNo} → <em>{p.destName}</em> (₹{p.fare})
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
