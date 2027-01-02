/* =========================================================================
 * Functional Train Driver Cabin HUD (Metro + Indian Railways!)
 * Throttle 0–8, Reverser F/N/R, Service Brake, E-Brake, Pantograph,
 * Horn, Headlight, Doors, ATO Auto-Drive, Signals & 6 Camera Views!
 * ========================================================================= */
import React from 'react';
import CenterSpeedArc from './CenterSpeedArc.jsx';
import { initAudio, playEngineStart, playMetroAnnouncement, playRailAnnouncement } from '../engine/audio.js';

export default function TrainHUD({ mode, lineOrRoute, trainSpec, ctrl, keysRef, tel, camMode, onCtrl, onCam, onHorn, onExit }) {
  const isMetro = mode === 'metro';
  const color = isMetro ? (lineOrRoute?.color || '#eab308') : '#c21807';
  const nextSt = tel.nextStation || { en: 'Station', hi: 'स्टेशन' };
  const sig = tel.signal || 'G';
  const bindDown = k => e => {
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    initAudio();
    if (keysRef?.current) keysRef.current[k] = true;
  };
  const bindUp = k => e => {
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
    if (keysRef?.current) keysRef.current[k] = false;
  };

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
          <div style={{ fontSize: 10, fontWeight: 800, color: tel.needPlatformSwitch ? '#fde047' : '#4ade80', marginBottom: 3 }}>
            STOP PLATFORM: {tel.targetPfTrack === 1 ? 'PF 2 (RIGHT • 4.6m)' : 'PF 1 (LEFT • 0.0m)'}
            {tel.needPlatformSwitch ? '  ⚠ CHANGE TRACK' : '  ✓ ON TRACK'}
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

      {/* Track Change / Platform Alternation / Crossover Approach Warning */}
      {(tel.switching || tel.switchBlockedMsg || tel.atCrossoverEntry || tel.approachingCrossover || tel.needPlatformSwitch) && !tel.atStation && (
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
                  : tel.atCrossoverEntry && tel.needPlatformSwitch
                    ? `⇄ SWITCH TO ${tel.targetPfTrack === 1 ? 'PF 2 (RIGHT • PRESS E)' : 'PF 1 (LEFT • PRESS Q)'}`
                    : tel.atCrossoverEntry
                      ? '⇄ AT X-CROSSOVER — PRESS Q (LEFT) OR E (RIGHT) TO SWITCH'
                      : tel.needPlatformSwitch
                        ? `⇄ NEXT STOP ${tel.targetPfTrack === 1 ? 'PF 2 (RIGHT)' : 'PF 1 (LEFT)'} — X-CROSSOVER IN ${tel.nextCrossDist ?? '--'} m`
                        : `⇄ X-CROSSOVER AHEAD (${tel.nextCrossDist} m) — SLOW TO 40 KM/H TO SWITCH`}
            </div>
            <div className="ab-title" style={{ fontSize: 14 }}>
              {tel.switching
                ? `Speed Limit: 40 km/h (Crossing to ${tel.switchDir === 'L → R' ? 'RIGHT' : 'LEFT'} Track)`
                : tel.switchBlockedMsg
                  ? tel.switchBlockedMsg
                  : tel.atCrossoverEntry
                    ? `Current: ${tel.track === 1 ? 'RIGHT / PF 2' : 'LEFT / PF 1'} • Target: ${tel.targetPfTrack === 1 ? 'RIGHT / PF 2' : 'LEFT / PF 1'}`
                    : `Har 2 station baad platform badalta hai • Prepare switch (40 km/h)`}
            </div>
          </div>
        </div>
      )}

      {/* Unified Arrow-Key Hint Strip (positioned cleanly ABOVE the center speedometer arc!) */}
      <div className="key-hints glass" style={{ bottom: 124 }}>
        <span><b>↑/W</b> Go</span>
        <span><b>↓/S</b> Rev</span>
        <span><b>←/A</b> Brake</span>
        <span><b>→/D</b> Stop</span>
        <span><b>Q</b> Left Track</span>
        <span><b>E</b> Right Track</span>
      </div>

      {/* Unified Mobile & Desktop Train Layout — Left Track/Controls | Center Arc Speedometer | Right Brake/Go Pedals */}
      <div className="hud-bl ref-left-controls">
        <div className="ind-row ref-ind-row">
          <button
            className="ref-circ-btn start"
            title="Start Train"
            onClick={() => {
              initAudio();
              playEngineStart();
              onCtrl({ pantoUp: true, headlight: true, eBrake: false });
            }}
          >
            &#128273;
          </button>
          <button className="ref-circ-btn" title="Horn" onClick={onHorn}>&#128226;</button>
          <button
            className="ref-circ-btn"
            title="Station Announcement"
            onClick={() => {
              initAudio();
              if (isMetro) playMetroAnnouncement();
              else playRailAnnouncement();
            }}
          >
            &#128227;
          </button>
          <button
            className={`ref-circ-btn ${ctrl.doorOpen ? 'on-green' : ''}`}
            disabled={tel.departureLocked}
            title="Doors"
            onClick={() => onCtrl({ doorOpen: !ctrl.doorOpen })}
          >
            &#128682;
          </button>
          <button
            className={`ref-circ-btn ${ctrl.autoDrive ? 'on-green' : ''}`}
            title="Auto Drive"
            onClick={() => onCtrl({ autoDrive: !ctrl.autoDrive })}
          >
            A
          </button>
        </div>

        <div className="ref-steer-row">
          <button
            className={`ref-steer-btn ${(ctrl.targetTrack || 0) === 0 ? 'trk-active' : ''}`}
            style={{ opacity: tel.atCrossoverEntry || (ctrl.targetTrack || 0) === 0 ? 1 : 0.65 }}
            onClick={() => onCtrl({ targetTrack: 0 })}
          >
            &#8644;<span>LEFT</span>
          </button>
          <button
            className={`ref-steer-btn ${ctrl.targetTrack === 1 ? 'trk-active' : ''}`}
            style={{ opacity: tel.atCrossoverEntry || ctrl.targetTrack === 1 ? 1 : 0.65 }}
            onClick={() => onCtrl({ targetTrack: 1 })}
          >
            <span>RIGHT</span>&#8644;
          </button>
        </div>
      </div>

      {/* Bottom-Center Sleek Wide Arc Digital Speedometer (same style as Car & Bus!) */}
      <CenterSpeedArc
        kmh={tel.kmh || 0}
        maxKmh={tel.routeMaxKmh || tel.maxKmh || 130}
        badge={tel.switching ? '40' : `N${ctrl.throttle || 0}`}
        barPct={((tel.brakePsi || 72) / 72) * 100}
        barColor={sig === 'R' ? '#ef4444' : sig === 'Y' ? '#f59e0b' : '#22c55e'}
        subLabel={`LMT ${tel.maxKmh || 80} • ${tel.brakePsi || 72} PSI`}
      />

      {/* Bottom-Right Unified Pedals: REV + STOP above ribbed BRAKE & tall GO pedals! */}
      <div className="hud-br ref-right-pedals">
        <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
          <button className="ref-mini-pill rev" onPointerDown={bindDown('down')} onPointerUp={bindUp('down')} onPointerCancel={bindUp('down')}>
            &#9660; REV
          </button>
          <button className="ref-mini-pill stop" onPointerDown={bindDown('right')} onPointerUp={bindUp('right')} onPointerCancel={bindUp('right')}>
            &#9632; STOP
          </button>
        </div>
        <div className="ref-pedal-pair">
          <button className="ref-pedal ref-pedal-brake" onPointerDown={bindDown('left')} onPointerUp={bindUp('left')} onPointerCancel={bindUp('left')}>
            <div className="ribs"><i /><i /><i /><i /></div>
            <span>BRAKE</span>
          </button>
          <button className="ref-pedal ref-pedal-gas train-go" onPointerDown={bindDown('up')} onPointerUp={bindUp('up')} onPointerCancel={bindUp('up')}>
            <div className="ribs v"><i /><i /><i /></div>
            <span>GO</span>
          </button>
        </div>
      </div>
    </div>
  );
}
