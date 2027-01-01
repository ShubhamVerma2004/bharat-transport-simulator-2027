/* =========================================================================
 * Unified Bottom-Center Arc Digital Speedometer (Car, Bus, Metro & Railways!)
 * Matches AAA mobile driving layout: glowing blue→red arc, big km/h,
 * gear/limit badge & mini fuel/PSI bar.
 * ========================================================================= */
import React from 'react';

export default function CenterSpeedArc({ kmh = 0, maxKmh = 140, badge = 'D1', barPct = 100, barColor = '#38bdf8', subLabel = '' }) {
  const ratio = Math.max(0, Math.min(1, Math.abs(kmh) / Math.max(1, maxKmh)));
  const arcLen = 212;
  const dashOffset = arcLen * (1 - ratio);
  const pct = Math.max(0, Math.min(100, Math.round(barPct)));

  return (
    <div className="ref-center-speed glass">
      <svg viewBox="0 0 220 84" className="ref-arc-svg" aria-hidden="true">
        <defs>
          <linearGradient id="spdArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="68%" stopColor="#60a5fa" />
            <stop offset="86%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>
        <path
          d="M 18 76 A 92 78 0 0 1 202 76"
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 18 76 A 92 78 0 0 1 202 76"
          fill="none"
          stroke="url(#spdArcGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={arcLen}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.08s linear' }}
        />
      </svg>

      <div className="ref-speed-readout">
        <div className="ref-speed-main">
          <b>{Math.round(Math.abs(kmh))}</b>
          <span className="ref-gear-badge">{badge}</span>
        </div>
        <div className="ref-speed-sub">
          <span>km/h</span>
          {subLabel && <em>&bull; {subLabel}</em>}
        </div>
      </div>

      <div className="ref-fuel-bar">
        <div className="ref-fuel-fill" style={{ width: `${pct}%`, background: barColor }} />
      </div>
    </div>
  );
}
