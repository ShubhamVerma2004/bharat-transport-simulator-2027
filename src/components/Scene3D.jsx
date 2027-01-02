/* =========================================================================
 * React Three Fiber 3D World — Delhi NCR Drive 2027
 * Solid Vehicle-to-Vehicle Collisions, Cars + Coach Buses Traffic AI,
 * Synchronized Chauraha Traffic Signals, 3D Route GPS Arches & Crash FX
 * ========================================================================= */
import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Sky, ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import {
  WORLD, MISSIONS, BUILDINGS, SEAT_POSITIONS, VEHICLE_EDITIONS, SEAT_LAYOUTS,
  clamp, lerp, wrapAngle, dist2, underpassY, flyoverX, flyoverY, sampleRoadDeck, getZoneInfo
} from '../data/catalog.js';
import { getTextureSet } from '../engine/textures.js';
import { buildSculptedVehicle, buildCoachBus, makeCar, makeAutoRickshaw, makeDelhiTaxi, makeCargoTruck, disposeObject3D } from '../engine/carFactory.js';
import { loadGLBVehicle, loadGLBTrain } from '../engine/glbHub.js';
import { updateEngineAudio, updateVehicleLoop, stopAllLoops, playClick, playCrash, playChime, getAudioBlinkTick, setAudioBlinkTick } from '../engine/audio.js';
import { BUS_STOPS, FUEL_STATIONS, TAXI_STANDS, createPassengerForStop } from '../data/transit.js';
import { RAILWAY } from '../data/railway.js';
import TransitWorld from './TransitWorld.jsx';
import IndianRailwayAndLife from './IndianRailwayAndLife.jsx';

// Shared solid road center dividers (leaving clean gap for Railway Level Crossing at z = 254!)
const DIVIDERS = [
  { x: 0, z: 158, halfW: 0.55, halfL: 48 },   // South Expressway median (z: 110..206)
  { x: 0, z: 237, halfW: 0.55, halfL: 7 },    // Approach north of railway crossing
  { x: 0, z: 296, halfW: 0.55, halfL: 28 },   // South of railway crossing
  { x: 0, z: -214, halfW: 0.55, halfL: 36 },  // North approach median
  { x: 0, z: -362, halfW: 0.55, halfL: 32 }   // Far North median
];

// Synchronized 3-phase Indian Chauraha Signal definitions
const SIGNAL_DEFS = [
  { id: 'central', name: 'Cyber City Chauraha', x: 0, z: WORLD.MID_Z, offset: 0, stopNS: 15, stopEW: 16 },
  { id: 'south', name: 'Noida Link Chauraha', x: 0, z: WORLD.SOUTH_Z, offset: 14, stopNS: 16, stopEW: 16 },
  { id: 'east_mid', name: 'Horizon Plaza Junction', x: WORLD.EAST_X, z: WORLD.MID_Z, offset: 8, stopNS: 14, stopEW: 14 },
  { id: 'se', name: 'SE Expressway Junction', x: WORLD.EAST_X, z: WORLD.SOUTH_Z, offset: 22, stopNS: 14, stopEW: 14 },
  { id: 'west_north', name: 'West Ring Junction', x: WORLD.WEST_X, z: WORLD.NORTH_Z, offset: 5, stopNS: 14, stopEW: 14 }
];
const CYCLE_LEN = 38; // 16s NS Green + 3s Yellow + 16s EW Green + 3s Yellow

function getSignalPhase(t, offset) {
  const ct = ((t + offset) % CYCLE_LEN + CYCLE_LEN) % CYCLE_LEN;
  if (ct < 16) return { ns: 'G', ew: 'R', nsLeft: Math.ceil(16 - ct), ewLeft: Math.ceil(19 - ct) };
  if (ct < 19) return { ns: 'Y', ew: 'R', nsLeft: Math.ceil(19 - ct), ewLeft: Math.ceil(19 - ct) };
  if (ct < 35) return { ns: 'R', ew: 'G', nsLeft: Math.ceil(38 - ct), ewLeft: Math.ceil(35 - ct) };
  return { ns: 'R', ew: 'Y', nsLeft: Math.ceil(38 - ct), ewLeft: Math.ceil(38 - ct) };
}

function makeRoadsideSignTex(title, sub, bg = '#eab308', fg = '#111827') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = fg; ctx.lineWidth = 8; ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = fg; ctx.font = '900 44px Arial'; ctx.textAlign = 'center';
  ctx.fillText(title, 256, 60);
  ctx.font = '700 24px Arial'; ctx.fillText(sub, 256, 98);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

function AravalliHills() {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const hSegs = 96, hRings = 4, pos = [], col = [], idx = [];
    const cLow = new THREE.Color(0x4f613b), cMid = new THREE.Color(0x7c765a), cTop = new THREE.Color(0x9a9688);
    for (let r = 0; r < hRings; r++) {
      const rad = lerp(420, 860, r / (hRings - 1));
      for (let i = 0; i <= hSegs; i++) {
        const a = (i / hSegs) * Math.PI * 2;
        const ridge = r === 0 ? 0 : (Math.sin(a * 5 + 0.4) * 18 + Math.cos(a * 11 - 0.8) * 12 + Math.sin(a * 23) * 6 + 22) * (r / (hRings - 1));
        const y = Math.max(-1, ridge * (r === hRings - 1 ? 1.15 : 0.72));
        pos.push(Math.cos(a) * rad, y, Math.sin(a) * rad);
        const c = new THREE.Color().copy(cLow).lerp(cMid, clamp(y / 28, 0, 1)).lerp(cTop, clamp((y - 24) / 28, 0, 1));
        col.push(c.r, c.g, c.b);
      }
    }
    const st = hSegs + 1;
    for (let r = 0; r < hRings - 1; r++) for (let i = 0; i < hSegs; i++) {
      const a = r * st + i, b = a + 1, c = a + st, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial vertexColors roughness={0.96} side={THREE.DoubleSide} />
    </mesh>
  );
}

