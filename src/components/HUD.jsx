import React, { useEffect, useRef, useState } from 'react';
import { MISSIONS, SEAT_LAYOUTS, SEAT_POSITIONS, VEHICLE_EDITIONS, WORLD } from '../data/catalog.js';
import { BUS_STOPS, BUS_TERMINALS, FUEL_STATIONS, TAXI_STANDS } from '../data/transit.js';
import { RAILWAY, RAILWAY_STATIONS } from '../data/railway.js';
import { DualDialCluster, CockpitOverlay } from './CockpitDashboard.jsx';
import { SideMirrors, PassengerCabinOverlay } from './MirrorsAndCabin.jsx';
import CenterSpeedArc from './CenterSpeedArc.jsx';
import { initAudio, playCarHorn, playCarRev, playEngineStart } from '../engine/audio.js';

function useIsMobileViewport() {
  const check = () => typeof window !== 'undefined' && (window.innerWidth < 960 || window.innerHeight < 540);
  const [mob, setMob] = useState(check);
  useEffect(() => {
    const onResize = () => setMob(check());
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);
  return mob;
}

function MiniMap({ tel, m }) {
  const ref = useRef();

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height, cx = W / 2, cy = H / 2;
    const scale = 0.34;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#091522';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(cx, cy + 16);
    ctx.rotate(tel.yaw || 0);

    const tx = wx => (wx - (tel.x || 0)) * scale;
    const tz = wz => (wz - (tel.z || 0)) * scale;

    ctx.strokeStyle = 'rgba(148,163,184,0.34)';
    ctx.lineCap = 'round';
    const drawLine = (x1, z1, x2, z2, lw) => {
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(tx(x1), tz(z1)); ctx.lineTo(tx(x2), tz(z2)); ctx.stroke();
    };
    drawLine(0, 350, 0, -400, 9);
    drawLine(WORLD.WEST_X, 230, WORLD.WEST_X, -300, 7);
    drawLine(WORLD.EAST_X, 230, WORLD.EAST_X, -300, 7);
    drawLine(-230, WORLD.MID_Z, 230, WORLD.MID_Z, 8);
    drawLine(-230, WORLD.SOUTH_Z, 230, WORLD.SOUTH_Z, 8);
    drawLine(-230, WORLD.NORTH_Z, 230, WORLD.NORTH_Z, 8);

    [WORLD.RB_GRAND, WORLD.RB_CYBER].forEach(rb => {
      ctx.strokeStyle = 'rgba(148,163,184,0.45)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(tx(rb.x), tz(rb.z), rb.rIn * scale + 3, 0, Math.PI * 2); ctx.stroke();
    });

    // Amber GPS Route Polyline
    if (m?.gpsPath?.length > 1) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      m.gpsPath.forEach(([px, pz], i) => {
        if (i === 0) ctx.moveTo(tx(px), tz(pz));
        else ctx.lineTo(tx(px), tz(pz));
      });
      ctx.stroke();
    }

    // Indian Railway Track Line & Stations on Mini-Map
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.2; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(tx(-340), tz(RAILWAY.TRACK_Z)); ctx.lineTo(tx(340), tz(RAILWAY.TRACK_Z)); ctx.stroke();
    ctx.setLineDash([]);
    RAILWAY_STATIONS.forEach(st => { ctx.fillStyle = '#ef4444'; ctx.fillRect(tx(st.x) - 5, tz(st.z) - 3.5, 10, 7); });

    // Transit Icons on Mini-Map: Bus Stops (sky blue), Terminals (violet), Petrol (orange), Taxi (yellow)
    BUS_TERMINALS.forEach(tm => { ctx.fillStyle = '#a855f7'; ctx.fillRect(tx(tm.x) - 4, tz(tm.z) - 4, 8, 8); });
    BUS_STOPS.forEach(bs => { ctx.fillStyle = '#38bdf8'; ctx.fillRect(tx(bs.x) - 3, tz(bs.z) - 3, 6, 6); });
    FUEL_STATIONS.forEach(fs => { ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(tx(fs.x), tz(fs.z), 4.2, 0, Math.PI * 2); ctx.fill(); });
    TAXI_STANDS.forEach(ts => { ctx.fillStyle = '#facc15'; ctx.fillRect(tx(ts.x) - 2.5, tz(ts.z) - 2.5, 5, 5); });

    // Traffic blips
    (tel.trafficBlips || []).forEach(b => {
      ctx.fillStyle = b.isBus ? '#f97316' : '#93c5fd';
      ctx.beginPath(); ctx.arc(tx(b.x), tz(b.z), b.isBus ? 3.0 : 2.0, 0, Math.PI * 2); ctx.fill();
    });

    // Destination beacon
    if (m?.target) {
      ctx.fillStyle = '#34d378';
      ctx.beginPath(); ctx.arc(tx(m.target.x), tz(m.target.z), 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(cx, cy + 16);
    ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(6, 7); ctx.lineTo(0, 4); ctx.lineTo(-6, 7); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(15,23,42,0.85)'; ctx.fillRect(W - 22, 6, 16, 14);
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 9px Arial'; ctx.textAlign = 'center';
    ctx.fillText('N', W - 14, 16);
  }, [tel, m]);

  return (
    <div className="minimap-wrap glass">
      <canvas ref={ref} width={156} height={116} className="minimap-canvas" />
      <div className="minimap-legend">
        <span><i style={{ background: '#38bdf8' }} />Stop</span>
        <span><i style={{ background: '#f97316' }} />Fuel</span>
        <span><i style={{ background: '#facc15' }} />Taxi</span>
        <span><i style={{ background: '#a855f7' }} />ISBT</span>
      </div>
    </div>
  );
}

