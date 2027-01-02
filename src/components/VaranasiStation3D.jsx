/* =========================================================================
 * BHARAT TRANSPORT SIMULATOR 2027 — 3D Varanasi Junction Railway Station (BSB)
 * Authentic Indo-Saracenic terracotta-red & cream heritage facade, twin dome
 * chhatris, PF 1–4 numbered platforms, 3 ballasted broad-gauge tracks,
 * Vande Bharat + WAP-7 Shiv Ganga Express + passing ICF train, FOB bridges,
 * LED boards, Hindi+English signage, animated passengers, chai stall, autos & bus!
 * Camera modes: Free Orbit | First-Person Platform | Aerial Overview
 * ========================================================================= */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Sky, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { getTextureSet } from '../engine/textures.js';
import { makeAutoRickshaw, makeDelhiTaxi, buildCoachBus, disposeObject3D } from '../engine/carFactory.js';
import { loadGLBStation, loadGLBTrain, loadGLBVehicle, loadGLBPassenger, loadGLBTrackPart } from '../engine/glbHub.js';
import { VEHICLE_EDITIONS } from '../data/catalog.js';

function makeBoard(w, h, bg, border, l1, l2, fg1 = '#111827', fg2 = '#1e293b') {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = border; ctx.lineWidth = 8; ctx.strokeRect(5, 5, w - 10, h - 10);
  ctx.fillStyle = fg1; ctx.textAlign = 'center';
  ctx.font = 'bold 42px Arial'; ctx.fillText(l1, w / 2, h * 0.44);
  ctx.fillStyle = fg2; ctx.font = 'bold 28px Arial'; ctx.fillText(l2, w / 2, h * 0.78);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

const STATION_PRESETS = [
  {
    id: 'bsb', code: 'BSB', en: 'VARANASI JN', hi: 'वाराणसी जंक्शन (कैंट)', zone: 'NORTHERN RAILWAY',
    mainCol: 0xa23d2c, trimCol: 0xfae9c7, canopyCol: 0x1e3a8a,
    trains: ['22436 VANDE BHARAT   PF-1  15:00', '12559 SHIV GANGA     PF-2  22:15', '12562 S. SENANI      PF-3  ON TIME']
  },
  {
    id: 'ndls', code: 'NDLS', en: 'NEW DELHI', hi: 'नई दिल्ली रेलवे स्टेशन', zone: 'NORTHERN RAILWAY',
    mainCol: 0xe2e8f0, trimCol: 0x1e3a8a, canopyCol: 0x0f172a,
    trains: ['22436 VANDE BHARAT   PF-16 06:00', '12952 RAJDHANI EXP   PF-3  16:55', '12002 SHATABDI EXP   PF-1  06:00']
  },
  {
    id: 'csmt', code: 'CSMT', en: 'MUMBAI CSMT', hi: 'छत्रपति शिवाजी टर्मिनस', zone: 'CENTRAL RAILWAY',
    mainCol: 0xb08a56, trimCol: 0xfef3c7, canopyCol: 0x14532d,
    trains: ['22221 RAJDHANI EXP   PF-18 16:00', '12123 DECCAN QUEEN   PF-9  17:10', '22225 VB SOLAPUR     PF-16 16:05']
  },
  {
    id: 'hwh', code: 'HWH', en: 'HOWRAH JN', hi: 'हावड़ा जंक्शन', zone: 'EASTERN RAILWAY',
    mainCol: 0x8b2626, trimCol: 0xfde68a, canopyCol: 0x334155,
    trains: ['12301 RAJDHANI EXP   PF-9  16:50', '22301 VB NJP         PF-6  05:55', '12839 CHENNAI MAIL   PF-21 23:55']
  },
  {
    id: 'mas', code: 'MAS', en: 'CHENNAI CENTRAL', hi: 'चेन्नई सेंट्रल', zone: 'SOUTHERN RAILWAY',
    mainCol: 0xb91c1c, trimCol: 0xffffff, canopyCol: 0x1e293b,
    trains: ['20607 VB MYSURU      PF-2  05:50', '12007 SHATABDI EXP   PF-1  06:00', '12621 TAMIL NADU     PF-5  22:00']
  },
  {
    id: 'pnbe', code: 'PNBE', en: 'PATNA JN', hi: 'पटना जंक्शन', zone: 'EAST CENTRAL RAILWAY',
    mainCol: 0xf3e8d2, trimCol: 0x9a3412, canopyCol: 0x1e3a8a,
    trains: ['12309 TEJAS RAJDHANI PF-4  19:10', '22348 VB RANCHI      PF-1  07:00', '12393 SAMPOORNA KR.  PF-2  19:25']
  }
];

function makeLedDisplay(st) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#050811'; ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, 504, 184);
  ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 24px monospace';
  ctx.fillText(`${st.code} • ${st.en} DEPARTURES`, 24, 38);
  ctx.fillStyle = '#4ade80'; ctx.font = 'bold 21px monospace';
  ctx.fillText(st.trains[0], 24, 82);
  ctx.fillStyle = '#fde047';
  ctx.fillText(st.trains[1], 24, 122);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText(st.trains[2], 24, 162);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

function RealGLBStationBuilding({ station }) {
  const grpRef = useRef();
  useEffect(() => {
    let cancelled = false;
    let mounted = null;
    loadGLBStation('/models/glb/varanasi_station_connected.glb', {
      keepRealScale: true,
      railAlignY: 0.36,
      hi: station.hi,
      en: station.en,
      code: station.code,
      bg: '#facc15',
      fg: '#111827'
    }).then(st => {
      if (cancelled || !grpRef.current) return;
      mounted = st;
      grpRef.current.add(mounted);
    }).catch(() => {});
    return () => {
      cancelled = true;
      if (mounted && grpRef.current) grpRef.current.remove(mounted);
    };
  }, [station.id, station.hi, station.en, station.code]);
  return <group ref={grpRef} position={[0, 0, 0]} />;
}

function RealStationTrainGLB({ url, position, maxLength = 88 }) {
  const grpRef = useRef();
  useEffect(() => {
    let cancelled = false;
    let mounted = null;
    loadGLBTrain(url, { maxLength, railHeadY: 0.34 }).then(tr => {
      if (cancelled || !grpRef.current) return;
      mounted = tr;
      grpRef.current.add(mounted);
    }).catch(() => {});
    return () => {
      cancelled = true;
      if (mounted && grpRef.current) grpRef.current.remove(mounted);
    };
  }, [url, maxLength]);
  return <group ref={grpRef} position={position} />;
}

function RealForecourtBusGLB({ position }) {
  const grpRef = useRef();
  useEffect(() => {
    let cancelled = false;
    let mounted = null;
    loadGLBVehicle('/models/glb/intercity_bus.glb', 11.4, 0x0c88cc, true).then(b => {
      if (cancelled || !grpRef.current) return;
      mounted = b;
      grpRef.current.add(mounted);
    }).catch(() => {});
    return () => {
      cancelled = true;
      if (mounted && grpRef.current) grpRef.current.remove(mounted);
    };
  }, []);
  return <group ref={grpRef} position={position} rotation={[0, Math.PI, 0]} />;
}

// Train Rake Builder for PF 1 (Vande Bharat), PF 2 (WAP-7 + LHB), PF 3 (ICF Passing)
function StationTrain({ type, position }) {
  const isVande = type === 'vande';
  const isLhb = type === 'lhb';
  const bodyColor = isVande ? 0xf8fafc : isLhb ? 0xc21807 : 0x1d4ed8;
  const stripeColor = isVande ? 0x0284c7 : 0xe2e8f0;
  return (
    <group position={position}>
      {/* Locomotive / Lead Aerodynamic Car */}
      {isVande ? (
        <group position={[0, 0, -46]}>
          <mesh position={[0, 2.35, 0]} castShadow><boxGeometry args={[3.05, 3.3, 18]} /><meshPhysicalMaterial color={bodyColor} roughness={0.22} metalness={0.25} clearcoat={0.9} /></mesh>
          <mesh position={[0, 1.85, -10.8]} rotation={[-Math.PI / 2, Math.PI / 4, 0]}><coneGeometry args={[1.82, 4.0, 4]} /><meshPhysicalMaterial color={bodyColor} roughness={0.22} clearcoat={0.9} /></mesh>
          <mesh position={[0, 1.9, 0]}><boxGeometry args={[3.1, 0.56, 18.1]} /><meshStandardMaterial color={stripeColor} /></mesh>
          <mesh position={[0, 2.9, -9.05]}><boxGeometry args={[2.55, 0.95, 0.14]} /><meshPhysicalMaterial color={0x0b1623} roughness={0.06} metalness={0.7} /></mesh>
        </group>
      ) : (
        <group position={[0, 0, -46]}>
          <mesh position={[0, 2.65, 0]} castShadow><boxGeometry args={[3.02, 3.05, 16.5]} /><meshPhysicalMaterial color={isLhb ? 0xf1f5f9 : 0x1e3a8a} roughness={0.28} metalness={0.35} clearcoat={0.7} /></mesh>
          <mesh position={[0, 2.15, 0]}><boxGeometry args={[3.06, 0.65, 16.6]} /><meshStandardMaterial color={isLhb ? 0xc21807 : 0xfacc15} /></mesh>
          <mesh position={[0, 5.2, 2.0]}><boxGeometry args={[1.4, 2.1, 0.9]} /><meshStandardMaterial color="#334155" metalness={0.75} /></mesh>
          <mesh position={[0, 6.25, 2.0]}><boxGeometry args={[2.1, 0.12, 0.18]} /><meshBasicMaterial color="#facc15" /></mesh>
          <mesh position={[0, 3.8, -8.35]}><sphereGeometry args={[0.28, 10, 10]} /><meshBasicMaterial color="#fff8dc" /></mesh>
        </group>
      )}
      {/* 5 Coupled Coaches */}
      {[0, 1, 2, 3, 4].map(i => (
        <group key={i} position={[0, 0, -27 + i * 18]}>
          <mesh position={[0, 0.82, 0]}><boxGeometry args={[2.9, 0.6, 16.8]} /><meshStandardMaterial color="#1f2937" /></mesh>
          <mesh position={[0, 2.55, 0]} castShadow><boxGeometry args={[2.98, 2.9, 16.6]} /><meshPhysicalMaterial color={bodyColor} roughness={0.28} metalness={0.28} clearcoat={0.7} /></mesh>
          <mesh position={[0, 2.75, 0]}><boxGeometry args={[3.02, 0.92, 16.64]} /><meshStandardMaterial color={isVande ? 0x0b1623 : stripeColor} /></mesh>
          <mesh position={[0, 4.18, 0]}><boxGeometry args={[2.82, 0.34, 16.6]} /><meshStandardMaterial color="#cbd5e1" metalness={0.7} /></mesh>
        </group>
      ))}
    </group>
  );
}

function VaranasiWorld({ camPreset, station }) {
  const { camera } = useThree();
  const tex = useMemo(() => getTextureSet(), []);
  const sleeperRef = useRef();
  const crowdRef = useRef();
  const actorsRef = useRef([]);
  const passTrainRef = useRef();
  const ctrlRef = useRef();

  const bsbBoard = useMemo(() => makeBoard(512, 148, '#facc15', '#111827', station.hi, `${station.en}  •  ${station.code}`), [station]);
  const facadeSign = useMemo(() => makeBoard(640, 140, '#7c2d12', '#fde047', station.hi, `${station.en} • ${station.code}`, '#ffffff', '#fde047'), [station]);
  const chaiBoard = useMemo(() => makeBoard(384, 112, '#b45309', '#fde68a', 'बनारसी चाय & समोसा', 'RAILWAY FOOD STALL', '#fff', '#fef08a'), []);
  const ledTex = useMemo(() => makeLedDisplay(station), [station]);
  const pfSigns = useMemo(() => ['PF 1', 'PF 2', 'PF 3', 'PF 4'].map(p => makeBoard(160, 110, '#0f172a', '#fbbf24', p, 'प्लेटफ़ॉर्म', '#fbbf24', '#fff')), []);

  // Real GLB PSC concrete sleepers + I-beam rails across all 3 tracks!
  useEffect(() => {
    const g = sleeperRef.current;
    if (!g) return;
    let cancelled = false;
    const dm = new THREE.Object3D();
    const txs = [6, 15, 29];
    loadGLBTrackPart('/models/glb/tracks/concrete_sleeper_psc.glb').then(parts => {
      if (cancelled) return;
      parts.forEach(part => {
        const inst = new THREE.InstancedMesh(part.geometry, part.material, 120 * txs.length);
        let idx = 0;
        txs.forEach(tx => {
          for (let i = 0; i < 120; i++) {
            dm.position.set(tx, 0.04, -98 + i * 1.65);
            dm.rotation.set(0, 0, 0);
            dm.scale.set(1, 1, 1);
            dm.updateMatrix();
            inst.setMatrixAt(idx++, dm.matrix);
          }
        });
        inst.instanceMatrix.needsUpdate = true;
        inst.userData = { sharedCache: true };
        g.add(inst);
      });
    }).catch(() => {});
    loadGLBTrackPart('/models/glb/tracks/rail.glb').then(parts => {
      if (cancelled) return;
      parts.forEach(part => {
        txs.forEach(tx => {
          [-0.84, 0.84].forEach(rx => {
            const r = new THREE.Mesh(part.geometry, part.material);
            r.position.set(tx + rx, 0.22, 0);
            r.scale.set(1, 1, 110);
            r.userData = { sharedCache: true };
            g.add(r);
          });
        });
      });
    }).catch(() => {});
    return () => { cancelled = true; while (g.children.length) g.remove(g.children[0]); };
  }, []);

  // Populate animated passengers, vendors, autos, taxi & coach bus on forecourt!
  useEffect(() => {
    const g = crowdRef.current; if (!g) return;
    const palette = [0xe11d48, 0x2563eb, 0x16a34a, 0xf59e0b, 0x7c3aed, 0xea580c, 0x0ea5e9];
    let cancelled = false;
    const actors = [];
    for (let i = 0; i < 18; i++) {
      const onPF1 = i < 10;
      const onPF2 = i >= 10 && i < 15;
      const px = onPF1 ? (-0.2 + (i % 3) * 1.3) : onPF2 ? (20.8 + (i % 2) * 1.4) : (-22 + (i - 15) * 4.5);
      const pz = onPF1 ? (-42 + i * 9) : onPF2 ? (-30 + (i - 10) * 14) : (-12 + (i - 15) * 10);
      loadGLBPassenger(i, { outfitHex: palette[i % palette.length] }).then(p => {
        if (cancelled) return;
        p.position.set(px, (onPF1 || onPF2) ? 1.25 : 0.08, pz);
        g.add(p);
        actors.push({ mesh: p, baseZ: pz, dir: i % 2 === 0 ? 1 : -1, spd: 0.9 + (i % 4) * 0.25, moving: i % 3 !== 0, phase: i * 1.1 });
      }).catch(() => {});
    }
    actorsRef.current = actors;

    // Forecourt Indian Autos & Delhi/UP Taxi (real GLB coach bus mounted separately below!)
    const a1 = makeAutoRickshaw(); a1.position.set(-28, 0.08, -16); a1.rotation.y = Math.PI / 2; g.add(a1);
    const a2 = makeAutoRickshaw(); a2.position.set(-28, 0.08, -9); a2.rotation.y = Math.PI / 2; g.add(a2);
    const t1 = makeDelhiTaxi(); t1.position.set(-28, 0.08, 4); t1.rotation.y = Math.PI / 2; g.add(t1);

    return () => { cancelled = true; actorsRef.current = []; while (g.children.length) { const c = g.children[0]; g.remove(c); disposeObject3D(c); } };
  }, []);

  // Camera presets
  useEffect(() => {
    if (camPreset === 'fp') {
      camera.position.set(1.2, 2.95, 28);
      if (ctrlRef.current) { ctrlRef.current.target.set(6, 2.4, -22); ctrlRef.current.update(); }
    } else if (camPreset === 'aerial') {
      camera.position.set(-68, 56, 78);
      if (ctrlRef.current) { ctrlRef.current.target.set(6, 4, -4); ctrlRef.current.update(); }
    } else {
      camera.position.set(-48, 22, 54);
      if (ctrlRef.current) { ctrlRef.current.target.set(-2, 6, 0); ctrlRef.current.update(); }
    }
  }, [camPreset, camera]);

  useFrame((state, rawDt) => {
    const dt = Math.min(0.05, rawDt);
    const t = state.clock.elapsedTime;
    actorsRef.current.forEach(a => {
      if (!a.moving) return;
      a.mesh.position.z += a.dir * a.spd * dt;
      if (a.mesh.position.z > 44) a.dir = -1;
      if (a.mesh.position.z < -44) a.dir = 1;
      a.mesh.rotation.y = a.dir > 0 ? 0 : Math.PI;
      const swing = Math.sin(t * 7 + a.phase) * 0.42;
      const { legL, legR, armL, armR } = a.mesh.userData || {};
      if (legL) { legL.rotation.x = swing; legR.rotation.x = -swing; armL.rotation.x = -swing * 0.6; armR.rotation.x = swing * 0.6; }
    });
    if (passTrainRef.current) {
      passTrainRef.current.position.z -= 12 * dt;
      if (passTrainRef.current.position.z < -180) passTrainRef.current.position.z = 160;
    }
  });

  const redBrick = useMemo(() => new THREE.MeshStandardMaterial({ color: station.mainCol, roughness: 0.85 }), [station]);
  const creamMat = useMemo(() => new THREE.MeshStandardMaterial({ color: station.trimCol, roughness: 0.82 }), [station]);
  const platMat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex.concrete, color: 0xc2c5c8, roughness: 0.88 }), [tex]);

  return (
    <group>
      {/* Surrounding City Ground & Approach Forecourt Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[520, 520]} />
        <meshStandardMaterial map={tex.grass} roughness={0.96} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-36, 0.02, 0]} receiveShadow>
        <planeGeometry args={[36, 200]} />
        <meshStandardMaterial map={tex.asphalt} roughness={0.9} />
      </mesh>

      {/* ============ REAL UPLOADED 3D STATION GLB (dynamically renamed per station!) ============ */}
      <RealGLBStationBuilding station={station} />
      <RealForecourtBusGLB position={[-52, 0.08, 22]} />
      {/* Illuminated Digital Departure LED Board on Forecourt */}
      <mesh position={[-42, 3.8, 18]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[12.5, 4.6]} />
        <meshBasicMaterial map={ledTex} />
      </mesh>

      {/* ============ PLATFORMS 1, 2, 3, 4 & NUMBER BOARDS ============ */}
      {[
        { x: -1.5, w: 9.2, pfIdx: 0 },
        { x: 22.0, w: 9.6, pfIdx: 1 },
        { x: 36.2, w: 8.6, pfIdx: 3 }
      ].map((pf, i) => (
        <group key={i} position={[pf.x, 0, 0]}>
          <mesh position={[0, 0.62, 0]} receiveShadow castShadow><boxGeometry args={[pf.w, 1.24, 150]} /><primitive object={platMat} attach="material" /></mesh>
          <mesh position={[pf.w / 2 - 0.3, 1.26, 0]}><boxGeometry args={[0.45, 0.05, 150]} /><meshStandardMaterial color="#facc15" /></mesh>
          {/* Corrugated Steel Platform Shelter Canopy */}
          <mesh position={[0, 5.2, 0]} castShadow><boxGeometry args={[pf.w * 0.86, 0.3, 118]} /><meshStandardMaterial color={station.canopyCol} metalness={0.45} /></mesh>
          {/* Classic Yellow Hindi+English BSB Name Boards */}
          {[-38, 38].map(bz => (
            <mesh key={bz} position={[0, 3.1, bz]} rotation={[0, Math.PI / 2, 0]}>
              <boxGeometry args={[8.5, 2.4, 0.22]} />
              <meshBasicMaterial map={bsbBoard} />
            </mesh>
          ))}
          {/* Platform Number Signage */}
          <mesh position={[0, 4.4, 0]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[3.2, 2.2, 0.16]} />
            <meshBasicMaterial map={pfSigns[pf.pfIdx]} />
          </mesh>
          {/* Stainless Platform Benches */}
          {[-22, 0, 22].map(bz => (
            <mesh key={bz} position={[-1.2, 1.65, bz]}><boxGeometry args={[0.9, 0.72, 3.2]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} /></mesh>
          ))}
        </group>
      ))}

      {/* Banarasi Chai & Samosa Food Stall on PF 1 */}
      <group position={[-2.2, 1.24, -14]}>
        <mesh position={[0, 1.45, 0]}><boxGeometry args={[3.2, 2.9, 6.2]} /><meshStandardMaterial color="#fef3c7" /></mesh>
        <mesh position={[1.65, 2.4, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[5.8, 1.6]} /><meshBasicMaterial map={chaiBoard} /></mesh>
      </group>

      {/* Two Steel Foot Overbridges (FOB) spanning across ALL 4 Platforms! */}
      {[-34, 28].map(fz => (
        <group key={fz} position={[16, 0, fz]}>
          <mesh position={[0, 8.2, 0]} castShadow><boxGeometry args={[48, 0.65, 4.4]} /><meshStandardMaterial color="#cbd5e1" metalness={0.6} /></mesh>
          {[-20, 4, 22].map(px => (
            <mesh key={px} position={[px, 4.1, 0]}><boxGeometry args={[1.1, 8.2, 4.0]} /><meshStandardMaterial color="#475569" /></mesh>
          ))}
        </group>
      ))}

      {/* ============ 3 REAL GLB BROAD-GAUGE TRACKS (PSC Sleepers + I-Beam Rails) ============ */}
      <mesh position={[17.5, 0.02, 0]} receiveShadow>
        <boxGeometry args={[34, 0.12, 220]} />
        <meshStandardMaterial map={tex.ballast} bumpMap={tex.ballastBump} bumpScale={0.14} roughness={0.96} />
      </mesh>
      <group ref={sleeperRef} />
      {[6, 15, 29].map(tx => (
        <mesh key={tx} position={[tx, 7.2, 0]}><boxGeometry args={[0.06, 0.06, 220]} /><meshBasicMaterial color="#1f2937" /></mesh>
      ))}

      {/* ============ REAL GLB PARKED & PASSING INDIAN RAILWAYS TRAINS ============ */}
      <RealStationTrainGLB url="/models/glb/trains/vande_bharat_train.glb" position={[6, 0, 4]} maxLength={74} />
      <RealStationTrainGLB url="/models/glb/trains/wap7_lhb_full_rake.glb" position={[15, 0, 12]} maxLength={96} />
      <group ref={passTrainRef} position={[29, 0, 45]}>
        <RealStationTrainGLB url="/models/glb/trains/icf_wap4_full_rake.glb" position={[0, 0, 0]} maxLength={96} />
      </group>

      {/* Animated Passengers, Vendors, Auto-Rickshaws, Taxi & Coach Bus */}
      <group ref={crowdRef} />

      <OrbitControls ref={ctrlRef} maxDistance={160} maxPolarAngle={Math.PI / 2.04} />
    </group>
  );
}