function DelhiNCRWorld({ tex, signalsRef }) {
  const worldRef = useRef();
  const uTime = useMemo(() => ({ value: 0 }), []);
  const trainsRef = useRef([]);
  const sigMeshesRef = useRef([]);

  useEffect(() => {
    const grp = worldRef.current;
    if (!grp) return;

    const addRoad = (x, z, w, l, y = 0.02, alongZ = true) => {
      const rep = Math.max(1, l / 24);
      const t = tex.road4.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, rep);
      const g = new THREE.PlaneGeometry(w, l); g.rotateX(-Math.PI / 2); if (!alongZ) g.rotateY(Math.PI / 2);
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, bumpMap: tex.asphaltBump, bumpScale: 0.04, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -1 }));
      m.position.set(x, y, z); m.receiveShadow = true; grp.add(m);
    };

    const gMat = new THREE.MeshStandardMaterial({ map: tex.grass, roughness: 0.96 });
    const rect = (x0, x1, z0, z1) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), gMat);
      m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, -0.02, (z0 + z1) / 2); m.receiveShadow = true; grp.add(m);
    };
    rect(-750, -9.2, -750, 750); rect(9.2, 750, -750, 750); rect(-9.2, 9.2, 108, 750); rect(-9.2, 9.2, -750, -178);

    // Expressways & Arterials
    addRoad(0, 229, 26, 242, 0.015, true); addRoad(0, -224, 24, 92, 0.015, true); addRoad(0, -345, 22, 110, 0.015, true);
    addRoad(-21, -25, 11.4, 340, 0.018, true); addRoad(21, -25, 11.4, 340, 0.018, true);
    addRoad(0, WORLD.MID_Z, 22, 460, 0.022, false); addRoad(0, WORLD.SOUTH_Z, 22, 460, 0.02, false); addRoad(0, WORLD.NORTH_Z, 22, 460, 0.02, false);
    addRoad(WORLD.WEST_X, -35, 20, 520, 0.018, true); addRoad(WORLD.EAST_X, -35, 20, 520, 0.018, true);

    const concreteMat = new THREE.MeshStandardMaterial({ map: tex.concrete, roughness: 0.86 });
    const hazardMat = new THREE.MeshStandardMaterial({ map: tex.hazard, roughness: 0.78 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xbac3cd, roughness: 0.32, metalness: 0.8 });
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.5, metalness: 0.7 });

    // Authentic Indian Roadside Shops (Tyre Service / Dhaba along South Service area)
    const shopSignTex = makeRoadsideSignTex('TYRE SERVICE & PUNCTURE', 'WHEEL ALIGNMENT • 24x7 SERVICE CENTER', '#facc15', '#0f172a');
    const shop = new THREE.Group();
    const sBody = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 8.5), new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.88 }));
    sBody.position.y = 3.1; sBody.castShadow = true; sBody.receiveShadow = true; shop.add(sBody);
    const sBay = new THREE.Mesh(new THREE.BoxGeometry(12, 3.6, 0.4), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }));
    sBay.position.set(0, 1.8, 4.26); shop.add(sBay);
    const sBanner = new THREE.Mesh(new THREE.PlaneGeometry(15.6, 2.0), new THREE.MeshBasicMaterial({ map: shopSignTex }));
    sBanner.position.set(0, 5.0, 4.32); shop.add(sBanner);
    shop.position.set(27, 0, 162); shop.rotation.y = -Math.PI / 2; grp.add(shop);

    const dhabaTex = makeRoadsideSignTex('NCR HIGHWAY DHABA', 'TEA • PARATHA • CLEAN RESTROOMS', '#ea580c', '#fff7ed');
    const dhaba = new THREE.Group();
    const dBody = new THREE.Mesh(new THREE.BoxGeometry(14, 5.4, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.9 }));
    dBody.position.y = 2.7; dBody.castShadow = true; dhaba.add(dBody);
    const dBanner = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 1.9), new THREE.MeshBasicMaterial({ map: dhabaTex }));
    dBanner.position.set(0, 4.4, 4.08); dhaba.add(dBanner);
    dhaba.position.set(-28, 0, 152); dhaba.rotation.y = Math.PI / 2; grp.add(dhaba);

    // Sculpted NHAI-style Concrete Jersey Barriers (Solid Colliders + Hazard End Caps!)
    const js = new THREE.Shape();
    js.moveTo(-0.46, 0); js.lineTo(0.46, 0); js.lineTo(0.46, 0.24); js.lineTo(0.24, 0.44);
    js.lineTo(0.16, 0.96); js.lineTo(-0.16, 0.96); js.lineTo(-0.24, 0.44); js.lineTo(-0.46, 0.24); js.closePath();
    DIVIDERS.forEach(dv => {
      const ml = dv.halfL * 2;
      const jg = new THREE.ExtrudeGeometry(js, { depth: ml, bevelEnabled: false }); jg.translate(0, 0, -ml / 2);
      const jm = new THREE.Mesh(jg, concreteMat); jm.position.set(dv.x, 0.02, dv.z); jm.castShadow = true; jm.receiveShadow = true; grp.add(jm);
      [-1, 1].forEach(s => {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.98, 0.8), hazardMat);
        cap.position.set(dv.x, 0.5, dv.z + s * (dv.halfL + 0.2)); grp.add(cap);
      });
    });

    // Underpass
    const hw = WORLD.UNDERPASS_HALF_W, segs = 40, rp = [], ru = [], ri = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, z = lerp(WORLD.UP_S_TOP, WORLD.UP_N_TOP, t), y = underpassY(z);
      rp.push(-hw, y + 0.02, z, hw, y + 0.02, z); ru.push(0, t * 14, 1, t * 14);
      if (i < segs) { const b = i * 2; ri.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    }
    const rG = new THREE.BufferGeometry(); rG.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rG.setAttribute('uv', new THREE.Float32BufferAttribute(ru, 2)); rG.setIndex(ri); rG.computeVertexNormals();
    grp.add(new THREE.Mesh(rG, new THREE.MeshStandardMaterial({ map: tex.road4, roughness: 0.85, side: THREE.DoubleSide })));
    const tL = WORLD.UP_S_BOT - WORLD.UP_N_BOT, tZ = (WORLD.UP_S_BOT + WORLD.UP_N_BOT) / 2;
    const roof = new THREE.Mesh(new THREE.BoxGeometry((hw + 6.4) * 2, 0.68, tL), concreteMat); roof.position.set(0, -0.34, tZ); roof.receiveShadow = true; grp.add(roof);
    [-1, 1].forEach(s => {
      const kb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, tL), hazardMat); kb.position.set(s * (hw - 0.3), WORLD.UNDERPASS_DEPTH + 0.26, tZ); grp.add(kb);
      // Retaining walls inside tunnel
      const wl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.8, tL), concreteMat); wl.position.set(s * (hw + 0.22), WORLD.UNDERPASS_DEPTH + 2.9, tZ); grp.add(wl);
    });
    // Tunnel ceiling strip lights
    for (let z = WORLD.UP_S_BOT - 8; z > WORLD.UP_N_BOT + 6; z -= 18) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.65), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
      strip.position.set(0, -0.72, z); grp.add(strip);
    }
    const portalSign = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.2), new THREE.MeshBasicMaterial({ map: tex.hwySign('UNDERPASS', 'CYBER CITY • 60', '↓'), side: THREE.DoubleSide }));
    portalSign.position.set(0, 1.75, WORLD.UP_S_BOT + 0.95); grp.add(portalSign);

    // Curved Elevated Flyover
    const fhw = WORLD.FLY_HALF_W, fs = 56, tp = [], tu = [], ti = [];
    for (let i = 0; i <= fs; i++) {
      const t = i / fs, z = lerp(WORLD.FLY_S_BOT, WORLD.FLY_N_BOT, t), cx = flyoverX(z), y = flyoverY(z);
      tp.push(cx - fhw, y + 0.04, z, cx + fhw, y + 0.04, z); tu.push(0, t * 20, 1, t * 20);
      if (i < fs) { const b = i * 2; ti.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    }
    const fG = new THREE.BufferGeometry(); fG.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); fG.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2)); fG.setIndex(ti); fG.computeVertexNormals();
    grp.add(new THREE.Mesh(fG, new THREE.MeshStandardMaterial({ map: tex.road4, roughness: 0.85, side: THREE.DoubleSide })));
    [148, 118, 86, 52, 16, -18, -62, -96, -132, -168, -202].forEach(z => {
      const cx = flyoverX(z), y = flyoverY(z); if (y < 1.8) return;
      const bm = new THREE.Mesh(new THREE.BoxGeometry(fhw * 2 + 1.8, 1.1, 2.2), concreteMat); bm.position.set(cx, y - 0.9, z); grp.add(bm);
      [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, y - 0.8, 10), concreteMat); p.position.set(cx + s * (fhw + 0.35), (y - 0.8) / 2, z); p.castShadow = true; grp.add(p); });
    });
    // Flyover side concrete guardrails
    for (let i = 0; i < fs; i++) {
      const z0 = lerp(WORLD.FLY_S_BOT, WORLD.FLY_N_BOT, i / fs), z1 = lerp(WORLD.FLY_S_BOT, WORLD.FLY_N_BOT, (i + 1) / fs);
      const y0 = flyoverY(z0), y1 = flyoverY(z1);
      if (y0 < 0.8 && y1 < 0.8) continue;
      [-1, 1].forEach(s => {
        const g = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.95, Math.abs(z1 - z0) + 0.4), concreteMat);
        g.position.set((flyoverX(z0) + flyoverX(z1)) * 0.5 + s * (fhw - 0.15), (y0 + y1) * 0.5 + 0.48, (z0 + z1) * 0.5);
        grp.add(g);
      });
    }

    // Roundabouts
    [WORLD.RB_GRAND, WORLD.RB_CYBER].forEach(({ x, z, rIn, rOut }) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(rIn - 0.2, rOut + 0.2, 48), new THREE.MeshStandardMaterial({ map: tex.asphalt, roughness: 0.88 }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.025, z); grp.add(ring);
      const curb = new THREE.Mesh(new THREE.CylinderGeometry(rIn, rIn + 0.3, 0.42, 36), hazardMat); curb.position.set(x, 0.21, z); grp.add(curb);
      const turf = new THREE.Mesh(new THREE.CylinderGeometry(rIn - 0.4, rIn - 0.4, 0.48, 36), gMat); turf.position.set(x, 0.24, z); grp.add(turf);
    });

    // Synchronized 3D Traffic Signal Gantries & Zebra Crossings
    const zebraMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.78 });
    const sigEntries = [];
    SIGNAL_DEFS.forEach(sd => {
      // Zebra crossings on approaches
      [[-14, 0], [14, 0]].forEach(([dx]) => {
        for (let k = -8; k <= 8; k += 2.6) {
          const zbar = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.9), zebraMat);
          zbar.rotation.x = -Math.PI / 2; zbar.position.set(sd.x + dx, 0.04, sd.z + k); grp.add(zbar);
        }
      });
      // Signal gantry pole with R/Y/G lamps for NS & EW faces
      const makePole = (px, pz, axis) => {
        const g = new THREE.Group(); g.position.set(px, 0, pz);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 6.2, 8), poleMat); post.position.y = 3.1; g.add(post);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(axis === 'ns' ? 4.8 : 0.22, 0.22, axis === 'ns' ? 0.22 : 4.8), poleMat);
        arm.position.set(axis === 'ns' ? (px < sd.x ? 2.2 : -2.2) : 0, 5.9, axis === 'ns' ? 0 : (pz < sd.z ? 2.2 : -2.2)); g.add(arm);
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.45, 0.42), poleMat);
        box.position.set(arm.position.x, 5.3, arm.position.z); if (axis === 'ew') box.rotation.y = Math.PI / 2; g.add(box);
        const rMat = new THREE.MeshBasicMaterial({ color: 0x3f0d0d });
        const yMat = new THREE.MeshBasicMaterial({ color: 0x3f2e08 });
        const gMatL = new THREE.MeshBasicMaterial({ color: 0x06381e });
        [[0.44, rMat], [0, yMat], [-0.44, gMatL]].forEach(([ly, mat]) => {
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), mat);
          bulb.position.set(box.position.x, 5.3 + ly, box.position.z);
          if (axis === 'ns') bulb.position.z += pz > sd.z ? 0.2 : -0.2;
          else bulb.position.x += px > sd.x ? 0.2 : -0.2;
          g.add(bulb);
        });
        grp.add(g);
        return { rMat, yMat, gMatL, axis };
      };
      sigEntries.push({
        def: sd,
        poles: [
          makePole(sd.x - 12.2, sd.z + 12.5, 'ns'),
          makePole(sd.x + 12.2, sd.z - 12.5, 'ns'),
          makePole(sd.x + 12.5, sd.z + 12.2, 'ew'),
          makePole(sd.x - 12.5, sd.z - 12.2, 'ew')
        ]
      });
    });
    sigMeshesRef.current = sigEntries;

    // Delhi Metro Viaduct with REAL Ballast Gravel, Sleepers, Dual Shiny Steel Rails, Parapets & OHE Portals!
    const mDeckTop = WORLD.METRO_Y + 0.7;
    const mDeck = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.4, 760), concreteMat); mDeck.position.set(WORLD.METRO_X, WORLD.METRO_Y, -10); grp.add(mDeck);
    // Side safety parapets
    [-4.95, 4.95].forEach(px => {
      const par = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.25, 760), concreteMat);
      par.position.set(WORLD.METRO_X + px, mDeckTop + 0.62, -10); grp.add(par);
    });
    // Crushed-granite ballast bed sitting on viaduct
    const mBallast = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.16, 760), new THREE.MeshStandardMaterial({ map: tex.ballast, bumpMap: tex.ballastBump, bumpScale: 0.12, roughness: 0.96 }));
    mBallast.position.set(WORLD.METRO_X, mDeckTop + 0.08, -10); grp.add(mBallast);
    // Instanced concrete sleepers on BOTH viaduct tracks (single draw call!)
    const slGeo = new THREE.BoxGeometry(2.65, 0.11, 0.36);
    const slMat = new THREE.MeshStandardMaterial({ color: 0x595047, roughness: 0.92 });
    const slPerTrack = 240;
    const slInst = new THREE.InstancedMesh(slGeo, slMat, slPerTrack * 2);
    const slDm = new THREE.Object3D();
    let slIdx = 0;
    [-2.1, 2.1].forEach(tx => {
      for (let i = 0; i < slPerTrack; i++) {
        slDm.position.set(WORLD.METRO_X + tx, mDeckTop + 0.21, -380 + i * 3.1);
        slDm.updateMatrix(); slInst.setMatrixAt(slIdx++, slDm.matrix);
      }
    });
    slInst.instanceMatrix.needsUpdate = true; grp.add(slInst);
    // Gleaming Twin Steel Rails on BOTH elevated tracks
    const mRustMat = new THREE.MeshStandardMaterial({ color: 0x6b442a, metalness: 0.62, roughness: 0.52 });
    const mShinyMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.95, roughness: 0.15 });
    [-2.1, 2.1].forEach(tx => {
      [-0.84, 0.84].forEach(rx => {
        const web = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 760), mRustMat);
        web.position.set(WORLD.METRO_X + tx + rx, mDeckTop + 0.31, -10); grp.add(web);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 760), mShinyMat);
        head.position.set(WORLD.METRO_X + tx + rx, mDeckTop + 0.4, -10); grp.add(head);
      });
    });
    // Overhead Electric (OHE) Catenary Portals & Wires + Piers
    const oheMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72 });
    for (let z = -340; z <= 320; z += 36) {
      if (Math.abs(z - WORLD.MID_Z) < 16 || Math.abs(z - WORLD.SOUTH_Z) < 16) continue;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.25, WORLD.METRO_Y - 0.6, 8), concreteMat);
      p.position.set(WORLD.METRO_X, (WORLD.METRO_Y - 0.6) / 2, z); grp.add(p);
      // Overhead steel portal arch
      [-4.6, 4.6].forEach(ox => {
        const mast = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.2, 0.24), oheMat);
        mast.position.set(WORLD.METRO_X + ox, mDeckTop + 3.1, z); grp.add(mast);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.2, 0.2), oheMat);
      beam.position.set(WORLD.METRO_X, mDeckTop + 6.1, z); grp.add(beam);
    }
    [-2.1, 2.1].forEach(tx => {
      const wire = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 760), new THREE.MeshBasicMaterial({ color: 0x1f2937 }));
      wire.position.set(WORLD.METRO_X + tx, mDeckTop + 5.85, -10); grp.add(wire);
    });
    const trains = [];
    let metroDisposed = false;
    [{ tx: WORLD.METRO_X + 2.1, dir: -1, z: 60 }, { tx: WORLD.METRO_X - 2.1, dir: 1, z: -150 }].forEach(tc => {
      const tg = new THREE.Group();
      // Temporary placeholder until real KS_3010 OBJ finishes loading (~0.3s)
      const ph = new THREE.Group();
      for (let c = 0; c < 2; c++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(2.9, 3.3, 15.5), steelMat);
        b.position.set(0, 1.85, (c - 0.5) * 16.5); ph.add(b);
      }
      tg.add(ph);
      tg.position.set(tc.tx, WORLD.METRO_Y + 1.12, tc.z);
      if (tc.dir > 0) tg.rotation.y = Math.PI;
      grp.add(tg);
      trains.push({ mesh: tg, dir: tc.dir, ph });
    });
    trainsRef.current = trains;

    loadGLBTrain('/models/glb/metro/delhi_metro_4coach.glb', { maxLength: 36, railHeadY: 0.35 })
      .then(master => {
        if (metroDisposed) return;
        trains.forEach((tr, idx) => {
          const clone = idx === 0 ? master : master.clone(true);
          tr.mesh.remove(tr.ph);
          tr.mesh.add(clone);
        });
      })
      .catch(err => console.warn('[metro_glb] Failed to load GLB:', err));

    // Multi-Part Glass Curtain-Wall Skyscrapers (from shared BUILDINGS array!)
    BUILDINGS.forEach(([x, z, w, d, h, si]) => {
      const pbr = tex.facadePBR[si % 5];
      const map = pbr.map.clone(); map.needsUpdate = true; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(Math.max(1, Math.round(w / 14)), Math.max(1, Math.round(h / 24)));
      const rgh = pbr.rough.clone(); rgh.needsUpdate = true; rgh.wrapS = rgh.wrapT = THREE.RepeatWrapping; rgh.repeat.copy(map.repeat);
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshPhysicalMaterial({ map, roughnessMap: rgh, roughness: si < 4 ? 0.52 : 0.85, metalness: si < 4 ? 0.45 : 0.08, clearcoat: si < 4 ? 0.72 : 0 }));
      b.position.set(x, h / 2 + 4, z); b.castShadow = h < 95; b.receiveShadow = true; grp.add(b);
      const pod = new THREE.Mesh(new THREE.BoxGeometry(w + 3, 6, d + 3), concreteMat); pod.position.set(x, 3, z); grp.add(pod);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 7, d * 0.7), b.material); crown.position.set(x, h + 7.5, z); grp.add(crown);
    });

    // Branching 3D Trees with THREE.LOD + Left/Right Roadside Curbs, Streetlights & Hedges
    const curbMat = new THREE.MeshStandardMaterial({ map: tex.hazard, roughness: 0.78 });
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.35 });
    const lampGlow = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
    const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x244d21, roughness: 0.92 });
    // Continuous Left & Right footpaths/curbs along South Expressway & North approach
    [[-13.4, 212, 206], [13.4, 212, 206], [-13.4, -225, 90], [13.4, -225, 90]].forEach(([cx, cz, cl]) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, cl), curbMat);
      curb.position.set(cx, 0.16, cz); grp.add(curb);
      const walk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, cl), concreteMat);
      walk.position.set(cx + Math.sign(cx) * 1.9, 0.11, cz); walk.receiveShadow = true; grp.add(walk);
    });
    // Left & Right Streetlights + Shrub hedges
    for (let z = 112; z <= 300; z += 26) {
      [-14.2, 14.2].forEach(lx => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 7.6, 6), lampMat);
        pole.position.set(lx, 3.8, z); grp.add(pole);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.14), lampMat);
        arm.position.set(lx - Math.sign(lx) * 1.0, 7.5, z); grp.add(arm);
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.26), lampGlow);
        bulb.position.set(lx - Math.sign(lx) * 1.85, 7.42, z); grp.add(bulb);
        const hedge = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 9.5), hedgeMat);
        hedge.position.set(lx + Math.sign(lx) * 2.1, 0.45, z + 6); grp.add(hedge);
      });
    }

    const barkMat = new THREE.MeshStandardMaterial({ map: tex.bark, roughness: 0.94 });
    const neemMat = new THREE.MeshStandardMaterial({ map: tex.leafNeem, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.86 });
    const ashokaMat = new THREE.MeshStandardMaterial({ map: tex.leafAshoka, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85 });
    for (let z = 110; z <= 310; z += 22) {
      [-18.5, 18.5].forEach((tx, idx) => {
        const lod = new THREE.LOD();
        const hi = new THREE.Group();
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.30, 4.4, 7), barkMat); tr.position.y = 2.2; tr.castShadow = true; hi.add(tr);
        for (let b = 0; b < 5; b++) {
          const a = (b / 5) * Math.PI * 2;
          const card = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.8), idx % 2 ? ashokaMat : neemMat);
          card.position.set(Math.cos(a) * 1.4, 5.2 + (b % 2) * 0.7, Math.sin(a) * 1.4); card.rotation.set(0.25, a, 0); hi.add(card);
        }
        const lo = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 6.2), neemMat); lo.position.y = 3.8;
        lod.addLevel(hi, 0); lod.addLevel(lo, 140); lod.position.set(tx, 0, z); grp.add(lod);
      });
    }

    // Instanced 3D Swaying Grass Blades (GPU wind shader)
    const gPts = [];
    for (let z = 112; z <= 320; z += 4.5) { gPts.push([-16 - Math.random() * 5, z, 0.75 + Math.random() * 0.55], [16 + Math.random() * 5, z, 0.75 + Math.random() * 0.55]); }
    for (let z = -170; z <= 104; z += 4.5) { gPts.push([-11 - Math.random() * 3, z, 0.7 + Math.random() * 0.5], [11 + Math.random() * 3, z, 0.7 + Math.random() * 0.5]); }
    const bGeo = new THREE.PlaneGeometry(1.15, 0.85); bGeo.translate(0, 0.42, 0);
    const bMat = new THREE.MeshStandardMaterial({ map: tex.grassBlade, alphaTest: 0.36, side: THREE.DoubleSide, roughness: 0.9 });
    bMat.onBeforeCompile = sh => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += sin(uTime*1.8 + instanceMatrix[3][0]*0.15 + instanceMatrix[3][2]*0.12)*0.11*max(0.0,uv.y);');
    };
    const inst = new THREE.InstancedMesh(bGeo, bMat, gPts.length * 2);
    const dm = new THREE.Object3D();
    gPts.forEach(([x, z, s], i) => { for (let c = 0; c < 2; c++) { dm.position.set(x, 0, z); dm.rotation.set(0, c * Math.PI * 0.5 + i * 0.7, 0); dm.scale.setScalar(s); dm.updateMatrix(); inst.setMatrixAt(i * 2 + c, dm.matrix); } });
    grp.add(inst);

    return () => { metroDisposed = true; grp.clear(); };
  }, [tex, uTime]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    uTime.value += dt;
    trainsRef.current.forEach(tr => {
      tr.mesh.position.z += tr.dir * 18 * dt;
      if (tr.dir < 0 && tr.mesh.position.z < -380) tr.mesh.position.z = 360;
      if (tr.dir > 0 && tr.mesh.position.z > 360) tr.mesh.position.z = -380;
    });
    // Update synchronized traffic signal phases & 3D bulb emissives
    const map = {};
    sigMeshesRef.current.forEach(({ def, poles }) => {
      const ph = getSignalPhase(t, def.offset);
      map[def.id] = { def, ...ph };
      poles.forEach(p => {
        const s = p.axis === 'ns' ? ph.ns : ph.ew;
        p.rMat.color.setHex(s === 'R' ? 0xff2a2a : 0x2e0b0b);
        p.yMat.color.setHex(s === 'Y' ? 0xfacc15 : 0x2e2307);
        p.gMatL.color.setHex(s === 'G' ? 0x22c55e : 0x062c17);
      });
    });
    signalsRef.current = map;
  });

  return <group ref={worldRef}><AravalliHills /></group>;
}

