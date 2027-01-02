/* =========================================================================
 * BHARAT TRANSPORT SIMULATOR 2027 — FULL, ALIVE Metro & Railways Simulator
 * Now visually rich just like Delhi NCR city mode!
 *   - METRO: Elevated viaduct over live road traffic, NCR glass skyscrapers,
 *     branching trees, streetlights, concourse stations, waiting passengers,
 *     opposite-track AI Metro & lit underground tunnel!
 *   - RAILWAYS: Textured grass/fields, Indian villages, towns, distant hills,
 *     foot overbridges, PF1/PF2 stations, waiting passengers, auto-rickshaws,
 *     level crossings, instanced trees & opposite-track passing AI Express!
 * ========================================================================= */
import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Sky, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { clamp, lerp } from '../data/catalog.js';
import { getTextureSet } from '../engine/textures.js';
import { loadGLBTrain, loadGLBStation } from '../engine/glbHub.js';
import { getTrainLivery } from '../engine/coachLoader.js';
import { disposeObject3D, makeIndianPerson, makeAutoRickshaw, makeCar } from '../engine/carFactory.js';
import {
  playTrainHorn, playChime, updateVehicleLoop, stopAllLoops,
  playMetroAnnouncement, playRailAnnouncement, playMetroRush
} from '../engine/audio.js';

const STATION_SPACING = 340;
// Alternate stopping platform EVERY 2 stations:
// Stn 0,1 -> PF 1 (LEFT track 0.0m) | Stn 2,3 -> PF 2 (RIGHT track 4.6m) | Stn 4,5 -> PF 1 ...
const getStationPlatformTrack = idx => Math.floor(idx / 2) % 2;

function makeStationBoard(hi, en, bg, fg, border) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 148;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 148);
  ctx.strokeStyle = border; ctx.lineWidth = 8; ctx.strokeRect(5, 5, 502, 138);
  ctx.fillStyle = fg; ctx.textAlign = 'center';
  ctx.font = 'bold 40px Arial'; ctx.fillText(hi || en, 256, 62);
  ctx.font = 'bold 28px Arial'; ctx.fillText(en.toUpperCase(), 256, 112);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

function CustomUploadedStation({ position = [0, 0, 0], hi, en, code, bg = '#facc15', fg = '#111827' }) {
  const grpRef = useRef();
  useEffect(() => {
    let cancelled = false;
    let mounted = null;
    loadGLBStation('/models/glb/varanasi_station_connected.glb', {
      keepRealScale: true,
      railAlignY: 0.36,
      hi, en, code, bg, fg
    }).then(st => {
      if (cancelled || !grpRef.current) return;
      mounted = st;
      grpRef.current.add(mounted);
    }).catch(() => {});
    return () => {
      cancelled = true;
      if (mounted && grpRef.current) grpRef.current.remove(mounted);
    };
  }, [hi, en, code, bg, fg]);
  return <group ref={grpRef} position={position} />;
}

// Detailed multi-part Indian Railways Locomotive + Coaches (Zero plain boxes!)
function buildIndianRailRake(trainSpec, realLocoMaster = null, realCoachMaster = null) {
  const g = new THREE.Group();
  const isVande = trainSpec.style === 'vande' || trainSpec.style === 'namo';
  const isDoubleDecker = trainSpec.style === 'doubledecker';
  const isSteam = trainSpec.style === 'steam';
  const isDiesel = trainSpec.style === 'diesel';
  const isFreight = trainSpec.style === 'freight';
  const livery = getTrainLivery(trainSpec);
  const mainMat = new THREE.MeshPhysicalMaterial({ color: livery.body, roughness: 0.28, metalness: 0.32, clearcoat: 0.72 });
  const stripeMat = new THREE.MeshPhysicalMaterial({ color: livery.stripe, roughness: 0.32, metalness: 0.25 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.55 });
  const silverMat = new THREE.MeshStandardMaterial({ color: livery.roof, roughness: 0.3, metalness: 0.78 });
  const winMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1623, roughness: 0.06, metalness: 0.65, clearcoat: 1 });
  let hlMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  const tlMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const wheels = [];

  if (realLocoMaster && !isVande && !isSteam && !isDiesel) {
    // Mount user's uploaded REAL 3D WAP-7 GLB Locomotive tinted to match LHB Red / ICF Blue+Yellow / Express livery!
    const realLoco = cloneWAP7(realLocoMaster, livery);
    if (realLoco.userData?.hlMat) hlMat = realLoco.userData.hlMat;
    g.add(realLoco);
  } else {
  const loco = new THREE.Group();
  if (isVande) {
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.05, 3.35, 19.5), mainMat); body.position.set(0, 2.35, 0); body.castShadow = true; loco.add(body);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.85, 4.2, 4), mainMat);
    nose.rotation.set(-Math.PI / 2, Math.PI / 4, 0); nose.position.set(0, 1.9, -11.4); loco.add(nose);
    const band = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.55, 19.6), stripeMat); band.position.set(0, 1.95, 0); loco.add(band);
    const ws = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.05, 0.14), winMat); ws.position.set(0, 2.85, -9.8); loco.add(ws);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.35, 18.8), silverMat); roof.position.set(0, 4.18, 0); loco.add(roof);
  } else if (isSteam) {
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 9.2, 16), steelMat);
    boiler.rotation.x = Math.PI / 2; boiler.position.set(0, 2.25, -1.5); loco.add(boiler);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.85, 4.2), stripeMat); cab.position.set(0, 2.75, 4.2); loco.add(cab);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.5, 12), steelMat); stack.position.set(0, 3.85, -5.0); loco.add(stack);
  } else {
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.72, 17.5), steelMat); base.position.set(0, 0.86, 0); loco.add(base);
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.04, 3.05, isDiesel ? 16.5 : 16.8), mainMat); body.position.set(0, 2.72, 0); body.castShadow = true; loco.add(body);
    const band = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.68, 16.9), stripeMat); band.position.set(0, 2.15, 0); loco.add(band);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.4, 15.8), silverMat); roof.position.set(0, 4.42, 0); loco.add(roof);
    const ws = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.88, 0.14), winMat); ws.position.set(0, 3.35, -8.42); loco.add(ws);
    if (!isDiesel) {
      const panto = new THREE.Group(); panto.name = 'PANTO'; panto.position.set(0, 4.65, 2.8);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.85, 0.9), steelMat); arm.position.y = 0.92; panto.add(arm);
      const pan = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.18), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); pan.position.y = 1.92; panto.add(pan);
      loco.add(panto);
    }
  }
  const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.16), hlMat); h1.position.set(-0.92, 1.45, isVande ? -11.6 : -8.55);
  const h2 = h1.clone(); h2.position.x = 0.92;
  const hTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 12), hlMat); hTop.rotation.x = Math.PI / 2; hTop.position.set(0, 3.92, isVande ? -9.85 : -8.55);
  loco.add(h1, h2, hTop);
  g.add(loco);
  }

  const coachCount = Math.min(8, trainSpec.coaches || 0);
  for (let i = 0; i < coachCount; i++) {
    const cz = (isVande ? 19.8 : realLocoMaster ? 18.8 : 18.2) + i * 17.6;
    if (realCoachMaster && !isFreight && !isVande) {
      // Use uploaded REAL 3D Coach GLB (from Coaches (1).rar) dynamically painted in LHB Red / ICF Blue+Yellow / Express colors!
      const rc = buildRealCoachInstance(realCoachMaster, livery, isDoubleDecker);
      rc.position.set(0, 0, cz);
      if (rc.userData?.wheels?.length) wheels.push(...rc.userData.wheels);
      if (i === coachCount - 1) {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 0.16), tlMat); tl.position.set(0, 1.5, 8.45); rc.add(tl);
      }
      g.add(rc);
      continue;
    }
    const c = new THREE.Group(); c.position.set(0, 0, cz);
    // Flexible dark vestibule coupler linking coaches & locomotive seamlessly
    const coupler = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.2, 1.3), steelMat);
    coupler.position.set(0, 2.35, -8.8);
    c.add(coupler);
    const under = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.62, 16.8), steelMat); under.position.y = 0.82; c.add(under);
    if (isFreight) {
      const wagon = new THREE.Mesh(new THREE.BoxGeometry(2.86, 2.55, 16.2), mainMat); wagon.position.y = 2.4; wagon.castShadow = true; c.add(wagon);
      const band = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.34, 16.26), stripeMat); band.position.y = 2.1; c.add(band);
    } else if (isDoubleDecker) {
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.04, 3.65, 16.6), mainMat); body.position.y = 2.85; body.castShadow = true; c.add(body);
      const band = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.42, 16.64), stripeMat); band.position.y = 2.85; c.add(band);
      for (let wz = -6.4; wz <= 6.4; wz += 1.8) {
        const wUp = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.62, 1.15), winMat); wUp.position.set(0, 3.72, wz); c.add(wUp);
        const wLo = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.58, 1.15), winMat); wLo.position.set(0, 1.92, wz); c.add(wLo);
      }
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.3, 16.6), silverMat); roof.position.y = 4.8; c.add(roof);
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.98, 2.95, 16.6), mainMat); body.position.y = 2.6; body.castShadow = true; c.add(body);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.96, 16.64), isVande ? winMat : stripeMat); winBand.position.y = 2.82; c.add(winBand);
      if (!isVande) {
        for (let wz = -6.4; wz <= 6.4; wz += 1.8) {
          const wn = new THREE.Mesh(new THREE.BoxGeometry(3.06, 0.72, 1.1), winMat); wn.position.set(0, 2.82, wz); c.add(wn);
        }
      }
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.34, 16.6), silverMat); roof.position.y = 4.22; c.add(roof);
    }
    [-6.0, -4.5, 4.5, 6.0].forEach(wz => {
      [-1.05, 1.05].forEach(wx => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.22, 12), steelMat);
        w.rotation.z = Math.PI / 2; w.position.set(wx, 0.48, wz); c.add(w); wheels.push(w);
      });
    });
    if (i === coachCount - 1) {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 0.16), tlMat); tl.position.set(0, 1.4, 8.45); c.add(tl);
    }
    g.add(c);
  }
  g.userData = { wheels, hlMat };
  return g;
}