export default function VaranasiStation3D({ onBack }) {
  const [camPreset, setCamPreset] = useState('orbit');
  const [isSunset, setIsSunset] = useState(false);
  const [stationId, setStationId] = useState('bsb');
  const station = STATION_PRESETS.find(s => s.id === stationId) || STATION_PRESETS[0];

  return (
    <div className="canvas-wrap" style={{ zIndex: 40 }}>
      <Canvas shadows camera={{ fov: 50, near: 0.2, far: 1200, position: [-48, 22, 54] }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}>
        <ambientLight intensity={0.5} />
        <hemisphereLight args={[isSunset ? 0xf4b082 : 0x9ec9f5, 0x5c5346, 0.92]} />
        <directionalLight castShadow position={isSunset ? [-120, 48, -90] : [110, 140, 90]} intensity={2.1} shadow-mapSize={[2048, 2048]} />
        <Environment preset={isSunset ? 'sunset' : 'city'} />
        <Sky sunPosition={isSunset ? [-120, 14, -90] : [110, 80, 90]} />
        <fogExp2 attach="fog" args={[isSunset ? '#d99b6c' : '#c9dceb', 0.0022]} />
        <VaranasiWorld camPreset={camPreset} station={station} />
      </Canvas>

      {/* Floating Station Explorer HUD with 6-Station Switcher! */}
      <div className="hud" style={{ zIndex: 45 }}>
        <div className="gps-card glass" style={{ borderLeft: '4px solid #f59e0b' }}>
          <div className="gps-body">
            <div className="gps-eyebrow">3D STATION SHOWCASE &bull; {station.zone}</div>
            <div className="gps-title">
              <span>{station.hi} ({station.code})</span>
            </div>
            <div className="gps-meta">
              <span>PF 1–4</span>
              <span>Vande Bharat • Express • ICF</span>
            </div>
          </div>
        </div>

        <div className="hud-right-col">
          <div className="hud-right-top">
            <button className={`icon-btn ${camPreset === 'orbit' ? 'cam-active' : ''}`} onClick={() => setCamPreset('orbit')}>FREE ORBIT</button>
            <button className={`icon-btn ${camPreset === 'fp' ? 'cam-active' : ''}`} onClick={() => setCamPreset('fp')}>PLATFORM FP</button>
            <button className={`icon-btn ${camPreset === 'aerial' ? 'cam-active' : ''}`} onClick={() => setCamPreset('aerial')}>AERIAL</button>
            <button className="icon-btn" onClick={() => setIsSunset(s => !s)}>{isSunset ? '☀ DAY' : '🌅 SUNSET'}</button>
            <button className="icon-btn" onClick={onBack}>&#8592; Menu</button>
          </div>
          <div className="next-stop-pill glass" style={{ display: 'flex', gap: 5, pointerEvents: 'auto' }}>
            {STATION_PRESETS.map(st => (
              <button
                key={st.id}
                className={`seg-btn ${stationId === st.id ? 'active' : ''}`}
                onClick={() => setStationId(st.id)}
              >
                {st.code}
              </button>
            ))}
          </div>
        </div>

        <div className="key-hints glass">
          <span><b>Drag</b> Rotate</span>
          <span><b>Scroll</b> Zoom</span>
          <span><b>Right-Drag</b> Pan</span>
          <span>{station.en} • {station.code}</span>
        </div>
      </div>
    </div>
  );
}
