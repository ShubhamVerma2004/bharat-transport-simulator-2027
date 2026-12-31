/* =========================================================================
 * Complete Indian Railway System, Automatic Level Crossing,
 * Hindi+English Road Environment, Markets, Village, Pedestrians & Rain
 * ========================================================================= */
import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  RAILWAY, RAILWAY_STATIONS, HINDI_SIGNS, LOCAL_SHOPS, VILLAGE_HOUSES, SPEED_BREAKERS, PEDESTRIAN_PATHS
} from '../data/railway.js';
import { makeIndianPerson, makeAutoRickshaw, disposeObject3D } from '../engine/carFactory.js';
import { loadWAP7LocomotiveGLB, cloneWAP7 } from '../engine/wap7TrainLoader.js';
import { loadRealCoachGLB, buildRealCoachInstance } from '../engine/coachLoader.js';
import { getTextureSet } from '../engine/textures.js';
import { playTrainHorn, playCrossingBell } from '../engine/audio.js';

function makeBiLingualBoard(w, h, bg, border, line1, line2, fg1 = '#ffffff', fg2 = '#fde047') {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = border; ctx.lineWidth = 8; ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = fg1; ctx.textAlign = 'center';
  ctx.font = 'bold 42px Arial'; ctx.fillText(line1, w / 2, h * 0.44);
  ctx.fillStyle = fg2; ctx.font = 'bold 28px Arial'; ctx.fillText(line2, w / 2, h * 0.78);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

// 1. Broad-Gauge Railway Track Corridor (Ballast, Rails, Instanced Sleepers, OHE Masts & Wires)
function RailwayTrackCorridor() {
  const tex = useMemo(() => getTextureSet(), []);
  const sleeperRef = useRef();
  const len = RAILWAY.X_MAX - RAILWAY.X_MIN;
  const sleeperCount = 460;

  useEffect(() => {
    if (!sleeperRef.current) return;
    const dm = new THREE.Object3D();
    for (let i = 0; i < sleeperCount; i++) {
      dm.position.set(RAILWAY.X_MIN + (i / sleeperCount) * len, 0.14, RAILWAY.TRACK_Z);
      dm.updateMatrix();
      sleeperRef.current.setMatrixAt(i, dm.matrix);
    }
    sleeperRef.current.instanceMatrix.needsUpdate = true;
  }, [len]);

  return (
    <group>
      {/* Crushed-Granite Gravel Ballast Bed (realistic PBR!) */}
      <mesh position={[0, 0.06, RAILWAY.TRACK_Z]} receiveShadow>
        <boxGeometry args={[len, 0.14, 5.4]} />
        <meshStandardMaterial map={tex.ballast} bumpMap={tex.ballastBump} bumpScale={0.12} roughness={0.96} />
      </mesh>
      {/* Instanced Weathered Sleepers (1 draw call!) */}
      <instancedMesh ref={sleeperRef} args={[null, null, sleeperCount]}>
        <boxGeometry args={[0.38, 0.14, 2.85]} />
        <meshStandardMaterial color="#595047" roughness={0.92} />
      </instancedMesh>
      {/* Real Steel Rails: Rusty Web + Gleaming Silver Head proud above sleepers */}
      {[-0.84, 0.84].map(rz => (
        <group key={rz} position={[0, 0, RAILWAY.TRACK_Z + rz]}>
          <mesh position={[0, 0.25, 0]}><boxGeometry args={[len, 0.16, 0.16]} /><meshStandardMaterial color="#6b442a" metalness={0.62} roughness={0.55} /></mesh>
          <mesh position={[0, 0.35, 0]}><boxGeometry args={[len, 0.05, 0.1]} /><meshStandardMaterial color="#f1f5f9" metalness={0.96} roughness={0.14} /></mesh>
        </group>
      ))}
      {/* Overhead Electric (OHE) Catenary Masts & Power Wire */}
      {Array.from({ length: 17 }, (_, i) => {
        const mx = -320 + i * 40;
        if (Math.abs(mx) < 16) return null;
        return (
          <group key={mx} position={[mx, 0, RAILWAY.TRACK_Z - 3.6]}>
            <mesh position={[0, 4.4, 0]} castShadow><boxGeometry args={[0.32, 8.8, 0.32]} /><meshStandardMaterial color="#475569" metalness={0.7} /></mesh>
            <mesh position={[0, 7.6, 2.0]}><boxGeometry args={[0.2, 0.2, 4.2]} /><meshStandardMaterial color="#64748b" metalness={0.75} /></mesh>
          </group>
        );
      })}
      <mesh position={[0, 7.35, RAILWAY.TRACK_Z]}><boxGeometry args={[len, 0.05, 0.05]} /><meshBasicMaterial color="#1f2937" /></mesh>
      {/* Signal Cabin near NCR Junction */}
      <mesh position={[44, 3.2, RAILWAY.TRACK_Z - 7.5]} castShadow>
        <boxGeometry args={[7.5, 6.4, 4.5]} />
        <meshStandardMaterial color="#fed7aa" roughness={0.8} />
      </mesh>
      <mesh position={[44, 6.6, RAILWAY.TRACK_Z - 7.5]}><boxGeometry args={[8.4, 0.6, 5.2]} /><meshStandardMaterial color="#991b1b" /></mesh>
    </group>
  );
}

// 2. Authentic Indian Railways WAP-7 Electric Locomotive + LHB/ICF Coaches + Auto Level Crossing!
function IndianExpressTrainAndCrossing({ crossingRef }) {
  const trainRef = useRef();
  const gateNRef = useRef(), gateSRef = useRef();
  const redLMat = useMemo(() => new THREE.MeshBasicMaterial({ color: 0x3f0a0a }), []);
  const redRMat = useMemo(() => new THREE.MeshBasicMaterial({ color: 0x3f0a0a }), []);
  const stateRef = useRef({ x: -240, gateAnim: 0, hornPlayed: false, bellT: 0 });
  const signTex = useMemo(() => makeBiLingualBoard(384, 140, '#facc15', '#b91c1c', 'रेलवे फाटक', 'RAILWAY CROSSING', '#0f172a', '#b91c1c'), []);

  // Build detailed multi-part Indian Express train (WAP-7 red-white loco + 5 LHB/ICF coaches!)
  const trainObj = useMemo(() => {
    const g = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.75 });
    const white = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.28, metalness: 0.35, clearcoat: 0.6 });
    const red = new THREE.MeshPhysicalMaterial({ color: 0xc21807, roughness: 0.3, metalness: 0.35, clearcoat: 0.6 });
    const blue = new THREE.MeshPhysicalMaterial({ color: 0x1e40af, roughness: 0.34, metalness: 0.3, clearcoat: 0.5 });
    const silver = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.72 });
    const winMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1623, roughness: 0.08, metalness: 0.65 });
    const yellow = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    // Electric Locomotive (WAP-7 style, front = +X)
    const loco = new THREE.Group(); loco.name = 'PROC_LOCO'; loco.position.set(42, 0, 0);
    const lBase = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.75, 2.95), steel); lBase.position.y = 0.85; loco.add(lBase);
    const lBody = new THREE.Mesh(new THREE.BoxGeometry(15.6, 2.95, 2.98), white); lBody.position.y = 2.68; lBody.castShadow = true; loco.add(lBody);
    const lBand = new THREE.Mesh(new THREE.BoxGeometry(15.7, 0.65, 3.02), red); lBand.position.y = 2.15; loco.add(lBand);
    const lRoof = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.42, 2.68), silver); lRoof.position.y = 4.35; loco.add(lRoof);
    // Pantograph touching overhead catenary wire!
    const panto = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.7, 1.4), steel); panto.position.set(-3.2, 5.75, 0); loco.add(panto);
    const pTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 2.1), yellow); pTop.position.set(-3.2, 7.05, 0); loco.add(pTop);
    // Windshield & glowing headlamps
    const lWin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 2.4), winMat); lWin.position.set(7.82, 3.25, 0); loco.add(lWin);
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12), new THREE.MeshBasicMaterial({ color: 0xfff8dc }));
    hl.rotation.z = Math.PI / 2; hl.position.set(7.88, 3.92, 0); loco.add(hl);
    [-0.85, 0.85].forEach(z => {
      const fhl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.42), new THREE.MeshBasicMaterial({ color: 0xfff4c2 }));
      fhl.position.set(7.88, 1.45, z); loco.add(fhl);
      // Bogie wheels
      [-5.2, -3.4, 3.4, 5.2].forEach(wx => {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.22, 12), steel);
        wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.52, z > 0 ? 0.92 : -0.92); loco.add(wh);
      });
    });
    g.add(loco);

    // 5 Detailed LHB (Red-Grey) & ICF (Blue-Yellow) Passenger Coaches
    for (let i = 0; i < 5; i++) {
      const cx = 24 - i * 18.2;
      const isLHB = i < 3;
      const c = new THREE.Group(); c.name = `PROC_COACH_${i}`; c.position.set(cx, 0, 0);
      const under = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.65, 2.86), steel); under.position.y = 0.82; c.add(under);
      const body = new THREE.Mesh(new THREE.BoxGeometry(17.0, 2.88, 2.95), isLHB ? red : blue); body.position.y = 2.55; body.castShadow = true; c.add(body);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(17.04, 0.98, 2.98), isLHB ? silver : yellow);
      winBand.position.y = 2.76; c.add(winBand);
      // Coach Windows
      for (let w = -6.8; w <= 6.8; w += 1.7) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 3.02), winMat);
        win.position.set(w, 2.76, 0); c.add(win);
      }
      const roof = new THREE.Mesh(new THREE.BoxGeometry(17.1, 0.36, 2.85), silver); roof.position.y = 4.15; c.add(roof);
      // Vestibule gangway connector
      const gang = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.4, 1.9), steel); gang.position.set(9.1, 2.35, 0); c.add(gang);
      g.add(c);
    }
    return g;
  }, []);

  useFrame((state, rawDt) => {
    const dt = Math.min(0.05, rawDt);
    const S = stateRef.current;
    const t = state.clock.elapsedTime;
    S.x += RAILWAY.TRAIN_SPEED * dt;
    if (S.x > RAILWAY.X_MAX + 95) {
      S.x = RAILWAY.X_MIN - 95;
      S.hornPlayed = false;
    }
    if (trainRef.current) trainRef.current.position.set(S.x, 0.25, RAILWAY.TRACK_Z);

    // Train spans roughly [S.x - 58, S.x + 50]
    const headX = S.x + 50, tailX = S.x - 58;
    const approaching = headX > -RAILWAY.GATE_TRIGGER_DIST && tailX < RAILWAY.CROSSING_HALF_W + 18;
    if (headX > -RAILWAY.GATE_TRIGGER_DIST && headX < -30 && !S.hornPlayed) {
      S.hornPlayed = true;
      playTrainHorn();
    }

    S.gateAnim += ((approaching ? 1 : 0) - S.gateAnim) * Math.min(1, dt * 2.4);
    const angle = S.gateAnim * (Math.PI / 2 - 0.04); // 0 = open vertical, ~90° = closed horizontal!
    if (gateNRef.current) gateNRef.current.rotation.z = angle;
    if (gateSRef.current) gateSRef.current.rotation.z = -angle;

    if (approaching) {
      const flash = Math.floor(t * 4.5) % 2 === 0;
      redLMat.color.setHex(flash ? 0xff1f1f : 0x3f0a0a);
      redRMat.color.setHex(flash ? 0x3f0a0a : 0xff1f1f);
      S.bellT += dt;
      if (S.bellT > 0.72) { S.bellT = 0; playCrossingBell(); }
    } else {
      redLMat.color.setHex(0x2d0a0a);
      redRMat.color.setHex(0x2d0a0a);
    }

    crossingRef.current = { closed: S.gateAnim > 0.28 || approaching, approaching, trainX: S.x };
  });

  useEffect(() => {
    let cancelled = false;
    const mounted = [];
    const lhbLivery = { body: 0xc21807, stripe: 0xe2e8f0, roof: 0xd1d5db };
    const icfLivery = { body: 0x1e40af, stripe: 0xfacc15, roof: 0xcbd5e1 };

    loadWAP7LocomotiveGLB().then(master => {
      if (cancelled) return;
      const oldLoco = trainObj.getObjectByName('PROC_LOCO');
      if (oldLoco) oldLoco.visible = false;
      const realLoco = cloneWAP7(master, lhbLivery);
      realLoco.rotation.y = -Math.PI / 2;
      realLoco.position.set(42, -0.05, 0);
      trainObj.add(realLoco);
      mounted.push(realLoco);
    }).catch(() => {});

    loadRealCoachGLB().then(coachMaster => {
      if (cancelled) return;
      for (let i = 0; i < 5; i++) {
        const oldC = trainObj.getObjectByName(`PROC_COACH_${i}`);
        if (oldC) oldC.visible = false;
        const rc = buildRealCoachInstance(coachMaster, i < 3 ? lhbLivery : icfLivery, false);
        rc.rotation.y = -Math.PI / 2;
        rc.position.set(24 - i * 17.6, -0.05, 0);
        trainObj.add(rc);
        mounted.push(rc);
      }
    }).catch(() => {});

    return () => {
      cancelled = true;
      mounted.forEach(m => trainObj.remove(m));
      disposeObject3D(trainObj);
    };
  }, [trainObj]);

  return (
    <group>
      <group ref={trainRef}><primitive object={trainObj} /></group>

      {/* Level Crossing Gates (North & South of Track at x = 0) */}
      {[
        { z: RAILWAY.TRACK_Z - 5.2, side: -1, ref: gateNRef, signZ: -12 },
        { z: RAILWAY.TRACK_Z + 5.2, side: 1,  ref: gateSRef, signZ: 12 }
      ].map((gt, i) => (
        <group key={i}>
          {/* Gate Post */}
          <mesh position={[-13.8, 1.3, gt.z]}><boxGeometry args={[0.55, 2.6, 0.55]} /><meshStandardMaterial color="#facc15" /></mesh>
          {/* Animated Yellow-Black Crossing Barrier Arm */}
          <group ref={gt.ref} position={[-13.6, 1.55, gt.z]}>
            <mesh position={[0, 13.6, 0]}>
              <boxGeometry args={[0.24, 27.2, 0.24]} />
              <meshStandardMaterial color="#eab308" />
            </mesh>
            {[3, 8, 13, 18, 23].map(h => (
              <mesh key={h} position={[0, h, 0]}>
                <boxGeometry args={[0.28, 2.2, 0.28]} />
                <meshStandardMaterial color="#111827" />
              </mesh>
            ))}
          </group>
          {/* Twin Alternating Red Warning Lights */}
          <mesh position={[-13.8, 3.6, gt.z]}><boxGeometry args={[1.4, 0.65, 0.35]} /><meshStandardMaterial color="#0f172a" /></mesh>
          <mesh position={[-14.12, 3.6, gt.z + gt.side * 0.2]}><sphereGeometry args={[0.2, 10, 10]} /><primitive object={redLMat} attach="material" /></mesh>
          <mesh position={[-13.48, 3.6, gt.z + gt.side * 0.2]}><sphereGeometry args={[0.2, 10, 10]} /><primitive object={redRMat} attach="material" /></mesh>
          {/* Hindi+English Crossing Warning Board */}
          <mesh position={[14.8, 3.2, RAILWAY.TRACK_Z + gt.signZ]} rotation={[0, gt.side > 0 ? 0 : Math.PI, 0]}>
            <planeGeometry args={[5.2, 2.0]} />
            <meshBasicMaterial map={signTex} side={THREE.DoubleSide} />
          </mesh>
          {/* Road Stop Line */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, RAILWAY.TRACK_Z + gt.side * RAILWAY.CROSSING_STOP_Z]}>
            <planeGeometry args={[24, 0.7]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// 3. Indian Railway Stations (Large NCR Junction + Rural Sarai Gaon Halt)
function RailwayStation({ st }) {
  const boardTex = useMemo(() => makeBiLingualBoard(512, 160, '#facc15', '#111827', st.nameHi, `${st.nameEn}  (${st.code})`, '#111827', '#1e293b'), [st]);
  const staffRef = useRef();

  useEffect(() => {
    const g = staffRef.current; if (!g) return;
    const count = st.isLarge ? 7 : 3;
    for (let i = 0; i < count; i++) {
      const p = makeIndianPerson([0xe11d48, 0x2563eb, 0x16a34a, 0xf97316, 0x7c3aed][i % 5], 0xc68652, 0x1e293b);
      p.position.set(-st.length * 0.35 + i * 7.2, 1.05, -st.width / 2 - 2.6);
      g.add(p);
    }
    if (st.isLarge) {
      const a1 = makeAutoRickshaw(); a1.position.set(-14, 0.05, -st.width - 7.5); g.add(a1);
      const a2 = makeAutoRickshaw(); a2.position.set(-9, 0.05, -st.width - 7.5); g.add(a2);
    }
    return () => { while (g.children.length) { const c = g.children[0]; g.remove(c); disposeObject3D(c); } };
  }, [st]);

  return (
    <group position={[st.x, 0, st.z]}>
      {/* Main Elevated Platform */}
      <mesh position={[0, 0.52, -st.width / 2 - 2.1]} receiveShadow castShadow>
        <boxGeometry args={[st.length, 1.04, st.width]} />
        <meshStandardMaterial color="#b0b4b8" roughness={0.9} />
      </mesh>
      {/* Yellow Tactile Edge */}
      <mesh position={[0, 1.05, -2.25]}>
        <boxGeometry args={[st.length, 0.06, 0.38]} />
        <meshStandardMaterial color="#facc15" />
      </mesh>
      {/* Corrugated Shelter Roof */}
      <mesh position={[0, 4.4, -st.width / 2 - 2.1]} castShadow>
        <boxGeometry args={[st.length * 0.72, 0.25, st.width * 0.78]} />
        <meshStandardMaterial color={st.isLarge ? '#1e3a8a' : '#475569'} metalness={0.4} roughness={0.5} />
      </mesh>
      {/* Classic Yellow Hindi+English Indian Railway Name Board */}
      {[-st.length * 0.36, st.length * 0.36].map(bx => (
        <mesh key={bx} position={[bx, 2.7, -3.4]}>
          <boxGeometry args={[7.2, 2.2, 0.22]} />
          <meshBasicMaterial map={boardTex} />
        </mesh>
      ))}
      {/* Foot Overbridge & Ticket Hall for Large Junction */}
      {st.isLarge && (
        <>
          <mesh position={[0, 6.8, 0]} castShadow><boxGeometry args={[5.2, 0.65, 16.5]} /><meshStandardMaterial color="#cbd5e1" metalness={0.5} /></mesh>
          <mesh position={[0, 3.4, -6.5]}><boxGeometry args={[4.8, 6.8, 1.2]} /><meshStandardMaterial color="#64748b" /></mesh>
          <mesh position={[0, 3.4, 6.5]}><boxGeometry args={[4.8, 6.8, 1.2]} /><meshStandardMaterial color="#64748b" /></mesh>
          {/* Second Opposite Platform */}
          <mesh position={[0, 0.52, st.width / 2 + 2.1]} receiveShadow><boxGeometry args={[st.length, 1.04, st.width]} /><meshStandardMaterial color="#b0b4b8" roughness={0.9} /></mesh>
          {/* Ticket Office Building */}
          <mesh position={[12, 3.1, -st.width - 5.2]} castShadow><boxGeometry args={[20, 6.2, 6.2]} /><meshStandardMaterial color="#fde68a" roughness={0.85} /></mesh>
        </>
      )}
      <group ref={staffRef} />
    </group>
  );
}

// 4. Hindi+English Highway Signs, Speed Breakers, Markets, Tea Stalls, Village & Agricultural Fields
function IndianEnvironmentAndPedestrians() {
  const pedRef = useRef();
  const actorsRef = useRef([]);

  const signTexes = useMemo(() => HINDI_SIGNS.map(s => makeBiLingualBoard(512, 160, s.bg, '#ffffff', s.l1, s.l2)), []);
  const shopTexes = useMemo(() => LOCAL_SHOPS.map(s => makeBiLingualBoard(512, 128, s.accent, '#ffffff', s.hi, s.en)), []);

  useEffect(() => {
    const g = pedRef.current; if (!g) return;
    const list = [];
    PEDESTRIAN_PATHS.forEach((pd, i) => {
      const m = makeIndianPerson(pd.outfit, i % 2 === 0 ? 0xc68652 : 0xd69e72, i % 3 === 0 ? 0x1e293b : 0x3f2e21);
      m.scale.setScalar(pd.scale || 1);
      if (pd.axis === 'x') m.position.set(pd.x0 + 6 * (i % 3), 0.14, pd.z);
      else m.position.set(pd.x, 0.22, pd.z0 + (pd.z1 - pd.z0) * ((i * 0.29) % 0.9));
      g.add(m);
      list.push({ ...pd, mesh: m, phase: i * 1.3 });
    });
    // Static chatting shopkeepers / commuters at tea stall
    LOCAL_SHOPS.forEach((sh, i) => {
      const keeper = makeIndianPerson(0xf8fafc, 0xc68652, 0x1e293b);
      keeper.position.set(sh.x + (sh.x < 0 ? 4.5 : -4.5), 0.12, sh.z);
      g.add(keeper);
    });
    actorsRef.current = list;
    return () => { while (g.children.length) { const c = g.children[0]; g.remove(c); disposeObject3D(c); } };
  }, []);

  useFrame((state, rawDt) => {
    const dt = Math.min(0.05, rawDt);
    const t = state.clock.elapsedTime;
    actorsRef.current.forEach(a => {
      const { legL, legR, armL, armR } = a.mesh.userData;
      const swing = Math.sin(t * 7.5 + a.phase) * 0.45;
      legL.rotation.x = swing; legR.rotation.x = -swing;
      armL.rotation.x = -swing * 0.6; armR.rotation.x = swing * 0.6;

      if (a.axis === 'x') {
        a.mesh.position.x += a.dir * a.spd * dt;
        a.mesh.rotation.y = a.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        if (a.mesh.position.x > a.x1) a.dir = -1;
        if (a.mesh.position.x < a.x0) a.dir = 1;
      } else {
        a.mesh.position.z += a.dir * a.spd * dt;
        a.mesh.rotation.y = a.dir > 0 ? 0 : Math.PI;
        if (a.mesh.position.z > a.z1) a.dir = -1;
        if (a.mesh.position.z < a.z0) a.dir = 1;
      }
    });
  });

  return (
    <group>
      {/* Hindi+English Highway Direction Signboards */}
      {HINDI_SIGNS.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]} rotation={[0, s.yaw, 0]}>
          <mesh position={[0, 3.0, 0]}><cylinderGeometry args={[0.14, 0.16, 6.0, 8]} /><meshStandardMaterial color="#475569" /></mesh>
          <mesh position={[0, 5.4, 0.1]}><boxGeometry args={[6.6, 2.2, 0.16]} /><meshBasicMaterial map={signTexes[i]} /></mesh>
        </group>
      ))}

      {/* Yellow-Black Speed Breakers */}
      {SPEED_BREAKERS.map((sb, i) => (
        <mesh key={i} position={[sb.x, 0.08, sb.z]}>
          <boxGeometry args={[sb.w, 0.16, 1.4]} />
          <meshStandardMaterial color="#eab308" roughness={0.8} />
        </mesh>
      ))}

      {/* Local Indian Shops, Tea Stall (चाय की टपरी) & Roadside Dhaba */}
      {LOCAL_SHOPS.map((sh, i) => (
        <group key={i} position={[sh.x, 0, sh.z]} rotation={[0, sh.yaw, 0]}>
          <mesh position={[0, 2.3, 0]} castShadow><boxGeometry args={[10.5, 4.6, 6.2]} /><meshStandardMaterial color={sh.color} roughness={0.85} /></mesh>
          <mesh position={[0, 3.9, 3.16]}><planeGeometry args={[9.8, 1.8]} /><meshBasicMaterial map={shopTexes[i]} /></mesh>
          <mesh position={[0, 2.8, 4.2]}><boxGeometry args={[10.5, 0.2, 2.4]} /><meshStandardMaterial color={sh.accent} /></mesh>
        </group>
      ))}

      {/* Green Paddy & Golden Wheat Agricultural Fields + Indian Village Houses */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-118, 0.01, 305]}><planeGeometry args={[86, 58]} /><meshStandardMaterial color="#4d7c0f" roughness={0.98} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-68, 0.01, 305]}><planeGeometry args={[34, 58]} /><meshStandardMaterial color="#ca8a04" roughness={0.98} /></mesh>
      {VILLAGE_HOUSES.map((h, i) => (
        <group key={i} position={[h.x, 0, h.z]}>
          <mesh position={[0, h.h / 2, 0]} castShadow><boxGeometry args={[h.w, h.h, h.d]} /><meshStandardMaterial color={h.col} roughness={0.94} /></mesh>
          <mesh position={[0, h.h + 0.55, 0]}><boxGeometry args={[h.w + 0.8, 1.1, h.d + 0.8]} /><meshStandardMaterial color={h.roof} roughness={0.9} /></mesh>
        </group>
      ))}

      {/* Animated Indian Pedestrians */}
      <group ref={pedRef} />
    </group>
  );
}