export default function HUD({ state, tel, career, inputRef, crashFlash, onToggleCam, onSetCam, onCycleSeat, onToggleDoor, onTogglePark, onToggleIndL, onToggleIndR, onToggleHazard, onRefuel, onOpenSeats, onOpenGarage, onOpenRoutes, onToggleMute, onPause }) {
  const m = MISSIONS[tel.missionIdx] || MISSIONS[0];
  const lay = SEAT_LAYOUTS[state.seatLayout] || SEAT_LAYOUTS['5'];
  const seat = SEAT_POSITIONS[state.seatId] || SEAT_POSITIONS.driver;
  const ed = VEHICLE_EDITIONS.find(e => e.id === state.editionId) || VEHICLE_EDITIONS[0];
  const isBus = ed.kind === 'bus';
  const isCockpit = state.camMode === 'cockpit';
  const isDrone = state.camMode === 'drone';
  const isCabin = state.camMode === 'cabin';
  const total = Math.max(40, tel.routeTotalDist || 370);
  const progress = Math.max(0.04, Math.min(1, 1 - (tel.targetDist || 0) / total));

  const bindDown = (key, extra) => e => {
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    if (extra) extra();
    inputRef.current[key] = true;
  };
  const bindUp = key => e => {
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
    inputRef.current[key] = false;
  };
  const sig = tel.nearSignal;
  const nearStop = tel.nearStop;
  const nearFuel = tel.nearFuel;
  const fuelNeeded = Math.max(0, 1 - (tel.fuel ?? 1));
  const fillCost = Math.round(fuelNeeded * 60 * (nearFuel?.pricePerL || 90));
  const quarterCost = Math.round(Math.min(0.25, fuelNeeded) * 60 * (nearFuel?.pricePerL || 90));
  const isMobile = useIsMobileViewport();
  const showDesktopCockpit = isCockpit && !isMobile;
  const parkOn = Boolean(tel.parkOn);
  const indL = Boolean(tel.indL), indR = Boolean(tel.indR);
  const camLabel = isCockpit ? 'COCKPIT' : isDrone ? 'DRONE' : isCabin ? 'CABIN' : 'CHASE';

  return (
    <div className="hud">
      {crashFlash && <div className="crash-flash" />}

      {/* LIVE 3D SIDE & REAR-VIEW MIRRORS IN DESKTOP COCKPIT ONLY (hidden on mobile!) */}
      {showDesktopCockpit && <SideMirrors indL={indL} indR={indR} />}

      {/* INSIDE PASSENGER CABIN VIEW (shows who is onboard, seats, tickets & destinations!) */}
      {isCabin && <PassengerCabinOverlay tel={tel} isBus={isBus} onClose={() => onSetCam('cockpit')} />}

      {/* FULL MODERN COCKPIT DASHBOARD OVERLAY (Desktop only — hidden on mobile so full road is clear!) */}
      {showDesktopCockpit && (
        <CockpitOverlay
          isBus={isBus}
          steerDeg={tel.steerDeg || 0}
          tel={tel}
          indL={indL}
          indR={indR}
          parkOn={parkOn}
          onTogglePark={onTogglePark}
          onToggleDoor={onToggleDoor}
          onToggleIndL={onToggleIndL}
          onToggleIndR={onToggleIndR}
          onToggleHazard={onToggleHazard}
        />
      )}

      {/* TOP-LEFT: Route GPS + Passenger & Ticket Revenue Card */}
      <div className="gps-card glass">
        <div className="gps-arrow">{m.arrow}</div>
        <div className="gps-body">
          <div className="gps-eyebrow">ROUTE GPS &bull; M{m.id}/5 &bull; {tel.doorOpen ? 'DOOR OPEN' : 'DOOR CLOSED'}</div>
          <div className="gps-title">
            <span>{m.shortFrom} &rarr; {m.shortTo}</span>
            <span className="gps-dist">{tel.targetDist} m</span>
          </div>
          <div className="gps-progress-track">
            <div className="gps-progress-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <div className="gps-meta">
            <span>&#128100; <b>{tel.onboardCount || 0}</b>/{tel.pax || lay.seats} PAX</span>
            <span style={{ color: '#fbbf4c' }}>&#8377;{career?.money ?? 1800} Wallet</span>
            <span>&#128176; &#8377;{tel.ticketRev || 0}</span>
          </div>
        </div>
      </div>

      {/* TOP-RIGHT: Toolbar + Next Bus Stop + Signal + Low Fuel */}
      <div className="hud-right-col">
        <div className="hud-right-top">
          <button className={`icon-btn ${parkOn ? 'park-active' : ''}`} onClick={onTogglePark} title="Parking Brake (P)">
            {parkOn ? '🅿️ PARKED' : '🅿️ PARK'}
          </button>
          <button className={`icon-btn ${tel.doorOpen ? 'door-open' : ''}`} onClick={onToggleDoor} title="Toggle Door (O)">
            {tel.doorOpen ? '🚪 OPEN' : '🚪 DOOR'}
          </button>
          <button className="icon-btn" onClick={onOpenGarage} title="Showroom (Tab)">&#128663; Garage</button>
          <button className="icon-btn" onClick={onOpenSeats} title="Seats (V)">&#128186;</button>
          <button className="icon-btn" onClick={onOpenRoutes} title="Routes (M)">&#128506;</button>
          <button className={`icon-btn ${isDrone ? 'cam-active' : ''}`} onClick={() => onSetCam(isDrone ? 'chase' : 'drone')} title="Drone Aerial View">🚁 DRONE</button>
          <button className={`icon-btn ${isCabin ? 'cam-active' : ''}`} onClick={() => onSetCam(isCabin ? 'cockpit' : 'cabin')} title="See Onboard Passengers">👥 PAX</button>
          <button className="icon-btn" onClick={onToggleCam} title="Cycle Camera (C)">{camLabel}</button>
          <button className="icon-btn" onClick={onToggleMute}>{state.muted ? '🔇' : '🔊'}</button>
          <button className="icon-btn" onClick={onPause} title="Career & Settings (Esc)">&#10074;&#10074;</button>
        </div>
        <div className="next-stop-pill glass">
          {tel.nextBusStop ? (<>&#128655; Next Stop: <b>{tel.nextBusStop.name}</b> ({tel.nextBusStop.dist} m)</>) : (<><b>{tel.targetDist} m</b> &middot; {m.nextStop}</>)}
        </div>
        {tel.nearCrossing?.closed && (
          <div className="signal-pill sig-R">
            <span className="sig-dot" />
            <span>🚆 RAILWAY GATE CLOSED • WAIT</span>
          </div>
        )}
        {tel.lowFuel && (
          <div className="signal-pill sig-R">
            <span className="sig-dot" />
            <span>LOW FUEL {Math.round((tel.fuel ?? 0) * 100)}% &bull; VISIT PETROL PUMP</span>
          </div>
        )}
        {sig && (
          <div className={`signal-pill sig-${sig.state}`}>
            <span className="sig-dot" />
            <span>{sig.state === 'R' ? 'RED STOP' : sig.state === 'Y' ? 'YELLOW' : 'GREEN GO'}</span>
            <b>{sig.left}s</b>
          </div>
        )}
      </div>

      {/* CONTEXTUAL INTERACTION CARDS: Bus Stop Boarding / Fuel Station Refuel */}
      {nearStop && (
        <div className="action-banner glass stop-banner">
          <div>
            <div className="ab-eyebrow">&#128655; BUS STOP ZONE &bull; {nearStop.routeNo}</div>
            <div className="ab-title">{nearStop.name} ({nearStop.waiting} waiting)</div>
            <div className="ab-sub">
              {Math.abs(tel.kmh) < 8 ? 'Doors OPEN — Passengers boarding & alighting...' : 'Slow down & stop here to open doors & pick up passengers!'}
            </div>
          </div>
        </div>
      )}

      {nearFuel && (
        <div className="action-banner glass fuel-banner">
          <div>
            <div className="ab-eyebrow">&#9981; {nearFuel.brand} &bull; &#8377;{nearFuel.pricePerL.toFixed(2)}/L</div>
            <div className="ab-title">{nearFuel.name} — Tank {Math.round((tel.fuel ?? 1) * 100)}%</div>
          </div>
          <div style={{ display: 'flex', gap: 7 }}>
            <button className="btn" style={{ padding: '7px 10px', fontSize: 11 }} disabled={fuelNeeded < 0.02} onClick={() => onRefuel(Math.min(0.25, fuelNeeded), quarterCost)}>
              +25% (&#8377;{quarterCost})
            </button>
            <button className="btn btn-primary" style={{ padding: '7px 10px', fontSize: 11 }} disabled={fuelNeeded < 0.02} onClick={() => onRefuel(fuelNeeded, fillCost)}>
              Full (&#8377;{fillCost})
            </button>
          </div>
        </div>
      )}

      {/* ONBOARD PASSENGER TICKET CHIPS (hidden in cockpit so Left Mirror stays 100% clear!) */}
      {!isCockpit && tel.onboardList?.length > 0 && !nearStop && !nearFuel && (
        <div className="pax-strip">
          {tel.onboardList.slice(0, 3).map(p => (
            <div key={p.uid} className="pax-chip glass">
              <b>{p.name.split(' ')[0]}</b> &rarr; {p.destName} <span>&#8377;{p.fare}</span>
            </div>
          ))}
        </div>
      )}

      {/* BOTTOM-LEFT: Indicators + START/HORN + Big LEFT/RIGHT Steering Buttons (Car & Bus!) */}
      <div className="hud-bl ref-left-controls">
        <div className="ind-row ref-ind-row">
          <button className="ref-circ-btn start" onClick={() => { initAudio(); playEngineStart(); }} title="Engine Start">&#128273;</button>
          <button className={`ref-circ-btn ${indL ? 'on' : ''}`} onClick={onToggleIndL} title="Left Indicator (Q)">&#9664;</button>
          <button className={`ref-circ-btn haz ${indL && indR ? 'on' : ''}`} onClick={onToggleHazard} title="Hazard Lights (H)">&#9650;</button>
          <button className={`ref-circ-btn ${indR ? 'on' : ''}`} onClick={onToggleIndR} title="Right Indicator (E)">&#9654;</button>
          <button className="ref-circ-btn" onClick={() => { initAudio(); playCarHorn(); }} title="Horn (F)">&#128226;</button>
          <button className={`ref-circ-btn ${parkOn ? 'on-red' : ''}`} onClick={onTogglePark} title="Parking Brake (P)">P</button>
        </div>
        <div className="ref-steer-row">
          <button className="ref-steer-btn" onPointerDown={bindDown('left')} onPointerUp={bindUp('left')} onPointerCancel={bindUp('left')}>
            &#9664;<span>LEFT</span>
          </button>
          <button className="ref-steer-btn" onPointerDown={bindDown('right')} onPointerUp={bindUp('right')} onPointerCancel={bindUp('right')}>
            <span>RIGHT</span>&#9654;
          </button>
        </div>
        {!isCockpit && !isCabin && !isMobile && <MiniMap tel={tel} m={m} />}
      </div>

      {/* BOTTOM-CENTER: Sleek Wide Arc Digital Speedometer (Car & Bus!) */}
      {!showDesktopCockpit && (
        <CenterSpeedArc
          kmh={tel.kmh || 0}
          maxKmh={isBus ? 120 : 220}
          badge={tel.gear || 'N'}
          barPct={(tel.fuel ?? 1) * 100}
          barColor={(tel.fuel ?? 1) < 0.25 ? '#ef4444' : '#38bdf8'}
          subLabel={`FUEL ${Math.round((tel.fuel ?? 1) * 100)}%`}
        />
      )}

      {/* BOTTOM-RIGHT: Glowing NITRO circle + Ribbed BRAKE & Taller GAS Pedals (Car & Bus!) */}
      <div className="hud-br ref-right-pedals">
        <button
          className="ref-nitro-btn"
          onPointerDown={bindDown('nitro', () => { initAudio(); playCarRev(); })}
          onPointerUp={bindUp('nitro')}
          onPointerCancel={bindUp('nitro')}
        >
          <span>&#9889;</span>
          <b>NITRO</b>
        </button>
        <div className="ref-pedal-pair">
          <button className="ref-pedal ref-pedal-brake" onPointerDown={bindDown('brake')} onPointerUp={bindUp('brake')} onPointerCancel={bindUp('brake')}>
            <div className="ribs"><i /><i /><i /><i /></div>
            <span>BRAKE</span>
          </button>
          <button className="ref-pedal ref-pedal-gas" onPointerDown={bindDown('gas', initAudio)} onPointerUp={bindUp('gas')} onPointerCancel={bindUp('gas')}>
            <div className="ribs v"><i /><i /><i /></div>
            <span>GAS</span>
          </button>
        </div>
      </div>
    </div>
  );
}
