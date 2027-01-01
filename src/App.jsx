import React, { useCallback, useEffect, useRef, useState } from 'react';
import Scene3D from './components/Scene3D.jsx';
import StartScreen from './components/StartScreen.jsx';
import GarageOverlay from './components/GarageOverlay.jsx';
import SeatModal from './components/SeatModal.jsx';
import HUD from './components/HUD.jsx';
import { RoutesModal, SettingsModal, PauseModal, VictoryModal } from './components/Modals.jsx';
import { VEHICLE_EDITIONS, MISSIONS, SEAT_POSITIONS } from './data/catalog.js';
import { DEFAULT_CAREER, buildInitialQueues } from './data/transit.js';
import { METRO_LINES } from './data/metroData.js';
import { INDIAN_TRAINS, RAILWAY_ROUTES } from './data/railData.js';
import TrainSimulator from './components/TrainSimulator.jsx';
import TrainHUD from './components/TrainHUD.jsx';
import { MetroShowroom, RailwayShowroom } from './components/RailShowroom.jsx';
import VaranasiStation3D from './components/VaranasiStation3D.jsx';
import { initAudio, setMuted, playClick, playChime, playEngineStart, playDoorSound, playCarHorn, playCarRev, stopAllLoops } from './engine/audio.js';
import { exportSportsCarGLB, render3DCardThumbnails } from './engine/carFactory.js';

const STORAGE_KEY = 'delhi_ncr_drive_career_v1';

function loadLocalCareer() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        ...DEFAULT_CAREER, ...p,
        ownedVehicles: Array.from(new Set(['bus_custom', 'aurelia', 'bus_siddhi', ...(p.ownedVehicles || [])])),
        upgrades: { ...DEFAULT_CAREER.upgrades, ...(p.upgrades || {}) }
      };
    }
  } catch (_) {}
  return { ...DEFAULT_CAREER };
}