// Rich Full Delhi NCR City (for Metro) OR Indian Villages/Fields/Towns (for Railways)!
function CorridorScenery({ isMetro, totalLen, tex, lineColor }) {
  const grpRef = useRef();

  useEffect(() => {
    const g = grpRef.current; if (!g) return;
    const concreteMat = new THREE.MeshStandardMaterial({ map: tex.concrete, roughness: 0.88 });
    const barkMat = new THREE.MeshStandardMaterial({ map: tex.bark, roughness: 0.94 });
    const neemMat = new THREE.MeshStandardMaterial({ map: tex.leafNeem, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.86 });
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72 });
    const lampGlow = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });

    const addTree = (tx, tz, scale = 1, baseY = 0) => {
      const t = new THREE.Group(); t.position.set(tx, baseY, tz); t.scale.setScalar(scale);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 4.4, 7), barkMat); tr.position.y = 2.2; t.add(tr);
      for (let b = 0; b < 4; b++) {
        const a = (b / 4) * Math.PI * 2;
        const c = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.8), neemMat);
        c.position.set(Math.cos(a) * 1.2, 5.0 + (b % 2) * 0.6, Math.sin(a) * 1.2); c.rotation.set(0.25, a, 0); t.add(c);
      }
      g.add(t);
    };

    if (isMetro) {
      // === FULL DELHI NCR CITY UNDER & AROUND THE ELEVATED METRO VIADUCT ===
      const roadTex = tex.road4.clone(); roadTex.needsUpdate = true; roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping;
      roadTex.repeat.set(1, Math.max(8, totalLen / 28));
      const road = new THREE.Mesh(new THREE.PlaneGeometry(34, totalLen + 300), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.88 }));
      road.rotation.x = -Math.PI / 2; road.position.set(0, -8.5, -totalLen / 2 + 120); road.receiveShadow = true; g.add(road);

      // Concrete Viaduct Deck + Side Parapets + Tall Cylindrical Piers down to street (-8.5m!)
      const vDeck = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.3, totalLen + 260), concreteMat);
      vDeck.position.set(0, -0.7, -totalLen / 2 + 120); g.add(vDeck);
      [-5.1, 5.1].forEach(px => {
        const par = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.4, totalLen + 260), concreteMat);
        par.position.set(px, 0.45, -totalLen / 2 + 120); g.add(par);
      });
      for (let z = 140; z > -totalLen + 80; z -= 34) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 8.2, 10), concreteMat);
        pier.position.set(0, -4.6, z); pier.castShadow = true; g.add(pier);
        // Streetlights lining BOTH sides of the road below
        [-19, 19].forEach(lx => {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 7.6, 6), lampMat);
          pole.position.set(lx, -4.7, z); g.add(pole);
          const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.35), lampGlow);
          bulb.position.set(lx - Math.sign(lx) * 1.1, -1.0, z); g.add(bulb);
        });
      }

      // Dense Glass Curtain-Wall NCR Skyscrapers & Office Towers on BOTH sides!
      for (let z = 120; z > -totalLen + 60; z -= 54) {
        [-1, 1].forEach((side, si) => {
          const h = 38 + ((Math.abs(z) * 17 + si * 29) % 72);
          const w = 22 + ((Math.abs(z) + si * 11) % 14);
          const d = 24 + ((Math.abs(z) * 3) % 12);
          const pbr = tex.facadePBR[(Math.abs(Math.round(z)) + si) % 5];
          const map = pbr.map.clone(); map.needsUpdate = true; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(Math.max(1, Math.round(w / 14)), Math.max(1, Math.round(h / 24)));
          const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshPhysicalMaterial({ map, roughness: 0.42, metalness: 0.45, clearcoat: 0.65 }));
          b.position.set(side * (36 + w / 2 + ((Math.abs(z) % 14))), h / 2 - 8.5, z);
          b.castShadow = false; b.receiveShadow = true; g.add(b);
          const pod = new THREE.Mesh(new THREE.BoxGeometry(w + 2.5, 5, d + 2.5), concreteMat);
          pod.position.set(b.position.x, -6.0, z); g.add(pod);
          // Branching NCR street trees between road & skyscrapers
          addTree(side * 24.5, z + 18, 1.1, -8.5);
        });
      }
      // Subtle Metro line colored fascia accent along viaduct
      const strip = new THREE.Mesh(new THREE.BoxGeometry(10.35, 0.34, totalLen + 260), new THREE.MeshBasicMaterial({ color: lineColor }));
      strip.position.set(0, -0.35, -totalLen / 2 + 120); g.add(strip);
    } else {
      // === FULL INDIAN RAILWAYS COUNTRYSIDE, FIELDS, VILLAGES, TREES & TOWNS ===
      // Lush green paddy & golden mustard/wheat agricultural field strips
      for (let z = 120; z > -totalLen + 40; z -= 88) {
        [-1, 1].forEach((side, si) => {
          const isGold = ((Math.abs(Math.round(z)) + si) % 2 === 0);
          const field = new THREE.Mesh(new THREE.PlaneGeometry(78, 76), new THREE.MeshStandardMaterial({ color: isGold ? 0xca8a04 : 0x4d7c0f, roughness: 0.98 }));
          field.rotation.x = -Math.PI / 2; field.position.set(side * 58, 0.01, z); g.add(field);

          // Village houses cluster every ~176m
          if (Math.abs(Math.round(z)) % 176 === 0) {
            for (let k = 0; k < 3; k++) {
              const hx = side * (26 + k * 14);
              const hz = z - 16 + k * 18;
              const hh = 4.2 + (k % 2) * 2.2;
              const house = new THREE.Mesh(new THREE.BoxGeometry(9.5, hh, 7.5), new THREE.MeshStandardMaterial({ color: [0xe7d5b8, 0xd6e3d0, 0xfde68a][k % 3], roughness: 0.92 }));
              house.position.set(hx, hh / 2, hz); g.add(house);
              const roof = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.9, 8.4), new THREE.MeshStandardMaterial({ color: k % 2 === 0 ? 0x9a3412 : 0x475569 }));
              roof.position.set(hx, hh + 0.45, hz); g.add(roof);
            }
          }
          // Trackside branching trees flanking both sides
          addTree(side * (16 + (Math.abs(z) % 10)), z + 20, 1.05 + (si * 0.15), 0);
          addTree(side * (24 + (Math.abs(z) % 12)), z - 22, 0.92, 0);
        });
      }
      // Rolling distant hills on left & right horizon
      const hillMat = new THREE.MeshStandardMaterial({ color: 0x5c7042, roughness: 0.98 });
      for (let z = 60; z > -totalLen; z -= 240) {
        [-1, 1].forEach(side => {
          const hill = new THREE.Mesh(new THREE.ConeGeometry(120, 56 + (Math.abs(z) % 28), 8), hillMat);
          hill.position.set(side * 220, 26, z); g.add(hill);
        });
      }
    }

    return () => { while (g.children.length) { const c = g.children[0]; g.remove(c); disposeObject3D(c); } };
  }, [isMetro, totalLen, tex, lineColor]);

  return <group ref={grpRef} />;
}

