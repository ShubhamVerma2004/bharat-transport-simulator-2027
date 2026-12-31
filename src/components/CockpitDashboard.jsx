/* =========================================================================
 * Dual-Dial Digital Instrument Cluster (Screenshot-2 inspired)
 * + Sculpted Luxury Coach Bus & RHD Car Cockpit Dashboards (Screenshot-3)
 * ========================================================================= */
import React from 'react';
import { clamp } from '../data/catalog.js';

function getClockStr() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function DialTicks({ cx, cy, r, startDeg, sweepDeg, count, redFrom, labelSize, labels }) {
  const ticks = [];
  for (let i = 0; i <= count; i++) {
    const frac = i / count;
    const deg = startDeg + frac * sweepDeg;
    const rad = (deg * Math.PI) / 180;
    const isMajor = i % (count / (labels.length - 1)) === 0;
    const rOut = r;
    const rIn = isMajor ? r - 11 : r - 6;
    const isRed = frac >= redFrom;
    ticks.push(
      <line
        key={i}
        x1={cx + Math.cos(rad) * rIn}
        y1={cy + Math.sin(rad) * rIn}
        x2={cx + Math.cos(rad) * rOut}
        y2={cy + Math.sin(rad) * rOut}
        stroke={isRed ? '#ef4444' : isMajor ? '#f8fafc' : 'rgba(203,213,225,0.52)'}
        strokeWidth={isMajor ? 2.2 : 1.1}
      />
    );
  }
  const texts = labels.map((lbl, idx) => {
    const frac = idx / (labels.length - 1);
    const deg = startDeg + frac * sweepDeg;
    const rad = (deg * Math.PI) / 180;
    const rt = r - 23;
    return (
      <text
        key={lbl}
        x={cx + Math.cos(rad) * rt}
        y={cy + Math.sin(rad) * rt + 3.5}
        textAnchor="middle"
        fill={frac >= redFrom ? '#fca5a5' : '#e2e8f0'}
        fontSize={labelSize}
        fontWeight="800"
      >
        {lbl}
      </text>
    );
  });
  return <>{ticks}{texts}</>;
}

function Needle({ cx, cy, len, angleDeg }) {
  const rad = (angleDeg * Math.PI) / 180;
  return (
    <g>
      <line
        x1={cx - Math.cos(rad) * 14}
        y1={cy - Math.sin(rad) * 14}
        x2={cx + Math.cos(rad) * len}
        y2={cy + Math.sin(rad) * len}
        stroke="#ff2b2b"
        strokeWidth="3.8"
        strokeLinecap="round"
        style={{ filter: 'drop-shadow(0 0 4px #ff2b2b)' }}
      />
      <circle cx={cx} cy={cy} r="12" fill="#2a0b0b" stroke="#ef4444" strokeWidth="1.4" />
      <circle cx={cx} cy={cy} r="6" fill="#18181b" />
    </g>
  );
}