export default function App() {
  const [state, setState] = useState({
    screen: 'start', prevScreen: 'start', lang: 'en', timeMode: 'day', quality: 'high',
    trafficDensity: 'normal',
    muted: false, camMode: 'chase', editionId: 'bus_custom', paintHex: VEHICLE_EDITIONS.find(e => e.id === 'bus_custom')?.paint || VEHICLE_EDITIONS[0].paint,
    seatTheme: 'tan', seatLayout: '5', seatId: 'driver', routeIdx: 0,
    garageView: 'hero', garageSpin: true, resetKey: 0
  });
  const [career, setCareer] = useState(loadLocalCareer);
  const [tel, setTel] = useState({
    kmh: 0, gear: 'N', rpm: 0.12, nitro: 1, fuel: 1, lowFuel: false, comfort: 100, fares: 0, ticketRev: 0,
    pax: 44, onboardCount: 0, onboardList: [], doorOpen: false, nearStop: null, nearFuel: null, nearTaxiStand: null,
    nextBusStop: null, score: 0, dist: 0, zone: 'Delhi-Gurugram Expressway', limit: 80,
    missionIdx: 0, targetDist: 370, routeTotalDist: 370, nextStop: 'Cyber City Gate',
    x: -4.2, z: 168, yaw: 0, nearSignal: null, crashCount: 0, trafficBlips: []
  });
  const [thumbs, setThumbs] = useState({});
  const [loading, setLoading] = useState({ active: true, pct: 28 });
  const [crashFlash, setCrashFlash] = useState(false);
  const [toast, setToast] = useState('');
  const [customGlbUrl, setCustomGlbUrl] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() => (typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator?.standalone === true)));
  const [dismissRotate, setDismissRotate] = useState(false);
  const installPromptRef = useRef(null);

  const requestLandscapeFullscreen = useCallback(() => {
    try {
      const isTouch = window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 960;
      if (!isTouch) return;
      const el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen({ navigationUI: 'hide' }).then(() => {
          window.screen?.orientation?.lock?.('landscape').catch(() => {});
        }).catch(() => {
          window.screen?.orientation?.lock?.('landscape').catch(() => {});
        });
      } else {
        window.screen?.orientation?.lock?.('landscape').catch(() => {});
      }
    } catch (_) {}
  }, []);

  useEffect(() => {
    const onPrompt = e => { e.preventDefault(); installPromptRef.current = e; };
    const onInstalled = () => { installPromptRef.current = null; setIsInstalled(true); setToast('App installed! Home screen se open karo.'); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstallApp = useCallback(async () => {
    requestLandscapeFullscreen();
    const p = installPromptRef.current;
    if (p) {
      p.prompt();
      const res = await p.userChoice.catch(() => ({ outcome: 'dismissed' }));
      if (res?.outcome === 'accepted') setIsInstalled(true);
      installPromptRef.current = null;
    } else {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent || '');
      setToast(isIOS ? "iPhone: Safari Share icon → 'Add to Home Screen' dabao!" : "Browser menu (⋮) → 'Install App / Add to Home Screen' dabao!");
    }
  }, [requestLandscapeFullscreen]);

  // Metro & Indian Railways Simulator State
  const [trainMode, setTrainMode] = useState('metro');
  const [selectedLineId, setSelectedLineId] = useState('yellow');
  const [selectedTrainId, setSelectedTrainId] = useState('vb_express');
  const [selectedRouteId, setSelectedRouteId] = useState('ndls_agra');
  const [trainCam, setTrainCam] = useState('chase');
  const [trainCtrl, setTrainCtrl] = useState({ throttle: 0, brake: 0, reverser: 'FWD', doorOpen: false, pantoUp: true, headlight: true, eBrake: false, autoDrive: false, hornTrigger: false, targetTrack: 0 });
  const trainCtrlRef = useRef(trainCtrl);
  const trainKeysRef = useRef({ up: false, down: false, left: false, right: false });
  const [trainTel, setTrainTel] = useState({ kmh: 0, maxKmh: 80, distToNext: 340, signal: 'G', onboard: 180, capacity: 1200, brakePsi: 72, progress: 0 });
  const updateTrainCtrl = useCallback(patch => {
    setTrainCtrl(prev => {
      const next = { ...prev, ...patch };
      trainCtrlRef.current = next;
      return next;
    });
  }, []);

  const inputRef = useRef({ gas: false, brake: false, left: false, right: false, nitro: false, indL: false, indR: false, hazard: false, park: false, doorManual: undefined });
  const queuesRef = useRef(buildInitialQueues());
  const onboardRef = useRef([]);
  const refuelSignalRef = useRef(0);

  const flashToast = useCallback((msg, ms = 2400) => {
    setToast(msg);
    setTimeout(() => setToast(prev => (prev === msg ? '' : prev)), ms);
  }, []);

  const persistProgress = useCallback(patch => {
    setCareer(prev => {
      const next = { ...prev, ...patch, upgrades: patch.upgrades ? { ...prev.upgrades, ...patch.upgrades } : prev.upgrades };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (_) {}
      fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) }).catch(() => {});
      return next;
    });
  }, []);

  // Branded loading screen + real 3D WebGL thumbnail generation for all 12 cars & buses
  useEffect(() => {
    const t1 = setTimeout(() => setLoading({ active: true, pct: 68 }), 120);
    const t2 = setTimeout(() => {
      setThumbs(render3DCardThumbnails());
      setLoading({ active: true, pct: 100 });
    }, 220);
    const t3 = setTimeout(() => setLoading({ active: false, pct: 100 }), 700);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  // Optional sync from Node.js backend API (fails gracefully if offline)
  useEffect(() => {
    fetch('/api/progress').then(r => r.ok ? r.json() : null).then(p => {
      if (!p) return;
      if (p.money !== undefined) {
        setCareer(c => ({
          ...c,
          money: Math.max(c.money, Number(p.money || 0)),
          ownedVehicles: Array.from(new Set([...(c.ownedVehicles || []), ...(p.ownedVehicles || [])])),
          totalPassengers: Math.max(c.totalPassengers, Number(p.totalPassengers || 0)),
          totalDropped: Math.max(c.totalDropped, Number(p.totalDropped || 0)),
          completedStops: Math.max(c.completedStops, Number(p.completedStops || 0)),
          refuelCount: Math.max(c.refuelCount, Number(p.refuelCount || 0))
        }));
      }
      if (p.selectedCar) {
        const found = VEHICLE_EDITIONS.find(e => e.id === p.selectedCar);
        if (found) setState(s => ({ ...s, editionId: found.id, paintHex: found.paint, seatTheme: p.seatTheme || s.seatTheme, seatLayout: p.seatLayout || s.seatLayout }));
      }
    }).catch(() => {});
  }, []);

  const cycleSeat = useCallback(() => {
    setState(s => {
      const ord = s.seatLayout === '4' ? ['driver', 'codriver', 'rearL', 'rearR'] : ['driver', 'codriver', 'rearL', 'rearC', 'rearR'];
      const next = ord[(ord.indexOf(s.seatId) + 1) % ord.length];
      flashToast(`Seat: ${SEAT_POSITIONS[next].label}`);
      return { ...s, seatId: next, camMode: 'cockpit' };
    });
  }, [flashToast]);

  const toggleDoor = useCallback(() => {
    initAudio();
    playDoorSound();
    const next = !(inputRef.current.doorManual ?? false);
    inputRef.current.doorManual = next;
    playClick(next ? 700 : 520, 0.05, 0.16);
    flashToast(next ? 'Doors OPEN' : 'Doors CLOSED', 1200);
  }, [flashToast]);

  const togglePark = useCallback(() => {
    initAudio();
    const next = !inputRef.current.park;
    inputRef.current.park = next;
    playClick(next ? 460 : 880, 0.055, 0.2);
    flashToast(next ? 'Parking Brake ENGAGED (P)' : 'Parking Brake RELEASED', 1400);
  }, [flashToast]);

  const toggleIndL = useCallback(() => {
    initAudio();
    inputRef.current.indL = !inputRef.current.indL;
    inputRef.current.indR = false;
    inputRef.current.hazard = false;
    playClick(820, 0.03, 0.14);
  }, []);

  const toggleIndR = useCallback(() => {
    initAudio();
    inputRef.current.indR = !inputRef.current.indR;
    inputRef.current.indL = false;
    inputRef.current.hazard = false;
    playClick(820, 0.03, 0.14);
  }, []);

  const toggleHazard = useCallback(() => {
    initAudio();
    inputRef.current.hazard = !inputRef.current.hazard;
    playClick(740, 0.04, 0.16);
  }, []);

  const cycleCamera = useCallback(() => {
    const order = ['chase', 'cockpit', 'drone', 'cabin'];
    setState(s => {
      const next = order[(order.indexOf(s.camMode) + 1) % order.length];
      flashToast(`Camera: ${next === 'cabin' ? 'Passenger Cabin' : next.toUpperCase()}`, 1200);
      return { ...s, camMode: next };
    });
  }, [flashToast]);

  // Unified Keyboard Controls
  useEffect(() => {
    const down = e => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) e.preventDefault();
      initAudio();
      if (k === 'w' || k === 'arrowup') { inputRef.current.gas = true; trainKeysRef.current.up = true; }
      if (k === 's' || k === 'arrowdown') { inputRef.current.brake = true; trainKeysRef.current.down = true; }
      if (k === 'a' || k === 'arrowleft') { inputRef.current.left = true; trainKeysRef.current.left = true; }
      if (k === 'd' || k === 'arrowright') { inputRef.current.right = true; trainKeysRef.current.right = true; }
      if (k === 'shift' && !e.repeat) { inputRef.current.nitro = true; playCarRev(); }
      else if (k === 'shift') inputRef.current.nitro = true;
      if (k === 'f' && !e.repeat) playCarHorn();
      if (k === 'o' && !e.repeat) toggleDoor();
      if ((k === 'p' || k === ' ') && !e.repeat) togglePark();
      if (k === 'q' && !e.repeat) {
        if (trainCtrlRef.current) updateTrainCtrl({ targetTrack: 0 });
        toggleIndL();
      }
      if (k === 'e' && !e.repeat) {
        if (trainCtrlRef.current) updateTrainCtrl({ targetTrack: 1 });
        toggleIndR();
      }
      if (k === 'h' && !e.repeat) toggleHazard();
      if (k === 'c' && !e.repeat) cycleCamera();
      if (k === 'v' && !e.repeat) cycleSeat();
      if (k === 'tab' && !e.repeat) setState(s => ({ ...s, screen: s.screen === 'garage' ? 'playing' : 'garage', garageSpin: true }));
      if (k === 'm' && !e.repeat) setState(s => { setMuted(!s.muted); return { ...s, muted: !s.muted }; });
      if (k === 'escape' && !e.repeat) setState(s => ({ ...s, screen: s.screen === 'playing' ? 'paused' : s.screen === 'paused' ? 'playing' : 'start' }));
    };
    const up = e => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') { inputRef.current.gas = false; trainKeysRef.current.up = false; }
      if (k === 's' || k === 'arrowdown') { inputRef.current.brake = false; trainKeysRef.current.down = false; }
      if (k === 'a' || k === 'arrowleft') { inputRef.current.left = false; trainKeysRef.current.left = false; }
      if (k === 'd' || k === 'arrowright') { inputRef.current.right = false; trainKeysRef.current.right = false; }
      if (k === 'shift') inputRef.current.nitro = false;
    };
    window.addEventListener('keydown', down, { passive: false });
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [cycleSeat, toggleDoor, togglePark, toggleIndL, toggleIndR, toggleHazard, cycleCamera, updateTrainCtrl]);

  const handleTelemetry = useCallback(t => {
    if (t.event === 'crash') {
      setCrashFlash(true);
      setTimeout(() => setCrashFlash(false), 260);
      flashToast(`Impact! Comfort ${t.comfort}%`, 1200);
      return;
    }
    if (t.event === 'park_warn') {
      flashToast('Parking Brake ON — Press P to release!', 1800);
      return;
    }
    if (t.event === 'low_fuel') {
      flashToast('Low Fuel! Visit NCR Petrol Pump to refuel', 3200);
      return;
    }
    if (t.event === 'pax_board') {
      flashToast(`Boarded: ${t.pax.name} → ${t.pax.destName} (Ticket ${t.pax.ticketNo})`, 2100);
      setCareer(c => {
        const next = { ...c, totalPassengers: c.totalPassengers + 1 };
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (_) {}
        return next;
      });
      return;
    }
    if (t.event === 'pax_drop') {
      flashToast(`Dropped ${t.pax.name} at ${t.stopName}! +₹${t.fareEarned}`, 2400);
      setCareer(c => {
        const next = { ...c, money: c.money + t.fareEarned, totalDropped: c.totalDropped + 1 };
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (_) {}
        return next;
      });
      return;
    }
    if (t.event === 'stop_served') {
      setCareer(c => {
        const next = { ...c, completedStops: c.completedStops + 1, money: c.money + 75 };
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch (_) {}
        return next;
      });
      return;
    }
    if (t.event === 'stop_skipped') {
      flashToast(`Penalty! Skipped stop with ${t.count} passenger(s)!`, 2400);
      setCareer(c => ({ ...c, money: Math.max(0, c.money - 50) }));
      return;
    }
    if (t.event === 'victory') {
      setTel(prev => ({ ...prev, score: t.score, fares: t.fares, dist: t.dist, missionIdx: t.missionIdx }));
      setState(s => ({ ...s, screen: 'victory' }));
      persistProgress({ bestScore: Math.max(career.bestScore || 0, t.score), money: career.money + 600 });
      return;
    }
    if (t.event === 'mission_done') {
      flashToast('Route Complete! +₹400 Bonus • Nitro Full');
      persistProgress({ money: career.money + 400 });
      return;
    }
    setTel(t);
  }, [flashToast, persistProgress, career.money, career.bestScore]);

  const handleRefuel = useCallback((frac, cost) => {
    if (career.money < cost) {
      flashToast('Not enough balance in wallet!');
      return;
    }
    refuelSignalRef.current = frac;
    playChime('success');
    flashToast(`Refueled! Paid ₹${cost}`);
    persistProgress({ money: career.money - cost, refuelCount: (career.refuelCount || 0) + 1 });
  }, [career.money, career.refuelCount, flashToast, persistProgress]);

  const handleBuyVehicle = useCallback((ed, price) => {
    if (career.money < price || career.ownedVehicles.includes(ed.id)) return;
    playChime('success');
    flashToast(`Purchased ${ed.name}!`);
    persistProgress({ money: career.money - price, ownedVehicles: [...career.ownedVehicles, ed.id] });
  }, [career.money, career.ownedVehicles, flashToast, persistProgress]);

  const handleBuyUpgrade = useCallback((id, cost) => {
    if (career.money < cost) return;
    const nextLvl = (career.upgrades?.[id] || 0) + 1;
    playChime('success');
    flashToast(`Upgraded ${id.toUpperCase()} to Lv ${nextLvl}!`);
    persistProgress({ money: career.money - cost, upgrades: { ...career.upgrades, [id]: nextLvl } });
  }, [career.money, career.upgrades, flashToast, persistProgress]);

  const selectEdition = ed => {
    initAudio(); playClick(780, 0.03, 0.14);
    setCustomGlbUrl(null);
    setState(s => ({ ...s, editionId: ed.id, paintHex: ed.paint, seatTheme: ed.seat, seatLayout: ed.layout }));
    if (career.ownedVehicles.includes(ed.id)) {
      persistProgress({ selectedCar: ed.id, seatTheme: ed.seat, seatLayout: ed.layout });
    }
  };

  const handleLoadGlb = file => {
    if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    setCustomGlbUrl(URL.createObjectURL(file));
    flashToast(`Loaded ${file.name}`);
  };

  const handleExportGlb = () => exportSportsCarGLB(tris => flashToast(`Exported GLB (${tris} tris)`));

  const handleTrainTelemetry = useCallback(t => {
    if (t.event === 'announce') { flashToast(`Next Station: ${t.station.hi} (${t.station.en})`, 2600); return; }
    if (t.event === 'spad') { flashToast('RED SIGNAL VIOLATION (SPAD)! -₹200 Penalty', 2600); persistProgress({ money: Math.max(0, career.money - 200) }); return; }
    if (t.event === 'station_stop') {
      flashToast(`${t.station.en}: -${t.dropped} / +${t.boarded} PAX • +₹${t.fare}`, 2800);
      persistProgress({ money: career.money + t.fare });
      return;
    }
    setTrainTel(t);
  }, [flashToast, persistProgress, career.money]);

  const activeLine = METRO_LINES.find(l => l.id === selectedLineId) || METRO_LINES[1];
  const activeTrainSpec = INDIAN_TRAINS.find(t => t.id === selectedTrainId) || INDIAN_TRAINS[0];
  const activeRailRoute = RAILWAY_ROUTES.find(r => r.id === selectedRouteId) || RAILWAY_ROUTES[0];
  const isTrainDriving = state.screen === 'train_drive';

  if (state.screen === 'bsb_3d') {
    return <VaranasiStation3D onBack={() => setState(s => ({ ...s, screen: 'start' }))} />;
  }

  return (
    <>
      {!isTrainDriving ? (
        <Scene3D
          appState={state}
          inputRef={inputRef}
          onTelemetry={handleTelemetry}
          customGlbUrl={customGlbUrl}
          activeMissionIdx={state.screen === 'playing' ? tel.missionIdx : state.routeIdx}
          queuesRef={queuesRef}
          onboardRef={onboardRef}
          refuelSignalRef={refuelSignalRef}
          career={career}
          nextStopId={tel.nextBusStop?.id}
        />
      ) : (
        <TrainSimulator
          mode={trainMode}
          lineOrRoute={trainMode === 'metro' ? activeLine : activeRailRoute}
          trainSpec={trainMode === 'metro' ? null : activeTrainSpec}
          ctrlRef={trainCtrlRef}
          keysRef={trainKeysRef}
          camMode={trainCam}
          timeMode={state.timeMode}
          onTelemetry={handleTrainTelemetry}
        />
      )}
      <div className="vignette" />
      <div className="nitro-fx" style={{ opacity: inputRef.current.nitro && state.screen === 'playing' ? 1 : 0 }} />
      {toast && <div className="toast-bar">{toast}</div>}

      {loading.active && (
        <div className="loading-screen">
          <svg className="crest-logo" style={{ width: 220 }} viewBox="0 0 320 230">
            <defs>
              <linearGradient id="lsunG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffd56b" />
                <stop offset="60%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#b91c1c" />
              </linearGradient>
            </defs>
            <circle cx="160" cy="96" r="78" fill="url(#lsunG)" stroke="#ffe8a3" strokeWidth="4" />
            <path d="M98 118 V82 H116 V118 M120 118 V58 H142 V118 M146 118 V38 H172 V118 M176 118 V66 H200 V118 M204 118 V78 H224 V118" fill="#7c2d12" opacity="0.72" />
            <path d="M36 124 H284 L296 156 L284 188 H36 L24 156 Z" fill="#101827" stroke="#f59e0b" strokeWidth="4" />
            <text x="160" y="156" textAnchor="middle" fontSize="29" fontWeight="900" fill="#fff4d6" letterSpacing="1.2">BHARAT</text>
            <text x="160" y="179" textAnchor="middle" fontSize="14" fontWeight="900" fill="#e2e8f0" letterSpacing="2.4">TRANSPORT SIM</text>
            <rect x="116" y="186" width="88" height="28" rx="6" fill="#dc2626" stroke="#fde68a" strokeWidth="2.5" />
            <text x="160" y="206" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff" letterSpacing="2">2027</text>
          </svg>
          <div className="loading-track">
            <div className="loading-fill" style={{ width: `${loading.pct}%` }} />
          </div>
          <div className="loading-text">Loading buses, passengers, stops &amp; fuel stations...</div>
        </div>
      )}

      {state.screen === 'start' && (
        <StartScreen
          state={state}
          thumbs={thumbs}
          isInstalled={isInstalled}
          onInstallApp={handleInstallApp}
          onPlay={() => { initAudio(); playEngineStart(); requestLandscapeFullscreen(); setDismissRotate(false); setState(s => ({ ...s, screen: 'playing', resetKey: s.resetKey + 1 })); }}
          onOpenGarage={() => { initAudio(); stopAllLoops(); setState(s => ({ ...s, screen: 'garage', garageSpin: true })); }}
          onOpenMetro={() => { initAudio(); stopAllLoops(); requestLandscapeFullscreen(); setState(s => ({ ...s, screen: 'metro_showroom' })); }}
          onOpenRailway={() => { initAudio(); stopAllLoops(); requestLandscapeFullscreen(); setState(s => ({ ...s, screen: 'rail_showroom' })); }}
          onOpenBSB={() => { initAudio(); setState(s => ({ ...s, screen: 'bsb_3d' })); }}
          onOpenSeats={() => setState(s => ({ ...s, screen: 'seat', prevScreen: 'start' }))}
          onOpenRoutes={() => setState(s => ({ ...s, screen: 'routes' }))}
          onOpenSettings={() => setState(s => ({ ...s, screen: 'settings' }))}
          onToggleLang={() => setState(s => ({ ...s, lang: s.lang === 'en' ? 'hi' : 'en' }))}
          onToggleTime={() => setState(s => ({ ...s, timeMode: s.timeMode === 'day' ? 'sunset' : 'day' }))}
          onToggleMute={() => setState(s => { initAudio(); setMuted(!s.muted); return { ...s, muted: !s.muted }; })}
          onSelectEdition={selectEdition}
          onRouteStep={d => setState(s => ({ ...s, routeIdx: (s.routeIdx + MISSIONS.length + d) % MISSIONS.length }))}
          onPreview={() => setState(s => ({ ...s, screen: 'preview' }))}
        />
      )}

      {state.screen === 'metro_showroom' && (
        <MetroShowroom
          selectedLineId={selectedLineId}
          onSelectLine={setSelectedLineId}
          onDriveMetro={line => {
            initAudio();
            requestLandscapeFullscreen();
            setDismissRotate(false);
            setTrainMode('metro');
            setSelectedLineId(line.id);
            updateTrainCtrl({ throttle: 0, brake: 0, reverser: 'FWD', doorOpen: false, pantoUp: true, eBrake: false, autoDrive: false, targetTrack: 0 });
            setTrainCam('chase');
            setState(s => ({ ...s, screen: 'train_drive' }));
          }}
          onBack={() => setState(s => ({ ...s, screen: 'start' }))}
        />
      )}

      {state.screen === 'rail_showroom' && (
        <RailwayShowroom
          selectedTrainId={selectedTrainId}
          selectedRouteId={selectedRouteId}
          onSelectTrain={setSelectedTrainId}
          onSelectRoute={setSelectedRouteId}
          onStartJourney={(tr, rt) => {
            initAudio();
            requestLandscapeFullscreen();
            setDismissRotate(false);
            setTrainMode('rail');
            setSelectedTrainId(tr.id);
            setSelectedRouteId(rt.id);
            updateTrainCtrl({ throttle: 0, brake: 0, reverser: 'FWD', doorOpen: false, pantoUp: true, eBrake: false, autoDrive: false, targetTrack: 0 });
            setTrainCam('chase');
            setState(s => ({ ...s, screen: 'train_drive' }));
          }}
          onBack={() => setState(s => ({ ...s, screen: 'start' }))}
        />
      )}

      {isTrainDriving && (
        <TrainHUD
          mode={trainMode}
          lineOrRoute={trainMode === 'metro' ? activeLine : activeRailRoute}
          trainSpec={trainMode === 'metro' ? null : activeTrainSpec}
          ctrl={trainCtrl}
          keysRef={trainKeysRef}
          tel={trainTel}
          camMode={trainCam}
          onCtrl={updateTrainCtrl}
          onCam={setTrainCam}
          onHorn={() => { initAudio(); trainCtrlRef.current.hornTrigger = true; }}
          onExit={() => setState(s => ({ ...s, screen: trainMode === 'metro' ? 'metro_showroom' : 'rail_showroom' }))}
        />
      )}

      {state.screen === 'preview' && (
        <button className="btn btn-primary exit-preview-btn" onClick={() => setState(s => ({ ...s, screen: 'start' }))}>&#8592; Back to Menu</button>
      )}

      {state.screen === 'garage' && (
        <GarageOverlay
          state={state}
          career={career}
          thumbs={thumbs}
          onSelectEdition={selectEdition}
          onBuyVehicle={handleBuyVehicle}
          onPaint={hex => setState(s => ({ ...s, paintHex: hex }))}
          onView={v => setState(s => ({ ...s, garageView: v, garageSpin: false }))}
          onToggleSpin={() => setState(s => ({ ...s, garageSpin: !s.garageSpin }))}
          onOpenSeats={() => setState(s => ({ ...s, screen: 'seat', prevScreen: 'garage' }))}
          onToggleTime={() => setState(s => ({ ...s, timeMode: s.timeMode === 'day' ? 'sunset' : 'day' }))}
          onDrive={() => { initAudio(); setState(s => ({ ...s, screen: 'playing', resetKey: s.resetKey + 1 })); }}
          onBack={() => setState(s => ({ ...s, screen: 'start' }))}
          onLoadGlb={handleLoadGlb}
          onExportGlb={handleExportGlb}
        />
      )}

      {state.screen === 'playing' && (
        <HUD
          state={state}
          tel={tel}
          career={career}
          inputRef={inputRef}
          crashFlash={crashFlash}
          onToggleCam={cycleCamera}
          onSetCam={mode => setState(s => ({ ...s, camMode: mode }))}
          onCycleSeat={cycleSeat}
          onToggleDoor={toggleDoor}
          onTogglePark={togglePark}
          onToggleIndL={toggleIndL}
          onToggleIndR={toggleIndR}
          onToggleHazard={toggleHazard}
          onRefuel={handleRefuel}
          onOpenSeats={() => setState(s => ({ ...s, screen: 'seat', prevScreen: 'playing' }))}
          onOpenGarage={() => setState(s => ({ ...s, screen: 'garage', garageSpin: true }))}
          onOpenRoutes={() => setState(s => ({ ...s, screen: 'routes' }))}
          onToggleMute={() => setState(s => { initAudio(); setMuted(!s.muted); return { ...s, muted: !s.muted }; })}
          onPause={() => setState(s => ({ ...s, screen: 'paused' }))}
        />
      )}

      {state.screen === 'seat' && (
        <SeatModal
          state={state}
          onTheme={id => setState(s => ({ ...s, seatTheme: id }))}
          onLayout={id => setState(s => ({ ...s, seatLayout: id, seatId: id === '4' && s.seatId === 'rearC' ? 'rearL' : s.seatId }))}
          onSeat={id => setState(s => ({ ...s, seatId: id }))}
          onPreviewCabin={() => setState(s => ({ ...s, screen: 'playing', camMode: 'cockpit' }))}
          onDone={() => setState(s => ({ ...s, screen: s.prevScreen || 'start' }))}
        />
      )}

      {state.screen === 'routes' && (
        <RoutesModal
          state={state}
          onPickRoute={idx => { initAudio(); setState(s => ({ ...s, routeIdx: idx, screen: 'playing', resetKey: s.resetKey + 1 })); }}
          onClose={() => setState(s => ({ ...s, screen: 'start' }))}
        />
      )}

      {state.screen === 'settings' && (
        <SettingsModal
          state={state}
          onSet={patch => setState(s => ({ ...s, ...patch }))}
          onClose={() => setState(s => ({ ...s, screen: 'start' }))}
        />
      )}

      {state.screen === 'paused' && (
        <PauseModal
          state={state}
          tel={tel}
          career={career}
          onBuyUpgrade={handleBuyUpgrade}
          onSet={patch => setState(s => ({ ...s, ...patch }))}
          onResume={() => setState(s => ({ ...s, screen: 'playing' }))}
          onRestart={() => setState(s => ({ ...s, screen: 'playing', resetKey: s.resetKey + 1 }))}
          onGarage={() => setState(s => ({ ...s, screen: 'garage', garageSpin: true }))}
          onSeats={() => setState(s => ({ ...s, screen: 'seat', prevScreen: 'paused' }))}
          onPickRoute={idx => { initAudio(); setState(s => ({ ...s, routeIdx: idx, screen: 'playing', resetKey: s.resetKey + 1 })); }}
          onMenu={() => setState(s => ({ ...s, screen: 'start' }))}
        />
      )}

      {state.screen === 'victory' && (
        <VictoryModal
          tel={tel}
          onRestart={() => setState(s => ({ ...s, screen: 'playing', routeIdx: 0, resetKey: s.resetKey + 1 }))}
          onGarage={() => setState(s => ({ ...s, screen: 'garage', garageSpin: true }))}
          onMenu={() => setState(s => ({ ...s, screen: 'start' }))}
        />
      )}

      {/* Auto-Landscape Prompt when phone is held upright during active driving */}
      {!dismissRotate && (state.screen === 'playing' || state.screen === 'train_drive') && (
        <div className="rotate-overlay">
          <div className="rotate-card glass">
            <div style={{ fontSize: 38 }}>&#128241;&#8635;</div>
            <h3>Rotate to Landscape</h3>
            <p>Best driving view ke liye phone ko sideways (landscape) ghumayein!</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button className="cta-amber" style={{ padding: '9px 14px', fontSize: 12, width: 'auto' }} onClick={() => { requestLandscapeFullscreen(); setDismissRotate(true); }}>
                &#8635; Lock Landscape
              </button>
              <button className="btn" style={{ padding: '9px 12px', fontSize: 11 }} onClick={() => setDismissRotate(true)}>
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