// Live Street Traffic under Metro Viaduct + Opposite-Track Passing REAL GLB AI Train!
function AmbientCorridorTraffic({ isMetro, totalLen, lineColor, lineId, playerTrainId, activeRef }) {
  const carsRef = useRef([]);
  const aiTrainRef = useRef();
  const grpRef = useRef();
  const aiMountRef = useRef();
  const aiTrackRef = useRef(1); // 0 -> LEFT (0.0m), 1 -> RIGHT (4.6m)

  useEffect(() => {
    const g = grpRef.current; if (!g) return;
    if (isMetro) {
      const cars = [];
      const colors = [0xdc2626, 0x2563eb, 0xf1f5f9, 0xfacc15, 0x0f5148, 0xea580c];
      for (let i = 0; i < 12; i++) {
        const dir = i % 2 === 0 ? -1 : 1;
        const c = makeCar(['sedan', 'suv', 'sports'][i % 3], colors[i % colors.length], true);
        c.rotation.y = dir < 0 ? Math.PI / 2 : -Math.PI / 2;
        c.position.set(dir * 8.5, -8.46, 120 - i * 95);
        g.add(c);
        cars.push({ mesh: c, dir, spd: 14 + (i % 4) * 3 });
      }
      carsRef.current = cars;
    }
    return () => { while (g.children.length) { const c = g.children[0]; g.remove(c); disposeObject3D(c); } };
  }, [isMetro]);

  // Load 100% REAL GLB train for passing opposite-track AI traffic!
  useEffect(() => {
    const mount = aiMountRef.current;
    if (!mount) return;
    let cancelled = false;
    let loaded = null;
    const url = isMetro
      ? (lineId === 'aqua' ? '/models/glb/metro/noida_metro_4coach.glb' : '/models/glb/metro/delhi_metro_4coach.glb')
      : (playerTrainId === 'vb_express'
          ? '/models/glb/trains/wap7_lhb_full_rake.glb'
          : '/models/glb/trains/vande_bharat_train.glb');
    loadGLBTrain(url, {
      railHeadY: 0.36,
      stripeHex: isMetro ? lineColor : null
    }).then(realTrain => {
      if (cancelled) return;
      loaded = realTrain;
      mount.add(realTrain);
    }).catch(err => console.warn('[ai_train_glb] Failed to load:', url, err));
    return () => {
      cancelled = true;
      if (loaded && mount) mount.remove(loaded);
    };
  }, [isMetro, lineId, lineColor, playerTrainId]);

  useFrame((_, rawDt) => {
    const dt = Math.min(0.05, rawDt);
    if (isMetro) {
      carsRef.current.forEach(c => {
        c.mesh.position.z += c.dir * c.spd * dt;
        if (c.mesh.position.z < -totalLen) c.mesh.position.z = 160;
        if (c.mesh.position.z > 160) c.mesh.position.z = -totalLen;
      });
    }
    if (aiTrainRef.current) {
      aiTrainRef.current.position.z += 28 * dt;
      if (aiTrainRef.current.position.z > 180) {
        aiTrainRef.current.position.z = -totalLen;
        // Always spawn on opposite track to the player so zero head-on collisions!
        aiTrackRef.current = activeRef?.current?.track === 1 ? 0 : 1;
      }
      aiTrainRef.current.position.x = aiTrackRef.current === 1 ? 4.6 : 0.0;
    }
  });

  return (
    <group>
      <group ref={grpRef} />
      <group ref={aiTrainRef} position={[4.6, 0, -260]} rotation={[0, Math.PI, 0]}>
        <group ref={aiMountRef} />
      </group>
    </group>
  );
}

// X-Shaped Scissor Crossover (Diamond Track Switch) linking Track 1 (x=0) ↔ Track 2 (x=4.6)
function DiamondCrossover({ z }) {
  const rustyMat = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x6b442a, metalness: 0.65, roughness: 0.55 }), []);
  const shinyMat = useMemo(() => new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.16 }), []);
  const diagLen = Math.hypot(4.6, 26);
  const angle = Math.atan2(4.6, 26);
  return (
    <group position={[2.3, 0.28, z]}>
      {/* Two diagonal crossing steel rails + twin bright rail heads */}
      {[-angle, angle].map((ang, k) => (
        <group key={k} rotation={[0, ang, 0]}>
          {[-0.84, 0.84].map(off => (
            <group key={off} position={[off, 0, 0]}>
              <mesh><boxGeometry args={[0.14, 0.14, diagLen]} /><primitive object={rustyMat} attach="material" /></mesh>
              <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.09, 0.05, diagLen]} /><primitive object={shinyMat} attach="material" /></mesh>
            </group>
          ))}
        </group>
      ))}
      {/* Switch sleepers spanning both tracks */}
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} position={[0, -0.09, -13 + i * 2.0]} receiveShadow>
          <boxGeometry args={[7.4, 0.12, 0.34]} />
          <meshStandardMaterial color="#4a3d31" roughness={0.94} />
        </mesh>
      ))}
      {/* Glowing Indian Railways Switch Point Indicator Post at crossover entry & exit */}
      {[-13.5, 13.5].map(sz => (
        <group key={sz} position={[-3.4, 0, sz]}>
          <mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.08, 0.1, 2.8, 8]} /><meshStandardMaterial color="#334155" /></mesh>
          <mesh position={[0, 2.85, 0]}><boxGeometry args={[0.68, 0.68, 0.18]} /><meshStandardMaterial color="#111827" /></mesh>
          <mesh position={[0, 2.85, 0.1]}><boxGeometry args={[0.46, 0.46, 0.06]} /><meshBasicMaterial color="#f59e0b" /></mesh>
          <mesh position={[0, 2.85, -0.1]}><boxGeometry args={[0.46, 0.46, 0.06]} /><meshBasicMaterial color="#f59e0b" /></mesh>
        </group>
      ))}
    </group>
  );
}

// Iconic Indian Railways Steel Truss Girder Bridge spanning a shimmering River!
function RailwayRiverBridge({ z }) {
  const steelMat = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x7c2d12, metalness: 0.65, roughness: 0.45 }), []);
  const stoneMat = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92 }), []);
  const span = 128;
  return (
    <group position={[2.3, 0, z]}>
      {/* Wide Blue River passing beneath the Railway Bridge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5.2, 0]}>
        <planeGeometry args={[280, span - 8]} />
        <meshPhysicalMaterial color="#0369a1" roughness={0.14} metalness={0.35} clearcoat={0.95} />
      </mesh>
      {/* Stone Masonry River Piers */}
      {[-42, 0, 42].map(pz => (
        <mesh key={pz} position={[0, -2.8, pz]} castShadow>
          <boxGeometry args={[12.5, 5.2, 4.2]} />
          <primitive object={stoneMat} attach="material" />
        </mesh>
      ))}
      {/* Bridge Concrete Deck Slab */}
      <mesh position={[0, -0.18, 0]}><boxGeometry args={[11.2, 0.55, span]} /><primitive object={stoneMat} attach="material" /></mesh>
      {/* Classic Red-Oxide Steel Through-Truss Side Girders & Overhead Braces */}
      {[-5.3, 5.3].map(gx => (
        <group key={gx} position={[gx, 0, 0]}>
          <mesh position={[0, 7.6, 0]}><boxGeometry args={[0.45, 0.55, span]} /><primitive object={steelMat} attach="material" /></mesh>
          <mesh position={[0, 0.35, 0]}><boxGeometry args={[0.5, 0.55, span]} /><primitive object={steelMat} attach="material" /></mesh>
          {Array.from({ length: 9 }, (_, i) => {
            const pz = -56 + i * 14;
            return (
              <React.Fragment key={i}>
                <mesh position={[0, 4.0, pz]}><boxGeometry args={[0.38, 7.6, 0.38]} /><primitive object={steelMat} attach="material" /></mesh>
                {i < 8 && (
                  <>
                    <mesh position={[0, 4.0, pz + 7]} rotation={[Math.PI * 0.28, 0, 0]}>
                      <boxGeometry args={[0.26, 9.8, 0.26]} /><primitive object={steelMat} attach="material" />
                    </mesh>
                  </>
                )}
              </React.Fragment>
            );
          })}
        </group>
      ))}
      {/* Overhead Cross-Portal Bracing */}
      {[-42, -14, 14, 42].map(bz => (
        <mesh key={bz} position={[0, 7.6, bz]}><boxGeometry args={[11.0, 0.42, 0.42]} /><primitive object={steelMat} attach="material" /></mesh>
      ))}
    </group>
  );
}