// 3D Route Start/End Arch, Glowing Destination Beacon & Ground GPS Chevron Path
function RouteGPSMarkers({ missionIdx }) {
  const m = MISSIONS[missionIdx] || MISSIONS[0];
  const beaconRef = useRef();
  const pathGeo = useMemo(() => {
    if (!m.gpsPath || m.gpsPath.length < 2) return null;
    const pts = m.gpsPath.map(([px, pz]) => new THREE.Vector3(px, Math.max(0.28, sampleRoadDeck(px, pz, 0).y + 0.28), pz));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.15);
    return new THREE.TubeGeometry(curve, 80, 0.42, 6, false);
  }, [m]);

  useFrame((state) => {
    if (beaconRef.current) {
      beaconRef.current.rotation.y = state.clock.elapsedTime * 1.4;
      beaconRef.current.position.y = 4.6 + Math.sin(state.clock.elapsedTime * 2.5) * 0.45;
    }
  });

  return (
    <group>
      {/* Glowing Amber Road GPS Line */}
      {pathGeo && (
        <mesh geometry={pathGeo}>
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.62} />
        </mesh>
      )}
      {/* START Arch */}
      <group position={[m.spawn.x, m.spawn.y, m.spawn.z]}>
        <mesh position={[-5.4, 3.2, 0]}><cylinderGeometry args={[0.25, 0.3, 6.4, 10]} /><meshStandardMaterial color="#0f172a" metalness={0.6} /></mesh>
        <mesh position={[5.4, 3.2, 0]}><cylinderGeometry args={[0.25, 0.3, 6.4, 10]} /><meshStandardMaterial color="#0f172a" metalness={0.6} /></mesh>
        <mesh position={[0, 6.2, 0]}><boxGeometry args={[11.6, 0.9, 0.5]} /><meshBasicMaterial color="#38bdf8" /></mesh>
      </group>
      {/* FINISH Arch & Pulsing Emerald Beacon */}
      <group position={[m.target.x, m.target.y, m.target.z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}>
          <ringGeometry args={[m.target.r * 0.65, m.target.r * 0.78, 40]} />
          <meshBasicMaterial color="#34d378" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 14, 0]}>
          <cylinderGeometry args={[0.35, 3.2, 28, 16, 1, true]} />
          <meshBasicMaterial color="#34d378" transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh ref={beaconRef} position={[0, 4.6, 0]}>
          <octahedronGeometry args={[1.4, 0]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>
      </group>
    </group>
  );
}

