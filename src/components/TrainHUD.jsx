/* =========================================================================
 * Functional Train Driver Cabin HUD (Metro + Indian Railways!)
 * Throttle 0–8, Reverser F/N/R, Service Brake, E-Brake, Pantograph,
 * Horn, Headlight, Doors, ATO Auto-Drive, Signals & 6 Camera Views!
 * ========================================================================= */
import React from 'react';
import { initAudio, playEngineStart, playMetroAnnouncement, playRailAnnouncement } from '../engine/audio.js';

export default function TrainHUD({ mode, lineOrRoute, trainSpec, ctrl, keysRef, tel, camMode, onCtrl, onCam, onHorn, onExit }) {
  const isMetro = mode === 'metro';
  const color = isMetro ? (lineOrRoute?.color || '#eab308') : '#c21807';
  const nextSt = tel.nextStation || { en: 'Station', hi: 'स्टेशन' };
  const sig = tel.signal || 'G';
  const bindKey = (k, v) => () => { if (keysRef?.current) keysRef.current[k] = v; };

  return (
    <div className="hud">
      {/* Top-Left Live Train GPS & Station Info */}
      <div className="gps-card glass" style={{ borderLeft: `4px solid ${color}` }}>
        <div className="gps-body">
          <div className="gps-eyebrow">{isMetro ? lineOrRoute?.name : trainSpec?.name} &bull; {isMetro ? lineOrRoute?.operator : trainSpec?.loco}</div>
          <div className="gps-title">
            <span>{nextSt.hi} ({nextSt.en})</span>
            <span className="gps-dist">{tel.distToNext || 0} m</span>
          </div>
          <div className="gps-progress-track">
            <div className="gps-progress-fill" style={{ width: `${Math.round((tel.progress || 0) * 100)}%`, background: color }} />
          </div>
          <div className="gps-meta">
            <span>Stn {(tel.stationIdx || 0) + 1}/{tel.totalStations || 2}</span>
            <span>&#128336; {tel.istClock || '08:25:00'}</span>
            <span>&#128100; {tel.onboard || 0}/{tel.capacity || 720}</span>
          </div>
          <div className="gps-meta" style={{ color: '#bae6fd', marginTop: 2 }}>
            <span>Total Dist: <b>{(tel.distKm || 0).toFixed(2)} km</b></span>
            <span>ETA: <b>{tel.etaSec && tel.etaSec < 999 ? `${tel.etaSec}s` : '--'}</b></span>
            <span style={{ color: tel.atCrossoverEntry ? '#4ade80' : tel.approachingCrossover ? '#fde047' : '#94a3b8' }}>
              <b>{tel.atCrossoverEntry ? '⇄ AT SWITCH' : tel.nextCrossDist !== null && tel.nextCrossDist !== undefined ? `X-Sw: ${tel.nextCrossDist}m` : 'No Sw'}</b>
            </span>
          </div>
        </div>
      </div>

      {/* Live Junction Waiting Trains Board (Which train & how many mins wait!) */}
      {tel.waitBoard?.length > 0 && (
        <div className="wait-board glass">
          <div className="wb-hdr">&#128646; LIVE TRAIN WAIT &amp; COUNTDOWN</div>
          {tel.waitBoard.map(w => {
            const m = Math.floor(w.waitSec / 60);
            const s = String(w.waitSec % 60).padStart(2, '0');
            return (
              <div key={w.no} className="wb-row">
                <span><b>{w.no}</b> {w.name}</span>
                <em className="wb-pf">{w.pf}</em>
                <strong style={{ color: w.waitSec < 30 ? '#4ade80' : '#fbbf4c' }}>{m}m {s}s</strong>
              </div>
            );
          })}
        </div>
      )}

      {/* Top-Right Signal Lamp, 6 Camera Modes & Exit */}
      <div className="hud-right-col">
        <div className="hud-right-top">
          {['cabin', 'chase', 'side', 'front', 'interior', 'free'].map(cm => (
            <button key={cm} className={`icon-btn ${camMode === cm ? 'cam-active' : ''}`} onClick={() => onCam(cm)}>{cm.toUpperCase()}</button>
          ))}
          <button className="icon-btn" onClick={onExit}>&#8592; Menu</button>
        </div>
        <div className={`signal-pill sig-${sig}`}>
          <span className="sig-dot" />
          <span>SIGNAL: {sig === 'R' ? 'RED — STOP!' : sig === 'Y' ? 'YELLOW — CAUTION' : 'GREEN — CLEAR'}</span>
        </div>
      </div>

      {/* Bright Green Stop Zone Banner when aligned with platform! */}
      {tel.atStation && (
        <div className="action-banner glass stop-banner">
          <div>
            <div className="ab-eyebrow" style={{ color: tel.departureLocked ? '#fde047' : '#4ade80' }}>
              {tel.departureLocked
                ? `🔒 DEPARTURE LOCKED — WAIT ${tel.dwellLeft}s (Timer Complete Hone Tak Ruko)`
                : '🟢 GREEN STOP ZONE • BOARDING / EXIT'}
            </div>
            <div className="ab-title">{nextSt.hi} ({nextSt.en})</div>
            <div className="ab-sub">
              {tel.departureLocked
                ? `Green zone cross nahi kar sakte — ${tel.dwellLeft}s remaining! Passengers entering/exiting...`
                : 'Stop inside the green strip & open doors for passengers to enter/exit!'}
            </div>
          </div>
          <button
            className={`btn ${ctrl.doorOpen ? '' : 'btn-primary'}`}
            style={{ padding: '8px 12px', fontSize: 11 }}
            disabled={tel.departureLocked}
            onClick={() => onCtrl({ doorOpen: !ctrl.doorOpen })}
          >
            {tel.departureLocked ? `Locked ${tel.dwellLeft}s` : (ctrl.doorOpen ? 'Close Doors' : 'Open Doors')}
          </button>
        </div>
      )}

      {/* Green Clear Flash after boarding countdown completes! */}
      {!tel.atStation && tel.greenClearFlash && (
        <div className="action-banner glass" style={{ borderColor: '#22c55e', background: 'rgba(6,44,24,0.92)' }}>
          <div>
            <div className="ab-eyebrow" style={{ color: '#4ade80' }}>&#9989; GREEN CLEAR — DEPARTURE ALLOWED</div>
            <div className="ab-title" style={{ fontSize: 15 }}>Timer Complete! Proceed to {nextSt.en}</div>
          </div>
        </div>
      )}

      {/* Track Change / Crossover Approach / Blocked Warning Note */}
      {(tel.switching || tel.switchBlockedMsg || tel.atCrossoverEntry || tel.approachingCrossover) && !tel.atStation && (
        <div
          className="action-banner glass"
          style={{
            top: 74,
            borderColor: tel.atCrossoverEntry ? '#22c55e' : '#f59e0b',
            background: tel.atCrossoverEntry ? 'rgba(6,44,24,0.92)' : 'rgba(66,32,6,0.92)'
          }}
        >
          <div>
            <div className="ab-eyebrow" style={{ color: tel.atCrossoverEntry ? '#4ade80' : '#fde047' }}>
              {tel.switching
                ? `⚠ SWITCHING ON X-CROSSOVER (${tel.switchDir}) — CAUTION 40 KM/H`
                : tel.switchBlockedMsg
                  ? '⛔ NO CROSSOVER HERE'
                  : tel.atCrossoverEntry
                    ? '⇄ AT X-CROSSOVER — PRESS Q (LEFT) OR E (RIGHT) TO SWITCH'
                    : `⇄ X-CROSSOVER AHEAD (${tel.nextCrossDist} m) — SLOW TO 40 KM/H TO SWITCH`}
            </div>
            <div className="ab-title" style={{ fontSize: 14 }}>
              {tel.switching
                ? `Speed Limit: 40 km/h (Crossing to ${tel.switchDir === 'L → R' ? 'RIGHT' : 'LEFT'} Track)`
                : tel.switchBlockedMsg
                  ? tel.switchBlockedMsg
                  : tel.atCrossoverEntry
                    ? `Current Track: ${tel.track === 1 ? 'RIGHT (4.6m)' : 'LEFT (0.0m)'} • Speed Limit 40 km/h`
                    : `Prepare switch between Left (0.0m) & Right (4.6m) rails`}
            </div>
          </div>
        </div>
      )}

      {/* Unified Arrow-Key Hint Strip */}
      <div className="key-hints glass" style={{ bottom: 88 }}>
        <span><b>↑/W</b> Go</span>
        <span><b>↓/S</b> Rev</span>
        <span><b>←/A</b> Brake</span>
        <span><b>→/D</b> Stop</span>
        <span><b>Q</b> Left Track</span>
        <span><b>E</b> Right Track</span>
      </div>

      {/* Bottom Realistic Locomotive / Metro Driver Console */}
      <div className="train-console glass">
        {/* Easy Touch Direction Pad (same as Keyboard Arrows!) */}
        <div className="easy-pad">
          <button className="ep-btn go" onPointerDown={bindKey('up', true)} onPointerUp={bindKey('up', false)} onPointerCancel={bindKey('up', false)}>&#9650; GO</button>
          <button className="ep-btn rev" onPointerDown={bindKey('down', true)} onPointerUp={bindKey('down', false)} onPointerCancel={bindKey('down', false)}>&#9660; REV</button>
          <button className="ep-btn brk" onPointerDown={bindKey('left', true)} onPointerUp={bindKey('left', false)} onPointerCancel={bindKey('left', false)}>&#9664; BRAKE</button>
          <button className="ep-btn stop" onPointerDown={bindKey('right', true)} onPointerUp={bindKey('right', false)} onPointerCancel={bindKey('right', false)}>&#9632; STOP</button>
        </div>

        {/* Speed & Brake Pressure Gauges */}
        <div className="tc-gauges">
          <div className="tc-big">
            <b>{tel.kmh || 0}</b>
            <span>KM/H</span>
            <small>Limit {tel.maxKmh || 80}</small>
          </div>
          <div className="tc-big psi">
            <b>{tel.brakePsi || 72}</b>
            <span>PSI</span>
            <small>Brake Air</small>
          </div>
        </div>

        {/* Throttle Notches (0–8) */}
        <div className="tc-control">
          <span className="tc-lbl">THROTTLE (N{ctrl.throttle})</span>
          <div className="notch-row">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => (
              <button key={n} className={`notch-btn ${ctrl.throttle === n ? 'active' : ''}`} onClick={() => onCtrl({ throttle: n })}>{n}</button>
            ))}
          </div>
        </div>

        {/* Service Brake */}
        <div className="tc-control">
          <span className="tc-lbl">BRAKE ({Math.round(ctrl.brake * 100)}%)</span>
          <div className="notch-row">
            {[0, 0.25, 0.5, 0.75, 1].map(b => (
              <button key={b} className={`notch-btn brk ${ctrl.brake === b ? 'active' : ''}`} onClick={() => onCtrl({ brake: b, eBrake: false })}>{Math.round(b * 100)}</button>
            ))}
          </div>
        </div>

        {/* Reverser + Systems Switch Bank */}
        <div className="tc-switches">
          {['FWD', 'N', 'REV'].map(r => (
            <button key={r} className={`tc-btn ${ctrl.reverser === r ? 'on-amber' : ''}`} onClick={() => onCtrl({ reverser: r })}>{r}</button>
          ))}
          <button className={`tc-btn ${ctrl.doorOpen ? 'on-green' : ''}`} disabled={tel.departureLocked} onClick={() => onCtrl({ doorOpen: !ctrl.doorOpen })}>
            {tel.departureLocked ? `WAIT ${tel.dwellLeft}s` : (ctrl.doorOpen ? 'DOORS OPEN' : 'DOORS')}
          </button>
          <button
            className={`tc-btn ${(ctrl.targetTrack || 0) === 0 ? 'on-blue' : (tel.atCrossoverEntry ? 'on-amber' : '')}`}
            style={{ opacity: tel.atCrossoverEntry || (ctrl.targetTrack || 0) === 0 ? 1 : 0.55 }}
            onClick={() => onCtrl({ targetTrack: 0 })}
          >
            ⇄ TRK L
          </button>
          <button
            className={`tc-btn ${ctrl.targetTrack === 1 ? 'on-blue' : (tel.atCrossoverEntry ? 'on-amber' : '')}`}
            style={{ opacity: tel.atCrossoverEntry || ctrl.targetTrack === 1 ? 1 : 0.55 }}
            onClick={() => onCtrl({ targetTrack: 1 })}
          >
            ⇄ TRK R
          </button>
          <button className={`tc-btn ${ctrl.pantoUp ? 'on-blue' : ''}`} onClick={() => onCtrl({ pantoUp: !ctrl.pantoUp })}>PANTO</button>
          <button className={`tc-btn ${ctrl.headlight ? 'on-amber' : ''}`} onClick={() => onCtrl({ headlight: !ctrl.headlight })}>LIGHT</button>
          <button
            className="tc-btn on-green"
            onClick={() => {
              initAudio();
              playEngineStart();
              onCtrl({ pantoUp: true, headlight: true, eBrake: false });
            }}
          >
            &#128273; START
          </button>
          <button className="tc-btn on-blue" onClick={onHorn}>HORN</button>
          <button
            className="tc-btn on-amber"
            onClick={() => {
              initAudio();
              if (isMetro) playMetroAnnouncement();
              else playRailAnnouncement();
            }}
          >
            &#128227; ANN
          </button>
          <button className={`tc-btn ${ctrl.autoDrive ? 'on-green' : ''}`} onClick={() => onCtrl({ autoDrive: !ctrl.autoDrive })}>
            {ctrl.autoDrive ? 'AUTO ON' : 'AUTO'}
          </button>
          <button className={`tc-btn ${ctrl.eBrake ? 'on-red' : ''}`} onClick={() => onCtrl({ eBrake: !ctrl.eBrake, throttle: 0, brake: 1 })}>E-BRAKE</button>
        </div>
      </div>
    </div>
  );
}