// Classic Indian Railways Heritage Junction Station Building (Red Sandstone + Cream + Clock Dome!)
function HeritageJunctionBuilding({ z }) {
  const redSand = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x993a2e, roughness: 0.85 }), []);
  const cream = useMemo(() => new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.82 }), []);
  const roofMat = useMemo(() => new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.35 }), []);
  return (
    <group position={[-15.5, 0, z]}>
      {/* Main Heritage Building Block */}
      <mesh position={[0, 4.8, 0]} castShadow receiveShadow><boxGeometry args={[11, 9.6, 46]} /><primitive object={redSand} attach="material" /></mesh>
      {/* Cream Cornices & Pillars */}
      <mesh position={[5.6, 8.9, 0]}><boxGeometry args={[0.7, 1.0, 47]} /><primitive object={cream} attach="material" /></mesh>
      <mesh position={[5.6, 4.6, 0]}><boxGeometry args={[0.5, 0.6, 47]} /><primitive object={cream} attach="material" /></mesh>
      {[-16, -8, 0, 8, 16].map(pz => (
        <mesh key={pz} position={[5.7, 2.3, pz]}><boxGeometry args={[0.9, 4.6, 0.9]} /><primitive object={cream} attach="material" /></mesh>
      ))}
      {/* Iconic Central Heritage Clock Dome Cupola */}
      <mesh position={[0, 11.4, 0]}><boxGeometry args={[7.4, 3.6, 10]} /><primitive object={cream} attach="material" /></mesh>
      <mesh position={[0, 14.8, 0]}><sphereGeometry args={[3.8, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><primitive object={redSand} attach="material" /></mesh>
      <mesh position={[0, 19.0, 0]}><cylinderGeometry args={[0.14, 0.25, 2.2, 8]} /><primitive object={roofMat} attach="material" /></mesh>
      {/* Glowing Station Clock Faces */}
      {[5.05, -5.05].map(dz => (
        <mesh key={dz} position={[0, 11.6, dz]}><circleGeometry args={[1.3, 16]} /><meshBasicMaterial color="#fffbeb" /></mesh>
      ))}
      <mesh position={[3.75, 11.6, 0]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[1.3, 16]} /><meshBasicMaterial color="#fffbeb" /></mesh>
    </group>
  );
}

// Detailed Station Props (Waiting Indian Passengers walking/boarding on the active PF 1 or PF 2!)
function StationCrowdAndProps({ isMetro, pfTrack = 0, stZ, stationIdx, activeRef }) {
  const grpRef = useRef();
  const actorsRef = useRef([]);
  const isRight = pfTrack === 1;
  const stX = isRight ? 9.8 : -5.2;

  useEffect(() => {
    const g = grpRef.current; if (!g) return;
    const colors = [0xe11d48, 0x2563eb, 0x16a34a, 0xf59e0b, 0x7c3aed, 0xea580c];
    const actors = [];
    for (let i = 0; i < 8; i++) {
      const p = makeIndianPerson(colors[i % colors.length], i % 2 === 0 ? 0xc68652 : 0xd69e72, 0x1e293b);
      const bx = isRight ? (stX - 1.2 - (i % 2) * 1.0) : (stX + 1.2 + (i % 2) * 1.0);
      const bz = -21 + i * 6;
      p.position.set(bx, 1.32, bz);
      p.rotation.y = isRight ? -Math.PI / 2 : Math.PI / 2;
      g.add(p);
      actors.push({ mesh: p, bx, bz, idx: i });
    }
    actorsRef.current = actors;
    if (!isMetro) {
      const a1 = makeAutoRickshaw(); a1.position.set(-14, 0.05, 8); g.add(a1);
      const a2 = makeAutoRickshaw(); a2.position.set(-14, 0.05, -8); g.add(a2);
    }
    return () => { actorsRef.current = []; while (g.children.length) { const c = g.children[0]; g.remove(c); disposeObject3D(c); } };
  }, [isMetro, stX, isRight]);

  useFrame((state, rawDt) => {
    const dt = Math.min(0.05, rawDt);
    const t = state.clock.elapsedTime;
    const isActive = activeRef.current.nextIdx === stationIdx;
    const doorOpen = activeRef.current.doorOpen;
    const relTrainZ = activeRef.current.z - stZ;
    actorsRef.current.forEach(a => {
      const { legL, legR, armL, armR } = a.mesh.userData || {};
      if (isActive && doorOpen) {
        const tx = isRight ? 6.6 : -2.0;
        const tz = lerp(a.bz, relTrainZ, 0.25);
        a.mesh.position.x = lerp(a.mesh.position.x, tx, dt * 1.8);
        a.mesh.position.z = lerp(a.mesh.position.z, tz, dt * 1.4);
        const swing = Math.sin(t * 9 + a.idx) * 0.5;
        if (legL) { legL.rotation.x = swing; legR.rotation.x = -swing; armL.rotation.x = -swing * 0.6; armR.rotation.x = swing * 0.6; }
      } else {
        a.mesh.position.x = lerp(a.mesh.position.x, a.bx, dt * 2.5);
        a.mesh.position.z = lerp(a.mesh.position.z, a.bz, dt * 2.5);
        if (legL) { legL.rotation.x = 0; legR.rotation.x = 0; armL.rotation.x = Math.sin(t * 1.8 + a.idx) * 0.08; armR.rotation.x = -Math.sin(t * 1.8 + a.idx) * 0.08; }
      }
    });
  });

  return <group ref={grpRef} />;
}

// Pulsing Green Stop / Boarding Beacon Strip dynamically placed on PF 1 (LEFT) or PF 2 (RIGHT)!
function GreenStopZone({ stationIdx, pfTrack = 0, activeRef }) {
  const matRef = useRef();
  const pfMatRef = useRef();
  const beamRef = useRef();
  const beaconRef = useRef();
  const tx = pfTrack === 1 ? 4.6 : 0.0;
  const pfEdgeX = pfTrack === 1 ? 7.8 : -3.2;
  const archL = pfTrack === 1 ? 2.5 : -3.2;
  const archR = pfTrack === 1 ? 7.8 : 2.1;
  useFrame(state => {
    const isNext = activeRef.current.nextIdx === stationIdx;
    const p = 0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 4.2);
    if (matRef.current) matRef.current.opacity = isNext ? (0.50 + p * 0.34) : 0.28;
    if (pfMatRef.current) pfMatRef.current.opacity = isNext ? (0.62 + p * 0.25) : 0.36;
    if (beamRef.current) beamRef.current.visible = isNext;
    if (beaconRef.current) {
      beaconRef.current.visible = isNext;
      beaconRef.current.position.y = 6.4 + p * 0.65;
    }
  });
  return (
    <group>
      {/* Green Glowing Track Stopping Strip (right on active PF rails!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[tx, 0.44, 0]}>
        <planeGeometry args={[3.4, 56]} />
        <meshBasicMaterial ref={matRef} color="#22c55e" transparent opacity={0.58} side={THREE.DoubleSide} />
      </mesh>
      {/* Bright Green Passenger Entry / Exit Boarding Zone along active Platform Edge! */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pfEdgeX, 1.35, 0]}>
        <planeGeometry args={[3.1, 56]} />
        <meshBasicMaterial ref={pfMatRef} color="#16a34a" transparent opacity={0.62} side={THREE.DoubleSide} />
      </mesh>
      {/* Bright Green Overhead Arch Marker right at the stop point */}
      <mesh position={[archL, 3.3, 0]}><boxGeometry args={[0.28, 4.4, 0.28]} /><meshBasicMaterial color="#22c55e" /></mesh>
      <mesh position={[archR, 3.3, 0]}><boxGeometry args={[0.28, 4.4, 0.28]} /><meshBasicMaterial color="#22c55e" /></mesh>
      <mesh position={[(archL + archR) / 2, 5.4, 0]}><boxGeometry args={[5.6, 0.42, 0.42]} /><meshBasicMaterial color="#22c55e" /></mesh>
      {/* Tall Translucent Green Beam & Floating Beacon visible 250m+ away! */}
      <mesh ref={beamRef} position={[tx, 12, 0]}>
        <cylinderGeometry args={[0.35, 2.4, 24, 14, 1, true]} />
        <meshBasicMaterial color="#22c55e" transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={beaconRef} position={[tx, 6.4, 0]}>
        <octahedronGeometry args={[1.05, 0]} />
        <meshBasicMaterial color="#4ade80" />
      </mesh>
    </group>
  );
}