// 5. Lightweight Instanced Rain Streaks (only rendered when weather/timeMode === 'rain'!)
function RainSystem() {
  const ref = useRef();
  const count = 700;
  const drops = useMemo(() => Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 140,
    y: Math.random() * 48,
    z: (Math.random() - 0.5) * 140 + 120,
    spd: 28 + Math.random() * 14
  })), []);
  const dm = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, rawDt) => {
    if (!ref.current) return;
    const dt = Math.min(0.05, rawDt);
    drops.forEach((d, i) => {
      d.y -= d.spd * dt;
      if (d.y < 0) d.y = 48;
      dm.position.set(d.x, d.y, d.z);
      dm.scale.set(1, 1, 1);
      dm.updateMatrix();
      ref.current.setMatrixAt(i, dm.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      <boxGeometry args={[0.04, 1.4, 0.04]} />
      <meshBasicMaterial color="#cbd5e1" transparent opacity={0.48} />
    </instancedMesh>
  );
}

export default function IndianRailwayAndLife({ crossingRef, isRain }) {
  return (
    <group>
      <RailwayTrackCorridor />
      <IndianExpressTrainAndCrossing crossingRef={crossingRef} />
      {RAILWAY_STATIONS.map(st => <RailwayStation key={st.id} st={st} />)}
      <IndianEnvironmentAndPedestrians />
      {isRain && <RainSystem />}
    </group>
  );
}