// Unified AI Traffic Fleet: BOTH Cars AND Indian Coach Buses with SOLID Headway Braking & Signals!
function TrafficFleet({ trafficRef, playerRef, signalsRef, crossingRef, density }) {
  const ref = useRef();
  const maxActive = density === 'low' ? 6 : density === 'high' ? 14 : 10;

  const vehicles = useMemo(() => {
    const busEds = VEHICLE_EDITIONS.filter(e => e.kind === 'bus');
    const specs = [
      // Main Expressway / Underpass (North-South axis)
      { kind: 'bus',  busIdx: 0, axis: 'z', x: -4.2, z: 96,   dir: -1, maxSpd: 10.5 },
      { kind: 'car',  type: 'sedan',  color: 0x1e3a8a, axis: 'z', x: -4.2, z: 18,   dir: -1, maxSpd: 13.0 },
      { kind: 'car',  type: 'sports', color: 0xd32f2f, axis: 'z', x: 4.2,  z: -62,  dir: 1,  maxSpd: 14.5 },
      { kind: 'bus',  busIdx: 1, axis: 'z', x: 4.2,  z: -158, dir: 1,  maxSpd: 10.0 },
      { kind: 'car',  type: 'suv',    color: 0xf1f5f9, axis: 'z', x: -4.2, z: -135, dir: -1, maxSpd: 12.0 },
      // Service Roads (NS)
      { kind: 'car',  type: 'suv',    color: 0x94a3b8, axis: 'z', x: -23.5, z: 75,  dir: -1, maxSpd: 11.0 },
      { kind: 'bus',  busIdx: 2, axis: 'z', x: 23.5, z: -18,  dir: 1,  maxSpd: 9.8 },
      // Elevated Flyover (NS)
      { kind: 'car',  type: 'suv',    color: 0x0f5148, axis: 'z', x: 22,   z: 22,   dir: -1, maxSpd: 15.0, fly: true },
      { kind: 'bus',  busIdx: 3, axis: 'z', x: 22,   z: 128,  dir: -1, maxSpd: 12.0, fly: true },
      // Cross Arterials (East-West axis) + Indian Auto-Rickshaws, Delhi Taxis & Cargo Trucks!
      { kind: 'auto',  axis: 'x', x: -95,  z: WORLD.MID_Z - 4.4, dir: 1, maxSpd: 8.6 },
      { kind: 'taxi',  axis: 'x', x: 115,  z: WORLD.MID_Z + 4.4, dir: -1, maxSpd: 12.6 },
      { kind: 'truck', axis: 'x', x: 40,   z: WORLD.SOUTH_Z + 4.4, dir: -1, maxSpd: 9.2 },
      { kind: 'taxi',  axis: 'x', x: -80,  z: WORLD.SOUTH_Z - 4.4, dir: 1, maxSpd: 12.2 },
      { kind: 'auto',  axis: 'z', x: -23.5, z: 14, dir: -1, maxSpd: 8.2 },
      { kind: 'truck', axis: 'z', x: 23.5,  z: 105, dir: 1, maxSpd: 9.0 },
      { kind: 'car',   type: 'suv', color: 0xb91c1c, axis: 'x', x: 60, z: WORLD.NORTH_Z + 4.4, dir: -1, maxSpd: 13.2 }
    ];

    return specs.map((s, idx) => {
      if (s.kind === 'bus') {
        const ed = busEds[s.busIdx % busEds.length];
        const built = buildCoachBus(ed);
        const yaw = s.axis === 'z' ? (s.dir < 0 ? 0 : Math.PI) : (s.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
        return {
          ...s, id: `ai_${idx}`, mesh: built.root, wheels: built.wheels, brakeMat: built.brakeLMat,
          halfW: ed.halfW, halfL: ed.halfL, wRad: 0.50, yaw, spd: s.maxSpd * 0.7, y: 0, isBus: true, active: true
        };
      }
      if (s.kind === 'auto') {
        const mesh = makeAutoRickshaw();
        const yaw = s.axis === 'z' ? (s.dir < 0 ? Math.PI / 2 : -Math.PI / 2) : (s.dir > 0 ? 0 : Math.PI);
        mesh.rotation.y = yaw;
        return { ...s, id: `ai_${idx}`, mesh, wheels: mesh.userData.wheels || [], brakeMat: mesh.userData.tailMat || null, halfW: 0.68, halfL: 1.35, wRad: 0.28, yaw, spd: s.maxSpd * 0.7, y: 0, isBus: false, active: true };
      }
      if (s.kind === 'taxi') {
        const mesh = makeDelhiTaxi();
        const yaw = s.axis === 'z' ? (s.dir < 0 ? Math.PI / 2 : -Math.PI / 2) : (s.dir > 0 ? 0 : Math.PI);
        mesh.rotation.y = yaw;
        return { ...s, id: `ai_${idx}`, mesh, wheels: mesh.userData.wheels || [], brakeMat: mesh.userData.tailMat || null, halfW: 0.98, halfL: 2.25, wRad: 0.42, yaw, spd: s.maxSpd * 0.75, y: 0, isBus: false, active: true };
      }
      if (s.kind === 'truck') {
        const mesh = makeCargoTruck();
        const yaw = s.axis === 'z' ? (s.dir < 0 ? Math.PI / 2 : -Math.PI / 2) : (s.dir > 0 ? 0 : Math.PI);
        mesh.rotation.y = yaw;
        return { ...s, id: `ai_${idx}`, mesh, wheels: mesh.userData.wheels || [], brakeMat: mesh.userData.tailMat || null, halfW: 1.24, halfL: 3.7, wRad: 0.52, yaw, spd: s.maxSpd * 0.7, y: 0, isBus: false, active: true };
      }
      const mesh = makeCar(s.type, s.color, true);
      const yaw = s.axis === 'z' ? (s.dir < 0 ? Math.PI / 2 : -Math.PI / 2) : (s.dir > 0 ? 0 : Math.PI);
      mesh.rotation.y = yaw;
      return {
        ...s, id: `ai_${idx}`, mesh, wheels: mesh.userData.wheels || [], brakeMat: mesh.userData.tailMat || null,
        halfW: 0.98, halfL: 2.25, wRad: 0.42, yaw, headingYaw: s.axis === 'z' ? (s.dir < 0 ? 0 : Math.PI) : (s.dir > 0 ? -Math.PI / 2 : Math.PI / 2),
        spd: s.maxSpd * 0.75, y: 0, isBus: false, active: true
      };
    });
  }, []);

  useEffect(() => {
    const g = ref.current;
    vehicles.forEach((v, i) => { v.active = i < maxActive; v.mesh.visible = v.active; g.add(v.mesh); });
    trafficRef.current = vehicles;
    return () => { vehicles.forEach(v => { g.remove(v.mesh); disposeObject3D(v.mesh); }); };
  }, [vehicles, maxActive, trafficRef]);

  useFrame((_, rawDt) => {
    const dt = Math.min(0.05, rawDt);
    const P = playerRef.current;
    const sigs = signalsRef.current || {};

    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      if (!v.active) continue;

      const fx = v.axis === 'z' ? 0 : v.dir;
      const fz = v.axis === 'z' ? v.dir : 0;
      let targetSpd = v.maxSpd;
      let braking = false;

      // 1. Check synchronized Chauraha traffic lights (surface roads only)
      if (!v.fly && Math.abs(v.y) < 1.2) {
        for (const k in sigs) {
          const sg = sigs[k];
          if (!sg) continue;
          const light = v.axis === 'z' ? sg.ns : sg.ew;
          if (light === 'G') continue;
          // Skip central Chauraha if vehicle is inside underpass main lane
          if (sg.def.id === 'central' && Math.abs(v.x) < 10 && v.axis === 'z') continue;
          const distToCross = v.axis === 'z' ? (sg.def.z - v.z) * v.dir : (sg.def.x - v.x) * v.dir;
          const stopDist = (v.axis === 'z' ? sg.def.stopNS : sg.def.stopEW) + v.halfL;
          if (distToCross > stopDist - 2 && distToCross < stopDist + 16) {
            targetSpd = 0; braking = true;
          }
        }
      }

      // 1b. Stop ALL road traffic before closed Railway Level Crossing!
      if (!v.fly && v.axis === 'z' && Math.abs(v.x) < 16 && crossingRef?.current?.closed) {
        const distToGate = (RAILWAY.TRACK_Z - v.z) * v.dir;
        const stopAt = RAILWAY.CROSSING_STOP_Z + v.halfL;
        if (distToGate > stopAt - 2 && distToGate < stopAt + 22) {
          targetSpd = 0; braking = true;
        }
      }

      // 2. Check headway clearance against EVERY OTHER AI VEHICLE (Cars + Buses!)
      for (let j = 0; j < vehicles.length; j++) {
        if (i === j) continue;
        const o = vehicles[j];
        if (!o.active || Math.abs(o.y - v.y) > 2.6) continue;
        const dx = o.x - v.x, dz = o.z - v.z;
        const ahead = dx * fx + dz * fz;
        const lat = Math.abs(dx * (-fz) + dz * fx);
        if (ahead > 0 && lat < v.halfW + o.halfW + 0.72) {
          const minGap = v.halfL + o.halfL + 5.8;
          if (ahead < minGap) { targetSpd = 0; braking = true; }
          else if (ahead < minGap + 16) {
            targetSpd = Math.min(targetSpd, Math.max(0, o.spd * ((ahead - minGap) / 16)));
            braking = targetSpd < v.spd - 0.5;
          }
        }
      }

      // 3. Check headway clearance against PLAYER CAR/BUS so traffic stops instead of ghosting through you!
      if (P && Math.abs(P.y - v.y) < 2.6) {
        const dx = P.x - v.x, dz = P.z - v.z;
        const ahead = dx * fx + dz * fz;
        const lat = Math.abs(dx * (-fz) + dz * fx);
        if (ahead > 0 && lat < v.halfW + P.halfW + 0.85) {
          const minGap = v.halfL + P.halfL + 5.5;
          if (ahead < minGap) { targetSpd = 0; braking = true; }
          else if (ahead < minGap + 16) { targetSpd = Math.min(targetSpd, Math.max(0, Math.abs(P.speed) * 0.8)); braking = true; }
        }
      }

      // Progressive acceleration / braking
      const rate = braking ? 18.0 : 6.2;
      if (v.spd > targetSpd) v.spd = Math.max(targetSpd, v.spd - rate * dt);
      else v.spd = Math.min(targetSpd, v.spd + rate * dt);

      v.x += fx * v.spd * dt;
      v.z += fz * v.spd * dt;

      // Clean road loop wrapping
      if (v.axis === 'z') {
        if (v.z < -265) v.z = 225;
        if (v.z > 225) v.z = -265;
        if (v.fly) { v.x = flyoverX(v.z) + (v.dir < 0 ? -3.2 : 3.2); v.y = flyoverY(v.z); }
        else v.y = Math.abs(v.x) < 10 ? underpassY(v.z) : 0;
      } else {
        if (v.x < -215) v.x = 215;
        if (v.x > 215) v.x = -215;
        v.y = 0;
      }

      v.mesh.position.set(v.x, v.y, v.z);
      if (v.isBus) v.mesh.rotation.y = v.yaw;
      if (v.brakeMat) v.brakeMat.color.setHex(braking || v.spd < 0.8 ? 0xff2222 : 0x7f1d1d);
      v.wheels.forEach(w => {
        if (v.isBus) w.rotation.x -= (v.spd / v.wRad) * dt;
        else w.rotation.z -= (v.spd / v.wRad) * dt;
      });
    }
  });

  return <group ref={ref} />;
}