// High-Detail Realistic SVG Leather Multi-Function Steering Wheel
function RealisticSteeringWheel({ steerDeg, label = 'NCR', isBus = true }) {
  return (
    <svg
      viewBox="0 0 260 260"
      className={`svg-wheel ${isBus ? 'bus-w' : 'car-w'}`}
      style={{ transform: `rotate(${steerDeg}deg)` }}
    >
      <defs>
        <radialGradient id="rimGrad" cx="35%" cy="22%" r="72%">
          <stop offset="0%" stopColor="#434b56" />
          <stop offset="45%" stopColor="#1e232a" />
          <stop offset="100%" stopColor="#090b0e" />
        </radialGradient>
        <linearGradient id="spokeSilver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="50%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <radialGradient id="hubGrad" cx="40%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#3b424c" />
          <stop offset="100%" stopColor="#0f1216" />
        </radialGradient>
      </defs>

      {/* Outer Soft Leather Rim (wide top opening keeps gauges 100% visible!) */}
      <circle cx="130" cy="130" r="108" fill="none" stroke="url(#rimGrad)" strokeWidth="20" />
      <circle cx="130" cy="130" r="118" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.4" />
      <circle cx="130" cy="130" r="98" fill="none" stroke="rgba(0,0,0,0.65)" strokeWidth="2" />

      {/* Center Sport Top Marker */}
      <rect x="125" y="13" width="10" height="16" rx="2" fill={isBus ? '#fbbf4c' : '#ef4444'} />

      {/* Brushed-Aluminum Lower-Y Multi-Function Spokes */}
      <path d="M26 122 L96 126 L98 156 L30 146 Z" fill="url(#spokeSilver)" />
      <path d="M234 122 L164 126 L162 156 L230 146 Z" fill="url(#spokeSilver)" />
      <path d="M106 168 L154 168 L142 232 L118 232 Z" fill="url(#spokeSilver)" />

      {/* Steering Wheel Thumb Control Button Clusters */}
      <g fill="#11161d" stroke="#334155" strokeWidth="1">
        <rect x="44" y="128" width="44" height="20" rx="5" />
        <rect x="172" y="128" width="44" height="20" rx="5" />
      </g>
      <g fill="#cbd5e1" opacity="0.88">
        <circle cx="54" cy="138" r="3" />
        <rect x="62" y="135" width="9" height="6" rx="1.5" />
        <circle cx="79" cy="138" r="3" />
        <circle cx="182" cy="138" r="3" />
        <rect x="190" y="135" width="9" height="6" rx="1.5" />
        <circle cx="207" cy="138" r="3" />
      </g>

      {/* Sculpted Leather Airbag Hub */}
      <path
        d="M90 124 Q130 110 170 124 L160 176 Q130 188 100 176 Z"
        fill="url(#hubGrad)"
        stroke="#475569"
        strokeWidth="2"
      />
      <circle cx="130" cy="148" r="19" fill="#090c10" stroke="#94a3b8" strokeWidth="1.8" />
      <text x="130" y="152" textAnchor="middle" fill="#fbbf4c" fontSize="9.5" fontWeight="900" letterSpacing="1">{label}</text>
    </svg>
  );
}