function RailWorldAndController({ mode, lineOrRoute, trainSpec, ctrlRef, keysRef, camMode, onTelemetry }) {
  const { camera } = useThree();
  const tex = useMemo(() => getTextureSet(), []);
  const trainGroupRef = useRef();
  const sleeperRef = useRef();
  const sigMatsRef = useRef([]);
  const modelRef = useRef(null);
  const phys = useRef({
    z: 0, x: 0, yaw: 0, speed: 0, dist: 0, nextIdx: 1, doorOpen: false, onboard: 0,
    autoWait: 0, servedIdx: 0, lastSpadIdx: -1, announcedIdx: -1, brakePsi: 72,
    dwellLeft: 0, waitingActive: false, greenClearFlash: 0,
    committedTrack: 0, switchActive: false, switchZ: null, switchFromX: 0, switchToTrack: 0,
    switchBlockedMsg: '', switchMsgTimer: 0, switchDir: '',
    clockSec: 8 * 3600 + 25 * 60
  });
  const activeRef = useRef({ nextIdx: 1, doorOpen: false, z: 0, track: 0 });
  const lastHud = useRef(0);

  const isMetro = mode === 'metro';
  const stations = lineOrRoute?.stations || [{ en: 'Start', hi: 'शुरू' }, { en: 'End', hi: 'अंत' }];
  // Real X-Crossover switch Z centers between every pair of stations!
  const crossoverZs = useMemo(
    () => Array.from({ length: Math.max(1, stations.length - 1) }, (_, i) => -i * STATION_SPACING - 106),
    [stations.length]
  );
  const totalLen = (stations.length - 1) * STATION_SPACING + 420;
  const lineColor = isMetro ? (lineOrRoute?.color || '#eab308') : '#c21807';
  const maxKmh = isMetro ? (lineOrRoute?.maxKmh || 80) : Math.min(trainSpec?.topKmh || 130, lineOrRoute?.maxKmh || 140);
  const capacity = isMetro ? 1200 : (trainSpec?.cat === 'freight' ? 0 : 720);

  // Stretch instanced sleepers cleanly across the FULL route length (never stop early!)
  const sleeperCount = 1200;
  useEffect(() => {
    if (!sleeperRef.current) return;
    const dm = new THREE.Object3D();
    const perTrack = Math.floor(sleeperCount / 2);
    const step = (totalLen + 200) / perTrack;
    let idx = 0;
    [0, 4.6].forEach(tx => {
      for (let i = 0; i < perTrack; i++) {
        dm.position.set(tx, 0.20, 175 - i * step);
        dm.updateMatrix();
        sleeperRef.current.setMatrixAt(idx++, dm.matrix);
      }
    });
    sleeperRef.current.count = idx;
    sleeperRef.current.instanceMatrix.needsUpdate = true;
  }, [sleeperCount, totalLen]);

  useEffect(() => {
    const mount = trainGroupRef.current; if (!mount) return;
    let cancelled = false;
    const clear = () => { if (modelRef.current) { mount.remove(modelRef.current); disposeObject3D(modelRef.current); modelRef.current = null; } };
    clear();

    const fallback = buildIndianRailRake(isMetro ? { style: 'vande', color: 0xe2e8f0, stripe: new THREE.Color(lineColor).getHex(), coaches: 4 } : trainSpec);
    modelRef.current = fallback; mount.add(fallback);

    if (isMetro) {
      const metroUrl = lineOrRoute?.id === 'aqua'
        ? '/models/glb/metro/noida_metro_4coach.glb'
        : '/models/glb/metro/delhi_metro_4coach.glb';
      loadGLBTrain(metroUrl, { railHeadY: 0.36, stripeHex: lineColor, alignFrontZ: -12 }).then(realMetro => {
        if (cancelled) return;
        clear();
        modelRef.current = realMetro; mount.add(realMetro);
      }).catch(err => console.warn('[metro_glb] Failed to load:', metroUrl, err));
    } else if (trainSpec) {
      const railUrl = trainSpec.glbUrl || '/models/glb/trains/wap7_lhb_full_rake.glb';
      loadGLBTrain(railUrl, { railHeadY: 0.36, alignFrontZ: -12 }).then(realRake => {
        if (cancelled) return;
        clear();
        modelRef.current = realRake; mount.add(realRake);
      }).catch(err => console.warn('[rail_glb] Failed to load:', railUrl, err));
    }
    return () => { cancelled = true; clear(); };
  }, [isMetro, lineColor, lineOrRoute?.id, trainSpec?.id, trainSpec?.glbUrl]);

  useEffect(() => {
    phys.current = {
      z: 0, x: 0, yaw: 0, speed: 0, dist: 0, nextIdx: 1, doorOpen: false, onboard: isMetro ? 180 : 320,
      autoWait: 0, servedIdx: 0, lastSpadIdx: -1, announcedIdx: -1, brakePsi: 72,
      dwellLeft: 0, waitingActive: false, greenClearFlash: 0,
      committedTrack: 0, switchActive: false, switchZ: null, switchFromX: 0, switchToTrack: 0,
      switchBlockedMsg: '', switchMsgTimer: 0, switchDir: '',
      clockSec: 8 * 3600 + 25 * 60
    };
  }, [lineOrRoute?.id, trainSpec?.id, isMetro]);

  useEffect(() => {
    return () => { stopAllLoops(); };
  }, []);

  const boards = useMemo(() => stations.map(st => makeStationBoard(st.hi, st.en, isMetro ? lineColor : '#facc15', isMetro ? '#ffffff' : '#111827', isMetro ? '#ffffff' : '#111827')), [stations, isMetro, lineColor]);

  useFrame((state, rawDt) => {
    const dt = Math.min(0.05, rawDt);
    const t = state.clock.elapsedTime;
    const P = phys.current;
    const C = ctrlRef.current;

    const nextStZ = -P.nextIdx * STATION_SPACING;
    const distToNext = Math.abs(P.z - nextStZ);
    const atStation = distToNext < 28 && P.nextIdx < stations.length;
    const signedDist = P.z - nextStZ;

    const sigCycle = (t + P.nextIdx * 11) % 34;
    const signal = sigCycle < 20 ? 'G' : sigCycle < 26 ? 'Y' : 'R';
    sigMatsRef.current.forEach((m, i) => {
      if (!m) return;
      if (i === P.nextIdx) m.color.setHex(signal === 'G' ? 0x22c55e : signal === 'Y' ? 0xfacc15 : 0xef4444);
      else m.color.setHex(0x22c55e);
    });

    // === 1. STRICT REAL-LIFE X-CROSSOVER ONLY TRACK SWITCHING + AUTO-PLATFORM ROUTING ===
    // Every 2 stations, required platform alternates PF 1 (LEFT 0.0m) ↔ PF 2 (RIGHT 4.6m)!
    const targetPfTrack = getStationPlatformTrack(P.nextIdx);
    const needPlatformSwitch = P.committedTrack !== targetPfTrack;
    const CROSS_HALF = 13; // exact half-length of 26m diagonal scissor crossover
    // Find nearest crossover ahead (or currently overlapping)
    let nearCrossZ = null;
    let minAbsCross = Infinity;
    let nextCrossAheadDist = null;
    for (let i = 0; i < crossoverZs.length; i++) {
      const cz = crossoverZs[i];
      const dz = P.z - cz; // > 0 when train is approaching cz (moving toward -Z)
      const adz = Math.abs(dz);
      if (adz < minAbsCross) { minAbsCross = adz; nearCrossZ = cz; }
      if (dz >= -CROSS_HALF && (nextCrossAheadDist === null || dz < nextCrossAheadDist)) {
        nextCrossAheadDist = Math.max(0, Math.round(dz - CROSS_HALF));
      }
    }
    const atCrossoverEntry = nearCrossZ !== null && Math.abs(P.z - nearCrossZ) <= CROSS_HALF + 8;
    const approachingCrossover = nextCrossAheadDist !== null && nextCrossAheadDist > 0 && nextCrossAheadDist <= 65;

    if (P.switchMsgTimer > 0) {
      P.switchMsgTimer = Math.max(0, P.switchMsgTimer - dt);
      if (P.switchMsgTimer === 0) P.switchBlockedMsg = '';
    }

    const nearPlatform = stations.some((_, idx) => Math.abs(P.z - (-idx * STATION_SPACING)) < 40);

    // AUTO-DRIVE automatically switches tracks at the X-crossover to reach the required PF 1 / PF 2!
    if (C.autoDrive && !P.switchActive && needPlatformSwitch && atCrossoverEntry && !nearPlatform) {
      C.targetTrack = targetPfTrack;
    }

    const requestedTrack = C.targetTrack === 1 ? 1 : 0;

    // Only accept a track-change command when train is AT an actual crossover switch!
    if (!P.switchActive && requestedTrack !== P.committedTrack) {
      if (atCrossoverEntry && !nearPlatform) {
        P.switchActive = true;
        P.switchZ = nearCrossZ;
        P.switchFromX = P.committedTrack === 1 ? 4.6 : 0.0;
        P.switchToTrack = requestedTrack;
        P.switchDir = requestedTrack === 1 ? 'L → R' : 'R → L';
        P.switchBlockedMsg = '';
        P.switchMsgTimer = 0;
      } else {
        // Hard block: straight rails have NO switch! Keep train firmly on current track.
        C.targetTrack = P.committedTrack;
        const distTxt = nextCrossAheadDist !== null ? `Next X-Crossover: ${nextCrossAheadDist} m` : 'No crossover ahead';
        P.switchBlockedMsg = `Straight track par switch nahi hai! ${distTxt}`;
        P.switchMsgTimer = 2.6;
      }
    }

    // Follow the REAL 26m diagonal scissor crossover rail geometry!
    let switching = false;
    if (P.switchActive && P.switchZ !== null) {
      const cz = P.switchZ;
      const entryZ = cz + CROSS_HALF;
      const exitZ = cz - CROSS_HALF;
      const endX = P.switchToTrack === 1 ? 4.6 : 0.0;
      const u = clamp((entryZ - P.z) / (CROSS_HALF * 2), 0, 1);
      // Smooth S-curve along the exact X-crossover rails (derivative=0 at entry & exit!)
      const s = u * u * (3 - 2 * u);
      const dsDu = 6 * u * (1 - u);
      P.x = lerp(P.switchFromX, endX, s);
      const slope = ((endX - P.switchFromX) * dsDu) / (CROSS_HALF * 2);
      P.yaw = -Math.atan(slope);
      switching = true;

      if (P.z <= exitZ) {
        // Completed crossing onto destination track — lock straight onto steel rails!
        P.committedTrack = P.switchToTrack;
        C.targetTrack = P.committedTrack;
        P.x = endX;
        P.yaw = 0;
        P.switchActive = false;
        P.switchZ = null;
        P.switchDir = '';
        switching = false;
      } else if (P.z >= entryZ + 6 && P.speed <= 0) {
        // Reversed cleanly back out before entering switch — cancel back to original track
        P.x = P.switchFromX;
        P.yaw = 0;
        P.switchActive = false;
        P.switchZ = null;
        P.switchDir = '';
        C.targetTrack = P.committedTrack;
        switching = false;
      }
    } else {
      P.x = P.committedTrack === 1 ? 4.6 : 0.0;
      P.yaw = lerp(P.yaw, 0, dt * 8);
    }
    if (P.greenClearFlash > 0) P.greenClearFlash = Math.max(0, P.greenClearFlash - dt);

    // Caution speed limit (40 km/h while physically riding across the X-crossover!)
    const activeSpeedLimitKmh = switching ? Math.min(maxKmh, 40) : maxKmh;
    const maxMs = activeSpeedLimitKmh / 3.6;

    // === 2. STRICT DEPARTURE / GREEN-ZONE TIMER LOCK ===
    // Train CANNOT leave or cross Green stop zone while waiting timer is active!
    if (atStation && P.servedIdx !== P.nextIdx && Math.abs(P.speed) < 0.8 && !P.waitingActive) {
      if (C.doorOpen || C.autoDrive) {
        P.waitingActive = true;
        P.dwellLeft = isMetro ? 15 : 25;
        C.doorOpen = true;
        onTelemetry({ event: 'announce', station: stations[P.nextIdx] });
      }
    }
    const departureLocked = P.waitingActive && P.dwellLeft > 0;

    // === 3. SMART AUTO-DRIVE (Works on BOTH Metro & Indian Railways!) ===
    let throttle = C.throttle, brake = C.brake;
    if (C.autoDrive) {
      if (departureLocked || (atStation && P.servedIdx !== P.nextIdx && Math.abs(P.speed) < 0.8)) {
        throttle = 0; brake = 1;
      } else if (P.servedIdx !== P.nextIdx && signedDist < 105 && signedDist > 0) {
        // Smooth station stop into Green Stop Zone
        throttle = 0;
        brake = clamp(1 - signedDist / 115, 0.25, 0.95);
        if (signedDist < 12) brake = 1;
      } else if (signal === 'R' && signedDist < 75 && signedDist > 8) {
        // Respect Red signal automatically
        throttle = 0; brake = 0.9;
      } else {
        // Auto-match exact active speed limit (drops to 40 km/h automatically during track switch!)
        const targetMs = (switching ? Math.min(maxKmh, 40) : maxKmh * 0.95) / 3.6;
        if (P.speed < targetMs - 0.8) { throttle = 7; brake = 0; }
        else if (P.speed > targetMs + 0.6) { throttle = 0; brake = 0.55; }
        else { throttle = 2; brake = 0; }
      }
    }

    const powerOn = C.pantoUp || trainSpec?.style === 'diesel' || trainSpec?.style === 'steam';
    const baseAccel = isMetro ? 2.85 : (trainSpec?.accel || 1.05) * 2.2;
    const K = keysRef?.current || {};
    const revDir = C.reverser === 'REV' ? -1 : C.reverser === 'FWD' ? 1 : 0;

    // Hard lock inside Green Stop Zone until dwell countdown reaches 0!
    if (departureLocked) {
      P.speed = 0;
      C.doorOpen = true;
      P.brakePsi = lerp(P.brakePsi, 56, dt * 4);
    } else if (C.eBrake || K.right) {
      P.speed *= Math.max(0, 1 - dt * 6.8);
      if (Math.abs(P.speed) < 0.35) P.speed = 0;
      P.brakePsi = lerp(P.brakePsi, 0, dt * 6);
    } else if (K.left) {
      const bDecel = isMetro ? 9.5 : 6.8;
      if (Math.abs(P.speed) <= bDecel * dt) P.speed = 0;
      else P.speed -= Math.sign(P.speed) * bDecel * dt;
      P.brakePsi = lerp(P.brakePsi, 24, dt * 5);
    } else if (K.up && powerOn) {
      C.doorOpen = false;
      P.speed += baseAccel * 2.8 * dt;
      P.brakePsi = lerp(P.brakePsi, 72, dt * 4);
    } else if (K.down && powerOn) {
      C.doorOpen = false;
      P.speed -= baseAccel * 2.4 * dt;
      P.brakePsi = lerp(P.brakePsi, 66, dt * 4);
    } else if (C.doorOpen) {
      P.speed = 0;
      P.brakePsi = lerp(P.brakePsi, 60, dt * 3);
    } else {
      if (powerOn && (C.autoDrive || revDir !== 0) && throttle > 0) {
        const dir = C.autoDrive ? 1 : revDir;
        P.speed += dir * (throttle / 8) * baseAccel * dt;
      }
      if (brake > 0) {
        const bDecel = (isMetro ? 2.8 : 1.8) * brake;
        if (Math.abs(P.speed) <= bDecel * dt) P.speed = 0;
        else P.speed -= Math.sign(P.speed) * bDecel * dt;
      }
      if (throttle === 0 && brake === 0) P.speed *= Math.max(0, 1 - dt * 0.22);
      P.brakePsi = lerp(P.brakePsi, clamp(72 - brake * 38, 22, 72), dt * 3.5);
    }
    // Enforce crossover caution speed limit smoothly while switching tracks!
    if (switching && Math.abs(P.speed) > maxMs) {
      P.speed = lerp(P.speed, Math.sign(P.speed) * maxMs, clamp(dt * 3.2, 0, 1));
    }
    P.speed = clamp(P.speed, -14, maxMs);

    const prevZ = P.z;
    P.z = clamp(P.z - P.speed * dt, -(stations.length - 1) * STATION_SPACING - 30, 30);
    P.dist += Math.abs(P.z - prevZ);

    if (modelRef.current) {
      modelRef.current.userData?.wheels?.forEach(w => { w.rotation.x -= (P.speed / 0.45) * dt; });
      const panto = modelRef.current.getObjectByName?.('PANTO');
      if (panto) panto.scale.y = lerp(panto.scale.y, C.pantoUp ? 1 : 0.28, dt * 4);
      if (modelRef.current.userData?.hlMat) modelRef.current.userData.hlMat.color.setHex(C.headlight ? 0xfff8dc : 0x334155);
    }
    if (trainGroupRef.current) {
      trainGroupRef.current.position.set(P.x, 0.26, P.z);
      trainGroupRef.current.rotation.y = P.yaw;
    }
    activeRef.current = { nextIdx: P.nextIdx, doorOpen: Boolean(C.doorOpen || P.doorOpen), z: P.z, track: P.committedTrack };

    if (signedDist < 140 && signedDist > 110 && P.announcedIdx !== P.nextIdx && stations[P.nextIdx]) {
      P.announcedIdx = P.nextIdx;
      playChime('success');
      if (isMetro) playMetroAnnouncement();
      else playRailAnnouncement();
      onTelemetry({ event: 'announce', station: stations[P.nextIdx] });
    }
    // Live looping Delhi Metro interior ride OR Indian Railways track clatter!
    updateVehicleLoop(isMetro ? 'metro' : 'rail', Math.abs(P.speed) * 3.6, true);
    // Metro tunnel swoosh sound when passing through the arched underground tunnel
    if (isMetro && Math.abs(P.z - (-STATION_SPACING * 1.5)) < 26 && Math.abs(P.speed) > 4 && !P.tunnelSwooshDone) {
      P.tunnelSwooshDone = true;
      playMetroRush();
    } else if (isMetro && Math.abs(P.z - (-STATION_SPACING * 1.5)) > 65) {
      P.tunnelSwooshDone = false;
    }
    P.clockSec += dt * 4; // gentle realistic railway clock flow
    const hh = String(Math.floor(P.clockSec / 3600) % 24).padStart(2, '0');
    const mm = String(Math.floor((P.clockSec % 3600) / 60)).padStart(2, '0');
    const ss = String(Math.floor(P.clockSec % 60)).padStart(2, '0');
    const istClock = `${hh}:${mm}:${ss}`;

    // Dwell / Wait Countdown at Station when stopped with doors open!
    if (atStation && Math.abs(P.speed) < 0.8 && C.doorOpen && !P.waitingActive && P.servedIdx !== P.nextIdx) {
      P.waitingActive = true;
      P.dwellLeft = isMetro ? 15 : 25;
      onTelemetry({ event: 'announce', station: stations[P.nextIdx] });
    }
    if (P.waitingActive) {
      P.dwellLeft = Math.max(0, P.dwellLeft - dt);
      if (P.dwellLeft <= 0) {
        P.waitingActive = false;
        P.servedIdx = P.nextIdx;
        C.doorOpen = false;
        P.greenClearFlash = 3.5;
        const delta = isMetro ? 90 : 120;
        const dropped = Math.min(P.onboard, Math.floor(delta * 0.6));
        const boarded = Math.min(Math.max(0, capacity - (P.onboard - dropped)), delta);
        P.onboard = P.onboard - dropped + boarded;
        const fare = (isMetro ? 30 : 140) * Math.max(10, dropped);
        playChime('success');
        onTelemetry({ event: 'station_stop', station: stations[P.nextIdx], dropped, boarded, fare });
        if (P.nextIdx < stations.length - 1) P.nextIdx += 1;
      }
    }
    if (signal === 'R' && prevZ > nextStZ + 12 && P.z <= nextStZ + 12 && Math.abs(P.speed) > 1 && P.lastSpadIdx !== P.nextIdx) {
      P.lastSpadIdx = P.nextIdx; playChime('violation'); onTelemetry({ event: 'spad' });
    }
    if (C.hornTrigger) { C.hornTrigger = false; playTrainHorn(); }

    const fz = modelRef.current?.userData?.frontZ ?? (isMetro ? -12.0 : -12.0);
    if (camMode === 'cabin') {
      // Positioned cleanly OUTSIDE the front windshield nose so zero opaque body mesh blocks the view!
      camera.position.set(P.x, isMetro ? 2.65 : 3.15, P.z + fz - 0.65);
      camera.lookAt(P.x, isMetro ? 1.05 : 1.35, P.z + fz - 62);
    } else if (camMode === 'chase') {
      camera.position.lerp(new THREE.Vector3(P.x + 11.5, 12.2, P.z + 36), clamp(dt * 5, 0, 1));
      camera.lookAt(P.x, 2.6, P.z + fz + 8);
    } else if (camMode === 'side') {
      camera.position.lerp(new THREE.Vector3(P.x + 28, 6.2, P.z + fz + 22), clamp(dt * 5, 0, 1));
      camera.lookAt(P.x, 2.4, P.z + fz + 18);
    } else if (camMode === 'front') {
      camera.position.set(P.x + 2.2, 3.6, P.z + fz - 18);
      camera.lookAt(P.x, 2.4, P.z + fz + 16);
    } else if (camMode === 'interior') {
      // Elevated roof-cab panoramic driver overlook showing nose + full track ahead!
      camera.position.set(P.x, 5.15, P.z + fz + 3.2);
      camera.lookAt(P.x, 1.35, P.z + fz - 58);
    }

    if (t - lastHud.current > 0.08) {
      lastHud.current = t;
      const spdMs = Math.max(1, Math.abs(P.speed));
      const etaSec = Math.round(Math.max(0, signedDist) / spdMs);
      const waitBoard = [
        { no: isMetro ? 'M-104' : '12002', name: isMetro ? 'Yellow Shuttle' : 'Shatabdi Exp', pf: 'PF 2', waitSec: Math.max(0, Math.round(145 - (t % 145))) },
        { no: isMetro ? 'M-209' : '22436', name: isMetro ? 'Rapid Loop' : 'Vande Bharat', pf: 'PF 1', waitSec: Math.max(0, Math.round(230 - (t % 230))) },
        { no: isMetro ? 'M-312' : '12952', name: isMetro ? 'Airport Exp' : 'Rajdhani Exp', pf: 'PF 3', waitSec: Math.max(0, Math.round(310 - (t % 310))) }
      ];
      onTelemetry({
        kmh: Math.round(Math.abs(P.speed) * 3.6),
        maxKmh: activeSpeedLimitKmh,
        routeMaxKmh: maxKmh,
        distKm: P.dist / 1000,
        nextStation: stations[P.nextIdx] || stations[stations.length - 1],
        stationIdx: P.nextIdx, totalStations: stations.length,
        distToNext: Math.round(Math.max(0, signedDist)), signal, atStation,
        onboard: P.onboard, capacity, brakePsi: Math.round(P.brakePsi),
        dwellLeft: Math.ceil(P.dwellLeft), waitingActive: P.waitingActive,
        departureLocked,
        greenClearFlash: P.greenClearFlash > 0,
        track: P.committedTrack,
        targetPfTrack,
        needPlatformSwitch,
        wrongPlatform: atStation && needPlatformSwitch,
        switching,
        switchDir: P.switchDir,
        switchBlockedMsg: P.switchBlockedMsg,
        atCrossoverEntry,
        approachingCrossover,
        nextCrossDist: nextCrossAheadDist,
        nearPlatform,
        istClock, etaSec, waitBoard,
        progress: clamp(P.nextIdx / Math.max(1, stations.length - 1), 0, 1)
      });
    }
  });

  return (
    <group>
      {/* Textured Ground Terrain (City concrete under elevated Metro, lush grass for Railways!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, isMetro ? -8.52 : -0.04, -totalLen / 2 + 120]} receiveShadow>
        <planeGeometry args={[620, totalLen + 360]} />
        <meshStandardMaterial map={isMetro ? tex.concrete : tex.grass} roughness={0.96} />
      </mesh>

      {/* Textured Crushed-Granite Ballast Bed (both tracks!) */}
      <mesh position={[2.3, 0.08, -totalLen / 2 + 120]} receiveShadow>
        <boxGeometry args={[10.4, 0.16, totalLen + 260]} />
        <meshStandardMaterial map={tex.ballast} bumpMap={tex.ballastBump} bumpScale={0.14} roughness={0.96} />
      </mesh>
      {/* Instanced Concrete/Weathered Sleepers clearly visible on BOTH Tracks! */}
      <instancedMesh ref={sleeperRef} args={[null, null, sleeperCount]}>
        <boxGeometry args={[2.85, 0.12, 0.36]} />
        <meshStandardMaterial color="#595047" roughness={0.92} />
      </instancedMesh>
      {/* Real Steel I-Beam Rails: Rusty Web + Gleaming Silver Rail Head proud above sleepers! */}
      {[0, 4.6].map(tx => (
        <React.Fragment key={tx}>
          {[-0.84, 0.84].map(rx => (
            <group key={rx} position={[tx + rx, 0, -totalLen / 2 + 120]}>
              <mesh position={[0, 0.28, 0]}>
                <boxGeometry args={[0.16, 0.16, totalLen + 260]} />
                <meshStandardMaterial color="#6b442a" metalness={0.62} roughness={0.56} />
              </mesh>
              <mesh position={[0, 0.38, 0]}>
                <boxGeometry args={[0.1, 0.06, totalLen + 260]} />
                <meshStandardMaterial color="#f1f5f9" metalness={0.96} roughness={0.14} />
              </mesh>
              {/* Dark Steel Fastener Strips */}
              <mesh position={[0, 0.22, 0]}>
                <boxGeometry args={[0.28, 0.04, totalLen + 260]} />
                <meshStandardMaterial color="#1f2937" roughness={0.8} />
              </mesh>
            </group>
          ))}
        </React.Fragment>
      ))}
      {/* Real X-Shaped Scissor Crossovers (Diamond Track Switches) between EVERY pair of stations! */}
      {crossoverZs.map(cz => <DiamondCrossover key={cz} z={cz} />)}
      {/* Overhead Electric Wire + Catenary Portals */}
      {[0, 4.6].map(tx => (
        <mesh key={tx} position={[tx, 7.2, -totalLen / 2 + 120]}>
          <boxGeometry args={[0.06, 0.06, totalLen + 260]} />
          <meshBasicMaterial color="#1f2937" />
        </mesh>
      ))}
      {Array.from({ length: Math.ceil(totalLen / 55) }, (_, i) => (
        <group key={i} position={[0, 0, 140 - i * 55]}>
          <mesh position={[-3.2, 4.2, 0]}><boxGeometry args={[0.28, 8.4, 0.28]} /><meshStandardMaterial color="#475569" metalness={0.7} /></mesh>
          <mesh position={[7.8, 4.2, 0]}><boxGeometry args={[0.28, 8.4, 0.28]} /><meshStandardMaterial color="#475569" metalness={0.7} /></mesh>
          <mesh position={[2.3, 7.45, 0]}><boxGeometry args={[11.4, 0.2, 0.2]} /><meshStandardMaterial color="#64748b" metalness={0.7} /></mesh>
        </group>
      ))}

      {/* Rich Full Surroundings (NCR Skyscrapers + Road for Metro | Villages/Fields/Hills + River Bridges for Railways!) */}
      <CorridorScenery isMetro={isMetro} totalLen={totalLen} tex={tex} lineColor={lineColor} />
      <AmbientCorridorTraffic
        isMetro={isMetro}
        totalLen={totalLen}
        lineColor={lineColor}
        lineId={lineOrRoute?.id}
        playerTrainId={trainSpec?.id}
        activeRef={activeRef}
      />

      {/* Iconic Red-Oxide Steel Truss Railway River Bridges along the route! */}
      {!isMetro && (
        <>
          <RailwayRiverBridge z={-Math.round(STATION_SPACING * 0.5)} />
          {stations.length > 2 && <RailwayRiverBridge z={-Math.round(STATION_SPACING * 2.5)} />}
        </>
      )}

      {/* Curved Arched Ribbed Underground Metro Tunnel (matching reference photo!) */}
      {isMetro && (
        <group position={[2.3, 0, -STATION_SPACING * 1.5]}>
          <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[7.4, 7.4, 118, 24, 1, true, Math.PI * 0.5, Math.PI]} />
            <meshStandardMaterial map={tex.concrete} color="#64748b" roughness={0.88} side={THREE.DoubleSide} />
          </mesh>
          {/* Glowing Ceiling Tube Lights & Orange Safety Wall Markers */}
          {[-46, -24, 0, 24, 46].map(lz => (
            <React.Fragment key={lz}>
              <mesh position={[-2.2, 6.7, lz]}><boxGeometry args={[0.35, 0.18, 4.2]} /><meshBasicMaterial color="#e0f2fe" /></mesh>
              <mesh position={[2.2, 6.7, lz]}><boxGeometry args={[0.35, 0.18, 4.2]} /><meshBasicMaterial color="#e0f2fe" /></mesh>
              <mesh position={[-6.8, 2.2, lz]}><boxGeometry args={[0.25, 0.9, 0.25]} /><meshBasicMaterial color="#f97316" /></mesh>
              <mesh position={[6.8, 2.2, lz]}><boxGeometry args={[0.25, 0.9, 0.25]} /><meshBasicMaterial color="#22c55e" /></mesh>
            </React.Fragment>
          ))}
        </group>
      )}

      {/* Detailed Dual-Platform Stations with alternating PF 1 / PF 2 every 2 stations! */}
      {stations.map((st, idx) => {
        const sz = -idx * STATION_SPACING;
        const pfTrack = getStationPlatformTrack(idx);
        return (
          <group key={st.en + idx} position={[0, 0, sz]}>
            {/* PF 1 (Left) & PF 2 (Right) */}
            <mesh position={[-5.2, 0.65, 0]} receiveShadow><boxGeometry args={[6.4, 1.3, 86]} /><meshStandardMaterial color="#b0b4b8" roughness={0.88} /></mesh>
            <mesh position={[9.8, 0.65, 0]} receiveShadow><boxGeometry args={[5.8, 1.3, 86]} /><meshStandardMaterial color="#b0b4b8" roughness={0.88} /></mesh>
            {/* Yellow Tactile Warning Edges */}
            <mesh position={[-2.2, 1.32, 0]}><boxGeometry args={[0.38, 0.05, 86]} /><meshStandardMaterial color="#facc15" /></mesh>
            <mesh position={[7.0, 1.32, 0]}><boxGeometry args={[0.38, 0.05, 86]} /><meshStandardMaterial color="#facc15" /></mesh>
            {/* Platform Roof Canopies */}
            <mesh position={[-5.2, 5.2, 0]} castShadow><boxGeometry args={[6.8, 0.3, 72]} /><meshStandardMaterial color={isMetro ? lineColor : '#1e3a8a'} metalness={0.4} /></mesh>
            <mesh position={[9.8, 5.2, 0]} castShadow><boxGeometry args={[6.2, 0.3, 72]} /><meshStandardMaterial color={isMetro ? lineColor : '#1e3a8a'} metalness={0.4} /></mesh>
            {/* Foot Overbridge connecting PF 1 & PF 2 */}
            <mesh position={[2.3, 7.6, -24]} castShadow><boxGeometry args={[17.8, 0.65, 4.6]} /><meshStandardMaterial color="#cbd5e1" metalness={0.5} /></mesh>
            {/* Platform Screen Doors (DMRC Magenta/Yellow/Orange) */}
            {isMetro && lineOrRoute?.hasPSD && (
              <mesh position={[-2.15, 2.3, 0]}>
                <boxGeometry args={[0.12, 2.2, 74]} />
                <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.35} roughness={0.08} />
              </mesh>
            )}
            {/* Hindi + English Station Name Board */}
            <mesh position={[-4.8, 3.2, 18]} rotation={[0, Math.PI / 2, 0]}>
              <boxGeometry args={[9.5, 2.6, 0.22]} />
              <meshBasicMaterial map={boards[idx]} />
            </mesh>
            {/* Approach Signal Pole */}
            <mesh position={[2.4, 3.4, 42]}><cylinderGeometry args={[0.12, 0.16, 6.8, 8]} /><meshStandardMaterial color="#1f2937" /></mesh>
            <mesh position={[2.4, 6.2, 42]}>
              <sphereGeometry args={[0.38, 12, 12]} />
              <meshBasicMaterial ref={el => { sigMatsRef.current[idx] = el; }} color={0x22c55e} />
            </mesh>
            {/* Connected 3D Railway Station GLB (ONLY in Indian Railways — NOT in Metro!) */}
            {!isMetro && (idx === 0 || idx === stations.length - 1 || (idx % 3 === 0 && idx < stations.length - 2)) && (
              <CustomUploadedStation
                position={[0, 0, 0]}
                hi={st.hi || st.en}
                en={st.en}
                code={(st.en || 'ST').slice(0, 4).toUpperCase()}
                bg="#facc15"
                fg="#111827"
              />
            )}
            {/* Green Stop & Passenger Entry/Exit Boarding Zone (alternates PF 1 / PF 2 every 2 stops!) */}
            <GreenStopZone stationIdx={idx} pfTrack={pfTrack} activeRef={activeRef} />
            {/* Waiting 3D Indian Passengers (stand & board on active PF 1 or PF 2!) + Auto-Rickshaws */}
            <StationCrowdAndProps isMetro={isMetro} pfTrack={pfTrack} stZ={sz} stationIdx={idx} activeRef={activeRef} />
          </group>
        );
      })}

      <group ref={trainGroupRef} />
      {camMode === 'free' && <OrbitControls target={[0, 2.5, phys.current.z]} maxDistance={160} />}
    </group>
  );
}