// Crash spark burst particles
function CrashSparks({ sparkRef }) {
  const meshRef = useRef();
  const count = 24;
  const data = useMemo(() => Array.from({ length: count }, () => ({ x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, life: 0 })), []);
  const dm = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, dt) => {
    if (sparkRef.current.trigger) {
      const { x, y, z } = sparkRef.current;
      sparkRef.current.trigger = false;
      data.forEach(p => {
        p.x = x; p.y = y + 0.9; p.z = z;
        const a = Math.random() * Math.PI * 2;
        const s = 3 + Math.random() * 8;
        p.vx = Math.cos(a) * s; p.vy = 2.5 + Math.random() * 5.5; p.vz = Math.sin(a) * s;
        p.life = 0.45 + Math.random() * 0.25;
      });
    }
    if (!meshRef.current) return;
    data.forEach((p, i) => {
      if (p.life > 0) {
        p.life -= dt; p.vy -= 14 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        dm.position.set(p.x, p.y, p.z); dm.scale.setScalar(clamp(p.life * 2.2, 0.05, 0.45));
      } else { dm.position.set(0, -50, 0); dm.scale.setScalar(0.01); }
      dm.updateMatrix(); meshRef.current.setMatrixAt(i, dm.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <boxGeometry args={[0.32, 0.32, 0.32]} />
      <meshBasicMaterial color="#fde047" />
    </instancedMesh>
  );
}

function ActivePlayerAndCamera({ appState, inputRef, trafficRef, playerRef, signalsRef, crossingRef, sparkRef, queuesRef, activeStopRef, onboardRef, refuelSignalRef, career, onTelemetry, customGlbUrl }) {
  const { camera } = useThree();
  const groupRef = useRef();
  const carObjRef = useRef(null);
  const ed = VEHICLE_EDITIONS.find(e => e.id === appState.editionId) || VEHICLE_EDITIONS[0];
  const isBus = ed.kind === 'bus';
  const maxPax = ed.pax || 5;

  const phys = useRef({
    x: -4.2, y: 0, z: 168, yaw: 0, pitch: 0, speed: 0, steer: 0, wheelSpin: 0,
    nitro: 1, fuel: 1, comfort: 100, fares: 0, ticketRev: 0, score: 0, dist: 0,
    missionIdx: 0, crashCount: 0, crashCd: 0, shake: 0, blinkT: 0, routeTotalDist: 370,
    doorOpen: false, doorAnim: 0, boardTimer: 0, servedStopId: null, lastApproachStopId: null,
    lowFuelWarned: false
  });
  const camSmooth = useRef(new THREE.Vector3(-4.2, 4.5, 178));
  const lookSmooth = useRef(new THREE.Vector3(-4.2, 1.5, 140));
  const lastHud = useRef(0);

  useEffect(() => {
    const mount = groupRef.current;
    if (!mount) return;
    const disposeOld = () => { if (carObjRef.current) { mount.remove(carObjRef.current.root); disposeObject3D(carObjRef.current.root); carObjRef.current = null; } };
    disposeOld();

    const built = buildSculptedVehicle(ed, { paint: appState.paintHex, seatTheme: appState.seatTheme, seatLayout: appState.seatLayout });
    carObjRef.current = built; mount.add(built.root);
    let cancelled = false;

    if (customGlbUrl) {
      const loader = new GLTFLoader();
      const draco = new DRACOLoader(); draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/'); loader.setDRACOLoader(draco);
      loader.load(customGlbUrl, gltf => {
        if (cancelled) return;
        disposeOld();
        const m = gltf.scene;
        const box = new THREE.Box3().setFromObject(m);
        const sz = box.getSize(new THREE.Vector3());
        m.scale.setScalar((isBus ? 9.6 : 4.75) / Math.max(sz.x, sz.z, 0.001));
        if (sz.x > sz.z) m.rotation.y = Math.PI / 2;
        const b2 = new THREE.Box3().setFromObject(m), ct = b2.getCenter(new THREE.Vector3());
        m.position.set(-ct.x, -b2.min.y, -ct.z);
        const root = new THREE.Group(); root.add(m);
        carObjRef.current = { root, chassis: m, wheels: [], steerPivots: [], steerPivot: null, brakeLMat: null, tailMat: null, indFL: null, indFR: null, nitroFlames: [], glassMat: null };
        mount.add(root);
      });
    } else if (ed.glbUrl) {
      // Load real uploaded GLB car / SUV / taxi / PCR / van / ambulance / intercity bus!
      loadGLBVehicle(ed.glbUrl, isBus ? 11.4 : ed.halfL * 2.0, appState.paintHex ?? ed.paint, isBus)
        .then(glbVeh => {
          if (cancelled) { disposeObject3D(glbVeh); return; }
          disposeOld();
          carObjRef.current = {
            ...glbVeh.userData,
            root: glbVeh
          };
          mount.add(glbVeh);
        })
        .catch(err => console.warn('[glb_vehicle] Failed to load:', ed.glbUrl, err));
    }
    return () => { cancelled = true; disposeOld(); };
  }, [ed.id, ed.glbUrl, customGlbUrl]);

  useEffect(() => {
    if (carObjRef.current?.setPaintColor) carObjRef.current.setPaintColor(appState.paintHex);
    if (carObjRef.current?.setSeatTheme) carObjRef.current.setSeatTheme(appState.seatTheme);
    if (carObjRef.current?.setSeatLayout) carObjRef.current.setSeatLayout(appState.seatLayout);
  }, [appState.paintHex, appState.seatTheme, appState.seatLayout]);

  useEffect(() => {
    const m = MISSIONS[appState.routeIdx] || MISSIONS[0];
    phys.current.x = m.spawn.x; phys.current.y = m.spawn.y; phys.current.z = m.spawn.z; phys.current.yaw = m.spawn.yaw;
    phys.current.speed = 0; phys.current.steer = 0; phys.current.missionIdx = appState.routeIdx;
    phys.current.routeTotalDist = Math.max(40, Math.round(dist2(m.spawn.x, m.spawn.z, m.target.x, m.target.z)));
    phys.current.comfort = 100; phys.current.fuel = 1; phys.current.crashCd = 0; phys.current.shake = 0;
    phys.current.doorOpen = false; phys.current.servedStopId = null; phys.current.lastApproachStopId = null;
    if (onboardRef?.current) onboardRef.current.length = 0;
  }, [appState.resetKey, appState.routeIdx]);

  useFrame((state, rawDt) => {
    const dt = Math.min(0.05, rawDt);
    const P = phys.current;
    const car = carObjRef.current;
    const t = state.clock.elapsedTime;
    const myHalfW = ed.halfW || 0.98;
    const myHalfL = ed.halfL || 2.38;

    playerRef.current = { x: P.x, y: P.y, z: P.z, yaw: P.yaw, speed: P.speed, halfW: myHalfW, halfL: myHalfL };

    if (appState.screen === 'garage') {
      if (car) { car.root.visible = true; car.root.position.set(0, 0, 0); car.root.rotation.set(0, appState.garageSpin ? t * 0.35 : 0.4, 0); }
      updateEngineAudio(false, 0, 0, 0, false, false);
      stopAllLoops();
      return;
    }

    if (appState.screen === 'playing') {
      const inp = inputRef.current;
      const upg = career?.upgrades || { engine: 0, brakes: 0, tank: 0, comfort: 0 };
      const engMult = 1 + upg.engine * 0.08;
      const brkMult = 1 + upg.brakes * 0.10;
      const tankBurnMult = Math.max(0.55, 1 - upg.tank * 0.10);
      const comfLossMult = Math.max(0.4, 1 - upg.comfort * 0.15);

      // Handle manual refuel trigger from HUD button
      if (refuelSignalRef.current > 0) {
        P.fuel = Math.min(1, P.fuel + refuelSignalRef.current);
        P.lowFuelWarned = P.fuel < 0.22;
        refuelSignalRef.current = 0;
      }

      const parkOn = Boolean(inp.park);
      const gas = (inp.gas && P.fuel > 0.01) ? 1 : 0;
      // User-friendly: pressing GAS smoothly auto-releases Parking Brake so mobile players never get stuck!
      if (gas && inp.park) inp.park = false;
      const brk = (inp.brake || parkOn) && !gas ? 1 : 0;
      P.parkWarned = false;
      const nitro = inp.nitro && P.nitro > 0.04 && gas > 0 && P.speed > 2 && P.fuel > 0.02;
      P.nitro = nitro ? Math.max(0, P.nitro - dt * 0.25) : Math.min(1, P.nitro + dt * 0.08);
      const topMs = ((ed.topKmh || 200) / 3.6) * engMult;
      const maxF = Math.min(isBus ? 40 : 60, nitro ? topMs * 1.18 : topMs);
      const accel = (isBus ? 14.5 : 22.0) * engMult;
      const decel = (isBus ? 24.0 : 34.0) * brkMult;

      if (parkOn && !gas) {
        P.speed *= Math.max(0, 1 - dt * 9.5);
        if (Math.abs(P.speed) < 0.25) P.speed = 0;
      } else {
        if (gas) P.speed += (nitro ? accel * 1.65 : accel) * dt;
        if (brk) P.speed += (P.speed > 0.8 ? -decel : -11.0) * dt;
        if (!gas && !brk) P.speed *= Math.max(0, 1 - dt * (isBus ? 0.62 : 0.78));
      }
      P.speed = clamp(P.speed, -14, maxF);

      // Instant, silky-smooth responsive steering on mobile touch & desktop keys!
      P.steer = lerp(P.steer, (inp.left ? 1 : 0) - (inp.right ? 1 : 0), clamp(dt * (isBus ? 10.5 : 14.5), 0, 1));
      const kmh = Math.abs(P.speed) * 3.6;
      const turnRate = (isBus ? 1.85 : 2.38) * lerp(1, 0.46, clamp(kmh / 160, 0, 1));
      P.yaw = wrapAngle(P.yaw + P.steer * turnRate * clamp(Math.abs(P.speed) / 2.2, 0.15, 1) * (P.speed >= 0 ? 1 : -1) * dt);

      const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
      const prevX = P.x, prevZ = P.z;
      P.x = clamp(P.x + fx * P.speed * dt, -256, 256);
      P.z = clamp(P.z + fz * P.speed * dt, -395, 345);

      const deck = sampleRoadDeck(P.x, P.z, P.y);
      P.y = lerp(P.y, deck.y, clamp(dt * 18, 0, 1));

      if (P.crashCd > 0) P.crashCd -= dt;
      const registerCrash = (sev, cx, cz) => {
        if (P.crashCd > 0) return;
        P.crashCd = 0.45;
        P.crashCount += 1;
        P.shake = Math.min(1.0, sev * 1.1);
        P.comfort = Math.max(10, P.comfort - Math.round((6 + sev * 12) * comfLossMult));
        P.score = Math.max(0, P.score - Math.round(45 + sev * 80));
        sparkRef.current = { trigger: true, x: cx, y: P.y, z: cz };
        playCrash(clamp(sev, 0.35, 0.95));
        onTelemetry({ event: 'crash', severity: sev, comfort: P.comfort });
      };

      // --- SOLID STATIC COLLISIONS (TRUE oriented bounding extents so long 10.2m bus NEVER clips into dividers!) ---
      const pCos = Math.abs(Math.cos(P.yaw)), pSin = Math.abs(Math.sin(P.yaw));
      const pHX = pCos * myHalfW + pSin * myHalfL;
      const pHZ = pSin * myHalfW + pCos * myHalfL;

      for (const dv of DIVIDERS) {
        if (P.y > 1.25) continue;
        const reqX = dv.halfW + pHX + 0.14;
        const reqZ = dv.halfL + pHZ + 0.14;
        if (Math.abs(P.x - dv.x) < reqX && Math.abs(P.z - dv.z) < reqZ) {
          const penX = reqX - Math.abs(P.x - dv.x), penZ = reqZ - Math.abs(P.z - dv.z);
          if (penX < penZ) P.x += P.x >= dv.x ? penX : -penX;
          else P.z += P.z >= dv.z ? penZ : -penZ;
          if (Math.abs(P.speed) > 3.5) registerCrash(Math.abs(P.speed) / 28, P.x, P.z);
          P.speed *= -0.18;
        }
      }
      // Solid Railway Level Crossing Barrier Gate Blocking when train approaches!
      const crossClosed = Boolean(crossingRef?.current?.closed);
      if (crossClosed && Math.abs(P.x) < RAILWAY.CROSSING_HALF_W && P.y < 2) {
        const dTrack = P.z - RAILWAY.TRACK_Z;
        if (Math.abs(dTrack) < 6.4 + pHZ && Math.abs(dTrack) > 2.2) {
          P.z = RAILWAY.TRACK_Z + Math.sign(dTrack) * (6.4 + pHZ + 0.1);
          if (Math.abs(P.speed) > 2.5) registerCrash(0.35, P.x, P.z);
          P.speed = 0;
        }
      }
      const nearCrossing = Math.abs(P.x) < 28 && Math.abs(P.z - RAILWAY.TRACK_Z) < 42 ? { closed: crossClosed, approaching: Boolean(crossingRef?.current?.approaching), dist: Math.round(Math.abs(P.z - RAILWAY.TRACK_Z)) } : null;

      // Underpass concrete center median wall
      if ((deck.level === 'tunnel' || deck.level === 'underpass_ramp') && Math.abs(P.x) < pHX + 0.45 && Math.abs(P.z) < 92) {
        // Soft lane nudge only if crossing the solid center divider
        if (Math.abs(prevX) > 0.2) P.x = Math.sign(prevX) * (pHX + 0.48);
      }
      for (const [bx, bz, bw, bd] of BUILDINGS) {
        const halfX = bw / 2 + pHX + 0.6, halfZ = bd / 2 + pHZ + 0.6;
        if (Math.abs(P.x - bx) < halfX && Math.abs(P.z - bz) < halfZ && P.y < 10) {
          const penX = halfX - Math.abs(P.x - bx), penZ = halfZ - Math.abs(P.z - bz);
          if (penX < penZ) P.x += P.x > bx ? penX : -penX;
          else P.z += P.z > bz ? penZ : -penZ;
          if (Math.abs(P.speed) > 4) registerCrash(Math.abs(P.speed) / 28, P.x, P.z);
          P.speed *= -0.25;
        }
      }
      // Roundabout islands
      [WORLD.RB_GRAND, WORLD.RB_CYBER].forEach(rb => {
        const d = dist2(P.x, P.z, rb.x, rb.z);
        if (d < rb.rIn + myHalfW && P.y < 1.5) {
          const nx = (P.x - rb.x) / Math.max(0.01, d), nz = (P.z - rb.z) / Math.max(0.01, d);
          P.x = rb.x + nx * (rb.rIn + myHalfW + 0.1);
          P.z = rb.z + nz * (rb.rIn + myHalfW + 0.1);
          if (Math.abs(P.speed) > 4) registerCrash(Math.abs(P.speed) / 30, P.x, P.z);
          P.speed *= -0.2;
        }
      });
      // Underpass walls
      if ((deck.level === 'tunnel' || deck.level === 'underpass_ramp') && Math.abs(P.x) > WORLD.UNDERPASS_HALF_W - myHalfW) {
        P.x = Math.sign(P.x) * (WORLD.UNDERPASS_HALF_W - myHalfW);
        if (Math.abs(P.speed) > 5) registerCrash(0.45, P.x, P.z);
        P.speed *= 0.68;
      }
      // Flyover guardrails
      if (deck.level === 'flyover' && deck.fx !== undefined && Math.abs(P.x - deck.fx) > WORLD.FLY_HALF_W - myHalfW) {
        P.x = deck.fx + Math.sign(P.x - deck.fx) * (WORLD.FLY_HALF_W - myHalfW);
        if (Math.abs(P.speed) > 5) registerCrash(0.5, P.x, P.z);
        P.speed *= 0.65;
      }

      // --- SOLID PLAYER-TO-TRAFFIC VEHICLE COLLISIONS (ZERO PASS-THROUGH!) ---
      const tvList = trafficRef.current || [];
      for (let i = 0; i < tvList.length; i++) {
        const tv = tvList[i];
        if (!tv.active || Math.abs(tv.y - P.y) > 2.8) continue;
        // Axis-aligned oriented safety box approximated cleanly along road axes + player extent
        const tvHX = tv.axis === 'z' ? tv.halfW : tv.halfL;
        const tvHZ = tv.axis === 'z' ? tv.halfL : tv.halfW;
        const pRad = lerp(myHalfW, myHalfL * 0.85, Math.abs(fx * (tv.axis === 'x' ? 1 : 0) + fz * (tv.axis === 'z' ? 1 : 0)));
        const reqX = tvHX + myHalfW + 0.15;
        const reqZ = tvHZ + (isBus ? pRad : myHalfL * 0.78);
        const dx = P.x - tv.x, dz = P.z - tv.z;
        if (Math.abs(dx) < reqX && Math.abs(dz) < reqZ) {
          const penX = reqX - Math.abs(dx);
          const penZ = reqZ - Math.abs(dz);
          if (penX < penZ) P.x += (dx >= 0 ? penX + 0.12 : -(penX + 0.12));
          else P.z += (dz >= 0 ? penZ + 0.12 : -(penZ + 0.12));
          const impact = clamp(Math.abs(P.speed - tv.spd * 0.4) / 26, 0.25, 1.0);
          registerCrash(impact, (P.x + tv.x) * 0.5, (P.z + tv.z) * 0.5);
          // Realistic momentum exchange & bounce
          P.speed = clamp(-P.speed * 0.34, -8, 12);
          tv.spd *= 0.25;
        }
      }

      const moved = Math.hypot(P.x - prevX, P.z - prevZ);
      P.dist += moved;
      if (P.speed > 2) {
        P.score += moved * 0.14;
        P.fuel = Math.max(0, P.fuel - moved * (isBus ? 0.00024 : 0.00014) * tankBurnMult);
        if (P.fuel < 0.22 && !P.lowFuelWarned) {
          P.lowFuelWarned = true;
          playChime('violation');
          onTelemetry({ event: 'low_fuel' });
        }
        if (isBus) P.fares += moved * 0.12;
        else P.fares += moved * 0.06;
      }

      // --- PUBLIC TRANSIT: BUS STOP PICKUP, DROP-OFF & DOOR AUTOMATION ---
      let nearStop = null;
      let nearestStopObj = BUS_STOPS[0], nearestStopDist = 9999;
      const onboard = onboardRef.current || [];
      for (const st of BUS_STOPS) {
        const ds = dist2(P.x, P.z, st.boardPos.x, st.boardPos.z);
        if (ds < nearestStopDist) { nearestStopDist = ds; nearestStopObj = st; }
        if (ds < st.radius) nearStop = { ...st, dist: Math.round(ds), waiting: (queuesRef.current[st.id] || []).length };
      }

      // Manual Door Toggle via inputRef.doorToggle (key O / HUD button)
      if (inp.doorManual !== undefined) P.doorOpen = inp.doorManual;

      if (nearStop && Math.abs(P.speed) < 2.2) {
        // Auto-open door when cleanly stopped at bus stop!
        P.doorOpen = true;
        inp.doorManual = true;
        const doorX = P.x - Math.cos(P.yaw) * 1.4;
        const doorZ = P.z + Math.sin(P.yaw) * 1.4;
        activeStopRef.current = { stopId: nearStop.id, doorOpen: true, doorX, doorZ };

        P.boardTimer += dt;
        if (P.boardTimer >= 0.62) {
          P.boardTimer = 0;
          // 1. Drop off onboard passengers bound for this stop first
          const dropIdx = onboard.findIndex(p => p.destId === nearStop.id);
          if (dropIdx >= 0) {
            const [dropped] = onboard.splice(dropIdx, 1);
            const fareEarned = Math.round(dropped.fare * (1 + upg.comfort * 0.10));
            P.ticketRev += fareEarned;
            P.fares += fareEarned;
            P.score += 120;
            playChime('success');
            onTelemetry({ event: 'pax_drop', pax: dropped, fareEarned, stopName: nearStop.shortName });
          } else if (onboard.length < maxPax) {
            // 2. Board next waiting passenger from queue
            const q = queuesRef.current[nearStop.id] || [];
            if (q.length > 0) {
              const boarded = q.shift();
              onboard.push(boarded);
              // Replenish queue gradually later by spawning a new commuter
              if (q.length < 2) setTimeout(() => { q.push(createPassengerForStop(nearStop.id)); }, 8000);
              playClick(1040, 0.04, 0.16);
              onTelemetry({ event: 'pax_board', pax: boarded, stopName: nearStop.shortName });
              if (P.servedStopId !== nearStop.id) {
                P.servedStopId = nearStop.id;
                onTelemetry({ event: 'stop_served', stopName: nearStop.shortName });
              }
            }
          }
        }
        P.lastApproachStopId = nearStop.id;
      } else {
        activeStopRef.current = null;
        if (Math.abs(P.speed) > 4.5 && P.doorOpen) { P.doorOpen = false; inp.doorManual = false; }
        // Skipped stop penalty if player zoomed right past a stop while carrying passengers for it
        if (P.lastApproachStopId && (!nearStop || nearStop.id !== P.lastApproachStopId)) {
          const leftFor = onboard.filter(p => p.destId === P.lastApproachStopId).length;
          if (leftFor > 0 && P.servedStopId !== P.lastApproachStopId) {
            P.comfort = Math.max(10, P.comfort - 8);
            onTelemetry({ event: 'stop_skipped', count: leftFor });
          }
          P.lastApproachStopId = null;
          P.servedStopId = null;
        }
      }

      // Detect nearest Petrol Pump & Taxi Stand
      let nearFuel = null;
      for (const fs of FUEL_STATIONS) {
        const df = dist2(P.x, P.z, fs.x, fs.z);
        if (df < fs.radius + 3) nearFuel = { ...fs, dist: Math.round(df), pricePerL: isBus ? fs.dieselPrice : fs.petrolPrice };
      }
      let nearTaxiStand = null;
      for (const ts of TAXI_STANDS) {
        const dt2 = dist2(P.x, P.z, ts.x, ts.z);
        if (dt2 < ts.radius + 2) nearTaxiStand = { ...ts, dist: Math.round(dt2) };
      }

      P.pitch = lerp(P.pitch, Math.atan2(sampleRoadDeck(P.x + fx * 1.8, P.z + fz * 1.8, P.y).y - sampleRoadDeck(P.x - fx * 1.8, P.z - fz * 1.8, P.y).y, 3.6) - (gas ? 0.015 : brk ? -0.025 : 0), clamp(dt * 12, 0, 1));
      P.shake = Math.max(0, P.shake - dt * 2.8);

      // Blinkers (Q/E/H)
      P.blinkT += dt;
      const blinkOn = Math.floor(P.blinkT * 2.6) % 2 === 0;
      const indL = inp.indL || inp.hazard, indR = inp.indR || inp.hazard;
      if ((indL || indR) && blinkOn !== getAudioBlinkTick()) {
        setAudioBlinkTick(blinkOn);
        playClick(blinkOn ? 920 : 680, 0.022, 0.14);
      }

      if (car) {
        // Hide exterior solid shell & garland when inside cockpit camera so windshield view is 100% clear!
        car.root.visible = appState.camMode !== 'cockpit';
        car.root.position.set(P.x, P.y, P.z);
        car.root.rotation.set(P.pitch, P.yaw, 0, 'YXZ');
        if (car.chassis?.rotation) car.chassis.rotation.z = lerp(car.chassis.rotation.z || 0, -P.steer * (P.speed / 26) * (isBus ? 0.068 : 0.055), clamp(dt * 7, 0, 1));
        const wr = isBus ? 0.50 : 0.365;
        P.wheelSpin += (P.speed / wr) * dt;
        car.wheels.forEach(w => { w.rotation.x = -P.wheelSpin; });
        car.steerPivots.forEach(sp => { sp.rotation.y = P.steer * (isBus ? 0.44 : 0.5); });
        if (car.steerPivot) car.steerPivot.rotation.z = P.steer * 1.55;
        if (car.brakeLMat) car.brakeLMat.color.setHex(brk && P.speed > 0 ? 0xff2222 : 0x7f1d1d);
        if (car.indFL) car.indFL.material.color.setHex(indL && blinkOn ? 0xfbbf24 : 0x3f2a06);
        if (car.indFR) car.indFR.material.color.setHex(indR && blinkOn ? 0xfbbf24 : 0x3f2a06);
        if (car.indRLMat) car.indRLMat.color.setHex(indL && blinkOn ? 0xfbbf24 : 0x452804);
        if (car.indRRMat) car.indRRMat.color.setHex(indR && blinkOn ? 0xfbbf24 : 0x452804);
        if (car.doorPivot) {
          P.doorAnim = lerp(P.doorAnim, P.doorOpen ? 1 : 0, clamp(dt * 5.2, 0, 1));
          car.doorPivot.rotation.y = P.doorAnim * 1.42;
        }
        car.nitroFlames?.forEach(f => { f.visible = nitro; });
        if (car.glassMat) car.glassMat.opacity = appState.camMode === 'cockpit' ? 0.12 : 0.58;
      }

      const rpm = clamp(0.16 + (kmh % (isBus ? 24 : 42)) / (isBus ? 30 : 52) + gas * 0.15, 0.14, 0.99);
      const gear = P.speed < -0.5 ? 'R' : P.speed < 0.6 ? 'N' : `D${Math.min(6, Math.floor(kmh / (isBus ? 20 : 30)) + 1)}`;
      updateEngineAudio(true, rpm, gas, Math.abs(P.steer) * clamp(kmh / 95, 0, 1), nitro, deck.level === 'tunnel');
      if (isBus) updateVehicleLoop('bus', kmh, true);
      else stopAllLoops();

      const m = MISSIONS[P.missionIdx];
      const dTarget = m ? Math.round(dist2(P.x, P.z, m.target.x, m.target.z)) : 0;
      if (m && dTarget < m.target.r) {
        const bonus = (SEAT_LAYOUTS[appState.seatLayout] || SEAT_LAYOUTS['5']).bonus;
        P.score += Math.round(1000 * bonus); P.fares += Math.round(ed.pax * 150 * bonus); P.nitro = 1; P.missionIdx++;
        if (MISSIONS[P.missionIdx]) {
          const nm = MISSIONS[P.missionIdx];
          P.routeTotalDist = Math.max(40, Math.round(dist2(P.x, P.z, nm.target.x, nm.target.z)));
        }
        playChime('success');
        onTelemetry({ event: P.missionIdx >= MISSIONS.length ? 'victory' : 'mission_done', score: Math.round(P.score), fares: Math.round(P.fares), dist: P.dist / 1000, missionIdx: P.missionIdx });
      }

      if (t - lastHud.current > 0.08) {
        lastHud.current = t;
        const z = getZoneInfo(P.x, P.z, deck.level);
        // Find nearest surface traffic signal for HUD countdown pill
        let nearSignal = null;
        const sigs = signalsRef.current || {};
        for (const k in sigs) {
          const sg = sigs[k]; if (!sg) continue;
          const ds = dist2(P.x, P.z, sg.def.x, sg.def.z);
          if (ds < 58 && Math.abs(P.y) < 1.2) {
            const alignedNS = Math.abs(fz) > Math.abs(fx);
            nearSignal = {
              name: sg.def.name,
              state: alignedNS ? sg.ns : sg.ew,
              left: alignedNS ? sg.nsLeft : sg.ewLeft,
              dist: Math.round(ds)
            };
          }
        }
        const trafficBlips = tvList.filter(v => v.active).map(v => ({
          x: v.x, z: v.z, isBus: v.isBus, isTruck: v.kind === 'truck', isAuto: v.kind === 'auto'
        }));
        onTelemetry({
          kmh: Math.round(kmh), gear: parkOn ? 'P' : gear, rpm, nitro: P.nitro, fuel: P.fuel, lowFuel: P.fuel < 0.22,
          parkOn, indL: indL && blinkOn, indR: indR && blinkOn, steerDeg: Math.round(-P.steer * 135),
          comfort: P.comfort, fares: Math.round(P.fares), ticketRev: Math.round(P.ticketRev),
          pax: maxPax, onboardCount: onboard.length, onboardList: onboard.slice(0, 20),
          doorOpen: P.doorOpen, nearStop, nearFuel, nearTaxiStand,
          nextBusStop: nearestStopObj ? { id: nearestStopObj.id, name: nearestStopObj.shortName, dist: Math.round(nearestStopDist) } : null,
          score: Math.round(P.score), dist: P.dist / 1000,
          zone: z.name, limit: z.limit, missionIdx: P.missionIdx,
          targetDist: dTarget, routeTotalDist: P.routeTotalDist,
          nextStop: m ? m.nextStop : 'Finish',
          nearCrossing,
          x: P.x, z: P.z, yaw: P.yaw, nearSignal, crashCount: P.crashCount, trafficBlips
        });
      }

      const rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
      const sxOff = (Math.random() - 0.5) * P.shake * 0.45;
      const syOff = (Math.random() - 0.5) * P.shake * 0.35;

      if (appState.camMode === 'cockpit') {
        // Clear, unobstructed forward driver sightline straight over the HUD Cockpit Dashboard
        const eyeY = isBus ? 2.55 : 1.38;
        const eyeAhead = isBus ? 3.2 : 0.85;
        const sx = P.x + fx * eyeAhead, sy = P.y + eyeY, sz = P.z + fz * eyeAhead;
        camera.position.set(sx + sxOff, sy + syOff, sz);
        camera.lookAt(sx + fx * 38 + rx * (P.steer * 1.4), sy - 0.16 + P.pitch * 14, sz + fz * 38 + rz * (P.steer * 1.4));
      } else if (appState.camMode === 'drone') {
        // High sweeping Drone Aerial View showing road left & right sides, stops, flyover & traffic!
        const dPos = new THREE.Vector3(P.x - fx * 28 + Math.sin(t * 0.45) * 4, P.y + 34, P.z - fz * 28 + Math.cos(t * 0.45) * 4);
        camSmooth.current.lerp(dPos, clamp(dt * 4.5, 0, 1));
        lookSmooth.current.lerp(new THREE.Vector3(P.x + fx * 10, P.y + 1.0, P.z + fz * 10), clamp(dt * 6, 0, 1));
        camera.position.copy(camSmooth.current);
        camera.lookAt(lookSmooth.current);
      } else if (appState.camMode === 'cabin') {
        // Scenic elevated side-angle orbit over bus/car so you see passengers + surrounding road sides
        const cPos = new THREE.Vector3(P.x + rx * (isBus ? 8.5 : 5.5) - fx * 6.5, P.y + (isBus ? 6.2 : 4.2), P.z + rz * (isBus ? 8.5 : 5.5) - fz * 6.5);
        camSmooth.current.lerp(cPos, clamp(dt * 5.0, 0, 1));
        lookSmooth.current.lerp(new THREE.Vector3(P.x, P.y + 1.4, P.z), clamp(dt * 7, 0, 1));
        camera.position.copy(camSmooth.current);
        camera.lookAt(lookSmooth.current);
      } else {
        const chaseD = isBus ? 12.6 : 7.8;
        const chaseH = deck.level === 'tunnel' ? (isBus ? 3.9 : 2.55) : (isBus ? 5.1 : 3.05);
        camSmooth.current.lerp(new THREE.Vector3(P.x - fx * chaseD, P.y + chaseH, P.z - fz * chaseD), clamp(dt * 7.5, 0, 1));
        lookSmooth.current.lerp(new THREE.Vector3(P.x + fx * 12, P.y + (isBus ? 2.1 : 1.35), P.z + fz * 12), clamp(dt * 11, 0, 1));
        camera.position.set(camSmooth.current.x + sxOff, camSmooth.current.y + syOff, camSmooth.current.z);
        camera.lookAt(lookSmooth.current);
      }
    } else if (appState.screen === 'preview') {
      // Sweeping cinematic preview showing the REAL Metro tracks + passing KS_3010 train, Bus, Underpass & Flyover!
      const a = t * 0.22;
      camera.position.set(WORLD.METRO_X + Math.sin(a) * 42 + 24, 21 + Math.sin(t * 0.35) * 4, 52 + Math.cos(a) * 78);
      camera.lookAt(WORLD.METRO_X + 18, 6.5, -12);
      updateEngineAudio(false, 0, 0, 0, false, false);
      stopAllLoops();
    } else {
      if (car) { car.root.visible = true; car.root.position.set(P.x, P.y, P.z); car.root.rotation.set(0, P.yaw, 0); }
      const dHero = isBus ? 12.2 : 8.6;
      camera.position.set(P.x - (isBus ? 1.8 : 1.0) + Math.sin(t * 0.28) * 1.2, P.y + (isBus ? 3.2 : 2.55), P.z + dHero);
      camera.lookAt(P.x - (isBus ? 3.0 : 2.4), P.y + (isBus ? 1.8 : 1.15), P.z - 18);
      updateEngineAudio(false, 0, 0, 0, false, false);
      stopAllLoops();
    }
  });

  return <group ref={groupRef} />;
}

// TRUE 3D REAL-TIME WEBGL LEFT, RIGHT & REAR-VIEW MIRRORS (scissor-rendered at 60 FPS!)
// Renders actual 3D road, petrol pumps, skyscrapers, buses, cars, trees & sky behind you!
function CockpitMirrorsPass({ playerRef, isBus }) {
  const { gl, scene, camera, size } = useThree();
  const lCam = useMemo(() => new THREE.PerspectiveCamera(58, 148 / 112, 0.2, 420), []);
  const rCam = useMemo(() => new THREE.PerspectiveCamera(58, 148 / 112, 0.2, 420), []);
  const bCam = useMemo(() => new THREE.PerspectiveCamera(62, 220 / 68, 0.2, 420), []);

  useFrame(() => {
    const w = size.width, h = size.height;

    const P = playerRef.current || { x: 0, y: 0, z: 0, yaw: 0 };
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    const rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
    const eyeY = P.y + (isBus ? 2.55 : 1.42);
    const backOff = isBus ? 5.2 : 2.5;
    const latOff = isBus ? 2.05 : 1.55;

    // 1. Main full-screen forward driver camera pass (ALWAYS renders!)
    gl.autoClear = true;
    gl.setScissorTest(false);
    gl.setViewport(0, 0, w, h);
    gl.render(scene, camera);

    // Skip 3D wing/rear mirror boxes on compact/mobile screens so road stays 100% clear!
    if (w < 960 || h < 540) return;

    // 2. Real 3D Mirror Scissor Passes (coordinates match transparent CSS mirror frames 1:1!)
    gl.autoClear = false;
    gl.setScissorTest(true);

    const drawSub = (cam, cx, cy, cw, ch) => {
      const glY = h - cy - ch;
      if (glY < 0 || cx < 0 || cw <= 0 || ch <= 0) return;
      cam.aspect = cw / ch;
      cam.updateProjectionMatrix();
      gl.setViewport(cx, glY, cw, ch);
      gl.setScissor(cx, glY, cw, ch);
      gl.clearDepth();
      gl.render(scene, cam);
    };

    // LEFT Wing Mirror (left side behind bus/car looking straight back + slight left)
    lCam.position.set(P.x - rx * latOff + fx * 1.4, eyeY, P.z - rz * latOff + fz * 1.4);
    lCam.lookAt(lCam.position.x - fx * 36 - rx * 6.5, eyeY - 1.1, lCam.position.z - fz * 36 - rz * 6.5);
    drawSub(lCam, 18, 224, 148, 108);

    // RIGHT Wing Mirror (right side below top toolbar looking straight back + slight right)
    rCam.position.set(P.x + rx * latOff + fx * 1.4, eyeY, P.z + rz * latOff + fz * 1.4);
    rCam.lookAt(rCam.position.x - fx * 36 + rx * 6.5, eyeY - 1.1, rCam.position.z - fz * 36 + rz * 6.5);
    drawSub(rCam, w - 166, 178, 148, 108);

    // CENTER Rear-View Mirror (cleanly behind rear bumper looking straight back down the road!)
    bCam.position.set(P.x - fx * backOff, eyeY + (isBus ? 0.55 : 0.35), P.z - fz * backOff);
    bCam.lookAt(bCam.position.x - fx * 45, eyeY - 0.9, bCam.position.z - fz * 45);
    drawSub(bCam, Math.round(w / 2 - 110), 70, 220, 68);

    gl.setScissorTest(false);
    gl.setViewport(0, 0, w, h);
    gl.autoClear = true;
  }, 1);

  return null;
}

function GarageStage({ viewPreset, spin, isBus }) {
  const ctrlRef = useRef();
  useEffect(() => {
    if (!ctrlRef.current) return;
    const s = isBus ? 1.55 : 1;
    if (viewPreset === 'front') ctrlRef.current.object.position.set(0, 1.5 * s, -5.8 * s);
    else if (viewPreset === 'rear') ctrlRef.current.object.position.set(0, 1.6 * s, 5.8 * s);
    else if (viewPreset === 'side') ctrlRef.current.object.position.set(6.2 * s, 1.5 * s, 0);
    else if (viewPreset === 'interior') ctrlRef.current.object.position.set(0.8 * s, 1.45 * s, isBus ? -1.8 : 1.8);
    else ctrlRef.current.object.position.set(4.8 * s, 2.2 * s, 5.5 * s);
    ctrlRef.current.update();
  }, [viewPreset, isBus]);

  return (
    <>
      <color attach="background" args={['#0c1420']} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[20, 48]} />
        <meshPhysicalMaterial color="#121a28" roughness={0.14} metalness={0.62} clearcoat={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[isBus ? 5.6 : 3.45, isBus ? 5.8 : 3.62, 56]} />
        <meshBasicMaterial color="#fbbf4c" side={THREE.DoubleSide} />
      </mesh>
      <ContactShadows position={[0, 0.02, 0]} opacity={0.55} scale={isBus ? 16 : 12} blur={2.4} />
      <OrbitControls ref={ctrlRef} enablePan={false} minDistance={2.2} maxDistance={isBus ? 18 : 11} maxPolarAngle={Math.PI / 2.05} autoRotate={spin} autoRotateSpeed={1.2} />
    </>
  );
}

export default function Scene3D({ appState, inputRef, onTelemetry, customGlbUrl, activeMissionIdx, queuesRef, onboardRef, refuelSignalRef, career, nextStopId }) {
  const tex = useMemo(() => getTextureSet(), []);
  const trafficRef = useRef([]);
  const playerRef = useRef({ x: -4.2, y: 0, z: 168, yaw: 0, speed: 0, halfW: 0.98, halfL: 2.38 });
  const signalsRef = useRef({});
  const crossingRef = useRef({ closed: false, approaching: false, trainX: -240 });
  const sparkRef = useRef({ trigger: false, x: 0, y: 0, z: 0 });
  const activeStopRef = useRef(null);
  const mode = appState.timeMode || 'day';
  const isSunset = mode === 'sunset';
  const isSunrise = mode === 'sunrise';
  const isNight = mode === 'night';
  const isRain = mode === 'rain';
  const isGarage = appState.screen === 'garage';
  const ed = VEHICLE_EDITIONS.find(e => e.id === appState.editionId) || VEHICLE_EDITIONS[0];
  const shownMission = activeMissionIdx !== undefined ? activeMissionIdx : appState.routeIdx;
  const fogColor = isNight ? '#0a1220' : isRain ? '#7d8fa0' : isSunset ? '#d99b6c' : isSunrise ? '#f2c1a0' : '#c9dceb';

  const isMobileGPU = typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 960 || window.innerHeight < 540);
  const useLite = appState.quality === 'mobile' || isMobileGPU;

  return (
    <div className="canvas-wrap">
      <Canvas
        shadows={useLite ? false : true}
        dpr={useLite ? [1, 1.15] : [1, 2]}
        camera={{ fov: isGarage ? 42 : 54, near: 0.14, far: useLite ? 750 : 1200, position: [4.6, 2.2, 5.2] }}
        gl={{ antialias: !useLite, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: isSunset ? 0.96 : 1.04 }}
      >
        <ambientLight intensity={isNight ? 0.25 : isRain ? 0.42 : 0.48} />
        <hemisphereLight args={[isNight ? 0x1e3a5f : isSunset ? 0xf4b082 : isSunrise ? 0xfed7aa : 0x9ec9f5, isNight ? 0x0f172a : 0x5c5346, isNight ? 0.45 : 0.9]} />
        <directionalLight
          castShadow={!useLite}
          position={isSunset ? [-160, 56, -120] : isSunrise ? [160, 48, -100] : [130, 180, 110]}
          intensity={isNight ? 0.45 : isRain ? 1.05 : isSunset ? 2.1 : 2.0}
          color={isNight ? '#93c5fd' : isSunset ? '#ffb46e' : isSunrise ? '#ffd1a3' : '#fff5e4'}
          shadow-mapSize={useLite ? [512, 512] : [2048, 2048]}
        />
        <Environment preset={isGarage ? 'studio' : isNight ? 'night' : isSunset ? 'sunset' : 'city'} />

        {isGarage ? (
          <GarageStage viewPreset={appState.garageView} spin={appState.garageSpin} isBus={ed.kind === 'bus'} />
        ) : (
          <>
            <fogExp2 attach="fog" args={[fogColor, isRain ? 0.0032 : isNight ? 0.0024 : isSunset ? 0.0017 : 0.00135]} />
            {!isNight && !isRain ? (
              <Sky sunPosition={isSunset ? [-160, 12, -120] : isSunrise ? [160, 14, -100] : [130, 80, 110]} turbidity={isSunset ? 9 : 4} rayleigh={isSunset ? 2.4 : 0.7} />
            ) : (
              <color attach="background" args={[isNight ? '#070f1c' : '#6f8194']} />
            )}
            <DelhiNCRWorld tex={tex} signalsRef={signalsRef} />
            <RouteGPSMarkers missionIdx={shownMission} />
            <TransitWorld queuesRef={queuesRef} activeStopRef={activeStopRef} nextStopId={nextStopId} />
            <IndianRailwayAndLife crossingRef={crossingRef} isRain={isRain} />
            <TrafficFleet trafficRef={trafficRef} playerRef={playerRef} signalsRef={signalsRef} crossingRef={crossingRef} density={appState.trafficDensity || 'normal'} />
            <CrashSparks sparkRef={sparkRef} />
          </>
        )}

        <ActivePlayerAndCamera
          appState={appState}
          inputRef={inputRef}
          trafficRef={trafficRef}
          playerRef={playerRef}
          signalsRef={signalsRef}
          crossingRef={crossingRef}
          sparkRef={sparkRef}
          queuesRef={queuesRef}
          activeStopRef={activeStopRef}
          onboardRef={onboardRef}
          refuelSignalRef={refuelSignalRef}
          career={career}
          onTelemetry={onTelemetry}
          customGlbUrl={customGlbUrl}
        />

        {appState.screen === 'playing' && appState.camMode === 'cockpit' && (
          <CockpitMirrorsPass playerRef={playerRef} isBus={ed.kind === 'bus'} />
        )}
      </Canvas>
    </div>
  );
}