// Screenshot-2 Style Crisp Dual-Dial Cluster
export function DualDialCluster({ tel, indL, indR, parkOn, compact = false }) {
  const rpmPct = clamp(tel.rpm || 0, 0, 1);
  const kmh = tel.kmh || 0;
  const spdPct = clamp(kmh / 260, 0, 1);
  const fuelPct = clamp(tel.fuel ?? 1, 0, 1);
  const comfPct = clamp((tel.comfort ?? 100) / 100, 0, 1);
  const rangeKm = Math.round(fuelPct * 480);

  const startDeg = 135, sweepDeg = 270;
  const rpmAngle = startDeg + rpmPct * sweepDeg;
  const spdAngle = startDeg + spdPct * sweepDeg;
  const fuelBars = 14;

  return (
    <div className={`dual-cluster ${compact ? 'compact' : ''}`}>
      <svg viewBox="0 0 460 225" className="dual-svg">
        <defs>
          <radialGradient id="dialBg" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="85%" stopColor="#030712" />
            <stop offset="100%" stopColor="#0b3b66" />
          </radialGradient>
        </defs>
        <rect x="2" y="2" width="456" height="221" rx="20" fill="#030712" stroke="rgba(56,189,248,0.48)" strokeWidth="2.2" />

        <text x="18" y="23" fill="#e2e8f0" fontSize="11.5" fontWeight="700">TM {(tel.dist || 0).toFixed(1)} km</text>
        <text x="18" y="38" fill="#94a3b8" fontSize="10.5" fontWeight="700">→ ⛽ {rangeKm} km</text>

        <polygon points="164,12 142,24 164,36 158,24" fill={indL ? '#f97316' : 'rgba(249,115,22,0.2)'} />
        <polygon points="296,12 318,24 296,36 302,24" fill={indR ? '#f97316' : 'rgba(249,115,22,0.2)'} />
        <text x="230" y="30" textAnchor="middle" fill={parkOn ? '#ef4444' : '#f97316'} fontSize="17" fontWeight="900">
          {parkOn ? '(P)' : '⚠'}
        </text>
        <text x="442" y="25" textAnchor="end" fill="#e2e8f0" fontSize="12" fontWeight="700">{getClockStr()}  26°C</text>
        <text x="442" y="39" textAnchor="end" fill="#fbbf4c" fontSize="10.5" fontWeight="900">{tel.gear || 'N'} AUTO</text>

        {/* Left RPM Dial */}
        <circle cx="96" cy="132" r="80" fill="url(#dialBg)" stroke="#38bdf8" strokeWidth="2.4" />
        <DialTicks cx={96} cy={132} r={74} startDeg={135} sweepDeg={270} count={36} redFrom={0.77} labelSize={12} labels={['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']} />
        <text x="96" y="182" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontWeight="800">RPM ×1000</text>
        <Needle cx={96} cy={132} len={64} angleDeg={rpmAngle} />

        {/* Right Speedometer Dial */}
        <circle cx="364" cy="132" r="80" fill="url(#dialBg)" stroke="#38bdf8" strokeWidth="2.4" />
        <DialTicks cx={364} cy={132} r={74} startDeg={135} sweepDeg={270} count={39} redFrom={0.82} labelSize={9} labels={['0', '20', '40', '60', '80', '100', '120', '140', '160', '180', '200', '220', '240', '260']} />
        <text x="364" y="178" textAnchor="middle" fill="#fff" fontSize="14.5" fontWeight="900">{kmh}</text>
        <text x="364" y="191" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontWeight="700">KM/H</text>
        <Needle cx={364} cy={132} len={64} angleDeg={spdAngle} />

        {/* Vertical Fuel LED Bar */}
        <text x="190" y="64" textAnchor="middle" fill={fuelPct < 0.22 ? '#ef4444' : '#f97316'} fontSize="10">⛽</text>
        {Array.from({ length: fuelBars }, (_, i) => {
          const active = (i + 1) / fuelBars <= fuelPct + 0.02;
          const col = i < 2 ? '#ef4444' : i < 5 ? '#eab308' : '#22c55e';
          return <rect key={i} x="184" y={182 - i * 8} width="12" height="5" rx="1" fill={active ? col : 'rgba(255,255,255,0.12)'} />;
        })}

        {/* Vertical Comfort/Temp LED Bar */}
        <text x="270" y="64" textAnchor="middle" fill="#38bdf8" fontSize="10">🌡</text>
        {Array.from({ length: fuelBars }, (_, i) => {
          const active = (i + 1) / fuelBars <= comfPct + 0.02;
          const col = i < 3 ? '#3b82f6' : i < 10 ? '#22c55e' : '#f59e0b';
          return <rect key={i} x="264" y={182 - i * 8} width="12" height="5" rx="1" fill={active ? col : 'rgba(255,255,255,0.12)'} />;
        })}

        {/* Center Telltale Warning Icons */}
        <g textAnchor="middle" fontSize="9.5" fontWeight="900">
          <circle cx="216" cy="86" r="10" fill="rgba(249,115,22,0.16)" stroke={parkOn ? '#ef4444' : '#64748b'} strokeWidth="1.3" />
          <text x="216" y="89.5" fill={parkOn ? '#ef4444' : '#94a3b8'}>P</text>
          <circle cx="244" cy="86" r="10" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" strokeWidth="1.3" />
          <text x="244" y="89.5" fill="#38bdf8" fontSize="8">LOW</text>
          <circle cx="216" cy="114" r="10" fill="rgba(234,179,8,0.14)" stroke={tel.lowFuel ? '#ef4444' : '#64748b'} strokeWidth="1.3" />
          <text x="216" y="117.5" fill={tel.lowFuel ? '#ef4444' : '#eab308'} fontSize="7.5">OIL</text>
          <circle cx="244" cy="114" r="10" fill="rgba(34,197,94,0.14)" stroke="#22c55e" strokeWidth="1.3" />
          <text x="244" y="117.5" fill="#22c55e" fontSize="7.5">ABS</text>
          <circle cx="216" cy="142" r="10" fill="rgba(239,68,68,0.14)" stroke="#f97316" strokeWidth="1.3" />
          <text x="216" y="145.5" fill="#f97316" fontSize="7">BAT</text>
          <circle cx="244" cy="142" r="10" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth="1.3" />
          <text x="244" y="145.5" fill="#38bdf8" fontSize="7">DR</text>
        </g>

        <text x="230" y="176" textAnchor="middle" fill={tel.doorOpen ? '#34d378' : '#94a3b8'} fontSize="8.5" fontWeight="800">
          {tel.doorOpen ? 'DOOR OPEN' : 'DOORS OK'}
        </text>
        <text x="230" y="192" textAnchor="middle" fill="#fbbf4c" fontSize="8.5" fontWeight="800">
          {tel.onboardCount || 0}/{tel.pax || 44} PAX
        </text>
      </svg>
    </div>
  );
}