export default function TrainSimulator({ mode, lineOrRoute, trainSpec, ctrlRef, keysRef, camMode, timeMode, onTelemetry }) {
  const isNight = timeMode === 'night';
  const isSunset = timeMode === 'sunset';
  const isMobileGPU = typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 960 || window.innerHeight < 540);
  return (
    <div className="canvas-wrap">
      <Canvas
        shadows={!isMobileGPU}
        dpr={isMobileGPU ? [1, 1.15] : [1, 2]}
        camera={{ fov: 56, near: 0.2, far: isMobileGPU ? 900 : 1600, position: [9.5, 11.2, 36] }}
        gl={{ antialias: !isMobileGPU, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <ambientLight intensity={isNight ? 0.28 : 0.55} />
        <hemisphereLight args={[isNight ? 0x1e3a5f : 0x9ec9f5, 0x475569, 0.9]} />
        <directionalLight castShadow={!isMobileGPU} position={[120, 160, 100]} intensity={isNight ? 0.5 : 1.9} />
        <Environment preset={isNight ? 'night' : isSunset ? 'sunset' : 'city'} />
        {!isNight ? <Sky sunPosition={isSunset ? [-160, 14, -120] : [130, 80, 110]} /> : <color attach="background" args={['#060d18']} />}
        <fogExp2 attach="fog" args={[isNight ? '#060d18' : isSunset ? '#d99b6c' : '#c9dceb', 0.0011]} />
        <RailWorldAndController mode={mode} lineOrRoute={lineOrRoute} trainSpec={trainSpec} ctrlRef={ctrlRef} keysRef={keysRef} camMode={camMode} onTelemetry={onTelemetry} />
      </Canvas>
    </div>
  );
}