function AirVent() {
  return (
    <div className="chrome-vent">
      <span /><span /><span /><span />
    </div>
  );
}

// Sculpted Luxury Coach Bus Cockpit (matches Screenshot-3 cleanly, ZERO line clipping!)
export function CockpitOverlay({ isBus, steerDeg, tel, indL, indR, parkOn, onTogglePark, onToggleDoor, onToggleIndL, onToggleIndR, onToggleHazard }) {
  if (isBus) {
    return (
      <div className="cockpit-overlay bus-cockpit">
        {/* Sculpted Coach Instrument Cowl */}
        <div className="coach-shell">
          <div className="coach-top-rim" />

          <div className="coach-grid">
            {/* LEFT: Chrome Vent + Recessed Dual-Dial Cluster + Realistic Wheel below */}
            <div className="coach-left">
              <AirVent />
              <div className="binnacle-hood">
                <DualDialCluster tel={tel} indL={indL} indR={indR} parkOn={parkOn} compact />
                <div className="wheel-anchor">
                  <RealisticSteeringWheel steerDeg={steerDeg} label="NCR" isBus />
                </div>
              </div>
              <AirVent />
            </div>

            {/* CENTER: Brushed-Silver Console Bezel with 3 Live Screens + Switch Bank + Dual Levers */}
            <div className="coach-center">
              <div className="coach-screen-bezel">
                <div className="c-scr">
                  <div className="c-scr-hd">TELEMETRY</div>
                  <div className="c-scr-big">{tel.zone}</div>
                  <div className="c-scr-mini">
                    <span>Limit <b>{tel.limit}</b></span>
                    <span>Fare <b>₹{tel.ticketRev || 0}</b></span>
                  </div>
                  <div className="c-scr-bar"><i style={{ width: `${Math.min(100, Math.round(((tel.kmh || 0) / 120) * 100))}%` }} /></div>
                </div>

                <div className="c-scr nav-scr">
                  <div className="c-scr-hd">LIVE GPS</div>
                  <svg viewBox="0 0 120 44" className="mini-nav-svg">
                    <path d="M8 34 L36 30 L56 14 L88 18 L112 8" fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
                    <path d="M8 34 L36 30 L56 14 L88 18 L112 8" fill="none" stroke="#fbbf24" strokeWidth="2.6" strokeDasharray="5 3" strokeLinecap="round" />
                    <circle cx="112" cy="8" r="4" fill="#34d378" />
                    <polygon points="36,24 41,34 31,34" fill="#38bdf8" />
                  </svg>
                  <div className="c-scr-mini"><span>{tel.nextStop}</span><b>{tel.targetDist}m</b></div>
                </div>

                <div className="c-scr door-scr">
                  <div className="c-scr-hd">CABIN &amp; DOORS</div>
                  <div className="c-scr-big" style={{ color: tel.doorOpen ? '#34d378' : '#e2e8f0' }}>
                    {tel.doorOpen ? 'DOORS OPEN' : 'DOORS SHUT'}
                  </div>
                  <div className="c-scr-mini">
                    <span>PAX <b>{tel.onboardCount || 0}/{tel.pax || 44}</b></span>
                    <span>CMFT <b>{tel.comfort ?? 100}%</b></span>
                  </div>
                </div>
              </div>

              {/* Curved Brushed-Silver Lower Trim + Warm Ambient LED */}
              <div className="coach-amber-strip" />

              {/* Tactile Switch Bank + Dual Shifter Levers */}
              <div className="coach-console-deck">
                <div className="sw-bank">
                  <button className={`rocker ${indL ? 'r-amber' : ''}`} onClick={onToggleIndL}>
                    <b>◄</b><span>LEFT</span>
                  </button>
                  <button className={`rocker ${parkOn ? 'r-red' : ''}`} onClick={onTogglePark}>
                    <b>P</b><span>PARK</span>
                  </button>
                  <button className={`rocker ${tel.doorOpen ? 'r-green' : ''}`} onClick={onToggleDoor}>
                    <b>DR</b><span>{tel.doorOpen ? 'OPEN' : 'SHUT'}</span>
                  </button>
                  <button className={`rocker ${indL && indR ? 'r-amber' : ''}`} onClick={onToggleHazard}>
                    <b>▲</b><span>HAZ</span>
                  </button>
                  <button className={`rocker ${indR ? 'r-amber' : ''}`} onClick={onToggleIndR}>
                    <b>►</b><span>RIGHT</span>
                  </button>
                </div>

                <div className="shifter-pair">
                  <div className="gaiter"><div className="stick"><span className="knob" /></div></div>
                  <div className="gaiter"><div className="stick short"><span className="knob" /></div></div>
                </div>
              </div>
            </div>

            {/* RIGHT: Passenger Glovebox + Status Panel (no dead void!) */}
            <div className="coach-right">
              <div className="coach-glove-screen">
                <div className="c-scr-hd">DELHI NCR TRANSIT</div>
                <div className="c-scr-big" style={{ color: '#fbbf4c' }}>{tel.gear || 'N'} AUTO</div>
                <div className="c-scr-mini"><span>Fuel</span><b>{Math.round((tel.fuel ?? 1) * 100)}%</b></div>
                <div className="c-scr-bar"><i style={{ width: `${Math.round((tel.fuel ?? 1) * 100)}%`, background: '#34d378' }} /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Sleek Right-Hand-Drive Luxury Car Cockpit
  return (
    <div className="cockpit-overlay car-cockpit">
      <div className="coach-shell car-shell">
        <div className="coach-top-rim car-rim" />
        <div className="car-grid">
          <div className="coach-right">
            <div className="coach-glove-screen">
              <div className="c-scr-hd">AURELIA INFOTAINMENT</div>
              <div className="c-scr-big">{tel.nextStop || tel.zone}</div>
              <div className="c-scr-mini">
                <span>{tel.targetDist} m</span>
                <span>Fuel <b>{Math.round((tel.fuel ?? 1) * 100)}%</b></span>
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <button className={`rocker ${indL ? 'r-amber' : ''}`} style={{ flex: 1, height: 30 }} onClick={onToggleIndL}><b>◄</b></button>
                <button className={`rocker ${indL && indR ? 'r-amber' : ''}`} style={{ flex: 1, height: 30 }} onClick={onToggleHazard}><b>▲</b></button>
                <button className={`rocker ${indR ? 'r-amber' : ''}`} style={{ flex: 1, height: 30 }} onClick={onToggleIndR}><b>►</b></button>
                <button className={`rocker ${parkOn ? 'r-red' : ''}`} style={{ flex: 1.5, height: 30 }} onClick={onTogglePark}><b>P</b></button>
              </div>
            </div>
          </div>

          <div className="coach-left">
            <AirVent />
            <div className="binnacle-hood">
              <DualDialCluster tel={tel} indL={indL} indR={indR} parkOn={parkOn} compact />
              <div className="wheel-anchor car-anchor">
                <RealisticSteeringWheel steerDeg={steerDeg} label="NCR" isBus={false} />
              </div>
            </div>
            <AirVent />
          </div>
        </div>
      </div>
    </div>
  );
}
