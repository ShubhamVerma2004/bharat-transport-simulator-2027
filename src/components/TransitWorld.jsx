/* =========================================================================
 * Realistic Indian Public Transport Infrastructure (3D Modular Components)
 * - Bus Stops (shelters, benches, dustbins, LED arrival boards, route maps)
 * - Multi-bay ISBT Bus Terminals (platforms, ticket counters, waiting halls)
 * - Taxi Stands (yellow-top taxis, auto-rickshaws, signboards, queues)
 * - Indian Petrol Pumps (canopies, dispensers, price pylons, attendants, shop)
 * - Traffic Police Post & Animated 3D Indian Passenger Queues
 * ========================================================================= */
import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BUS_STOPS, BUS_TERMINALS, TAXI_STANDS, FUEL_STATIONS, TRAFFIC_POLICE_POST } from '../data/transit.js';
import { makeDelhiTaxi, makeAutoRickshaw, disposeObject3D } from '../engine/carFactory.js';
import { loadGLBPassenger } from '../engine/glbHub.js';

function makeBoardTex(w, h, bg, border, lines) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = 8; ctx.strokeRect(6, 6, w - 12, h - 12); }
  lines.forEach(([txt, y, size, color, bold]) => {
    ctx.fillStyle = color || '#fff';
    ctx.font = `${bold ? '900' : '700'} ${size}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText(txt, w / 2, y);
  });
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

// 1. Detailed Indian DTC/NCR Bus Stop Shelters
function BusStopShelter({ stop, isNext }) {
  const boardTex = useMemo(() => makeBoardTex(512, 128, '#0b3d2e', '#fbbf24', [
    [`${stop.routeNo}  •  ${stop.name.toUpperCase()}`, 54, 28, '#fff', true],
    ['NEXT BUS: 2 MIN  |  NCR PUBLIC TRANSIT', 98, 22, '#fde047', false]
  ]), [stop]);

  const mapTex = useMemo(() => makeBoardTex(256, 320, '#0f172a', '#38bdf8', [
    ['ROUTE MAP', 42, 26, '#fbbf24', true],
    ['Cyber City', 98, 22, '#e2e8f0', false],
    ['↓', 128, 22, '#34d378', true],
    ['Chauraha', 162, 22, '#e2e8f0', false],
    ['↓', 192, 22, '#34d378', true],
    ['Rajiv Chowk', 228, 22, '#e2e8f0', false],
    ['FARE ₹25–₹80', 284, 20, '#38bdf8', true]
  ]), []);

  const ringRef = useRef();
  useFrame(state => {
    if (ringRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3.5) * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={[stop.x, 0, stop.z]} rotation={[0, stop.yaw, 0]}>
      {/* Raised Concrete Platform */}
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[8.6, 0.24, 3.4]} />
        <meshStandardMaterial color="#b0b4b8" roughness={0.9} />
      </mesh>
      {/* Yellow-black Curb Edge */}
      <mesh position={[0, 0.14, 1.66]}>
        <boxGeometry args={[8.6, 0.26, 0.18]} />
        <meshStandardMaterial color="#eab308" roughness={0.7} />
      </mesh>
      {/* Steel Support Pillars */}
      {[-3.6, 0, 3.6].map(px => (
        <mesh key={px} position={[px, 1.75, -1.2]} castShadow>
          <cylinderGeometry args={[0.09, 0.1, 3.3, 10]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
        </mesh>
      ))}
      {/* Curved Sloped Steel Roof */}
      <mesh position={[0, 3.35, -0.08]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[8.8, 0.14, 3.65]} />
        <meshPhysicalMaterial color="#0b5394" metalness={0.45} roughness={0.35} clearcoat={0.5} />
      </mesh>
      {/* Glass Back & Side Panels */}
      <mesh position={[0, 1.75, -1.25]}>
        <boxGeometry args={[7.4, 2.55, 0.08]} />
        <meshPhysicalMaterial color="#93c5fd" transparent opacity={0.32} roughness={0.08} metalness={0.4} />
      </mesh>
      {/* Digital LED Arrival & Stop Name Board */}
      <mesh position={[0, 3.12, 1.68]}>
        <boxGeometry args={[7.2, 0.72, 0.12]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0, 3.12, 1.75]}>
        <planeGeometry args={[6.9, 0.66]} />
        <meshBasicMaterial map={boardTex} />
      </mesh>
      {/* Stainless Bench */}
      <mesh position={[-1.4, 0.56, -0.55]} castShadow>
        <boxGeometry args={[3.4, 0.1, 0.62]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[-1.4, 0.88, -0.82]}>
        <boxGeometry args={[3.4, 0.5, 0.08]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Route Map Display Box */}
      <mesh position={[2.2, 1.65, -1.16]}>
        <planeGeometry args={[1.4, 1.75]} />
        <meshBasicMaterial map={mapTex} />
      </mesh>
      {/* Green Dustbin */}
      <mesh position={[3.65, 0.62, 0.45]} castShadow>
        <cylinderGeometry args={[0.26, 0.22, 0.78, 12]} />
        <meshStandardMaterial color="#16a34a" roughness={0.55} />
      </mesh>
      {/* Bus Stop Pole */}
      <mesh position={[4.5, 2.1, 1.2]}>
        <cylinderGeometry args={[0.06, 0.07, 4.2, 8]} />
        <meshStandardMaterial color="#facc15" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[4.5, 4.0, 1.24]}>
        <boxGeometry args={[0.92, 0.92, 0.12]} />
        <meshStandardMaterial color="#0284c7" roughness={0.4} />
      </mesh>
      {/* Stopping Bay Yellow Box on Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 4.2]}>
        <planeGeometry args={[12.5, 4.2]} />
        <meshBasicMaterial color={isNext ? '#fbbf24' : '#facc15'} transparent opacity={isNext ? 0.36 : 0.18} />
      </mesh>
      {isNext && (
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 4.2]}>
          <ringGeometry args={[5.2, 5.85, 36]} />
          <meshBasicMaterial color="#34d378" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

// 2. Large Multi-Bay ISBT Bus Terminals
function BusTerminal({ term }) {
  const staffRef = useRef();
  const boardTex = useMemo(() => makeBoardTex(512, 160, '#091522', '#fbbf24', [
    [term.name.toUpperCase(), 48, 30, '#fbbf24', true],
    ['DEPARTURES: ' + term.routes.join('  |  '), 98, 16, '#34d378', false],
    ['PLATFORM 1–' + term.bays + '  •  TICKET COUNTER OPEN 24x7', 136, 17, '#e2e8f0', false]
  ]), [term]);

  useEffect(() => {
    const g = staffRef.current;
    if (!g) return;
    let cancelled = false;
    loadGLBPassenger(3, { outfitHex: 0x1d4ed8 }).then(s1 => {
      if (cancelled) return;
      s1.position.set(-8, 0.3, 6); g.add(s1);
    }).catch(() => {});
    loadGLBPassenger(1, { outfitHex: 0x15803d }).then(s2 => {
      if (cancelled) return;
      s2.position.set(10, 0.3, 5); g.add(s2);
    }).catch(() => {});
    return () => { cancelled = true; while (g.children.length) { const c = g.children[0]; g.remove(c); disposeObject3D(c); } };
  }, []);

  return (
    <group position={[term.x, 0, term.z]} rotation={[0, term.yaw, 0]}>
      {/* Main Concrete Apron */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[term.w, 0.1, term.d]} />
        <meshStandardMaterial color="#6b7280" roughness={0.9} />
      </mesh>
      {/* Main Terminal Building & Waiting Room */}
      <mesh position={[0, 4.2, -9]} castShadow receiveShadow>
        <boxGeometry args={[term.w - 4, 8.2, 12]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
      </mesh>
      {/* Glass Waiting Hall Facade */}
      <mesh position={[0, 2.6, -2.92]}>
        <boxGeometry args={[term.w - 10, 4.4, 0.14]} />
        <meshPhysicalMaterial color="#1e3a5f" metalness={0.45} roughness={0.1} clearcoat={1} />
      </mesh>
      {/* Wide Cantilevered Bay Canopy */}
      <mesh position={[0, 5.8, 3.8]} castShadow>
        <boxGeometry args={[term.w, 0.45, 16]} />
        <meshPhysicalMaterial color="#0b4f8c" metalness={0.4} roughness={0.38} clearcoat={0.5} />
      </mesh>
      {/* Bay Pillars & Parking Stripes */}
      {Array.from({ length: term.bays + 1 }, (_, i) => {
        const bx = -term.w / 2 + 4 + i * ((term.w - 8) / term.bays);
        return (
          <group key={i}>
            <mesh position={[bx, 2.9, 10.6]} castShadow>
              <cylinderGeometry args={[0.32, 0.36, 5.8, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.6} />
            </mesh>
            {i < term.bays && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[bx + (term.w - 8) / (term.bays * 2), 0.12, 8.5]}>
                <planeGeometry args={[4.4, 10.5]} />
                <meshBasicMaterial color="#fbbf24" transparent opacity={0.18} />
              </mesh>
            )}
          </group>
        );
      })}
      {/* Ticket Booking Counter Kiosk */}
      <mesh position={[-term.w / 2 + 9, 1.7, 0.2]} castShadow>
        <boxGeometry args={[7.4, 3.2, 3.2]} />
        <meshStandardMaterial color="#f97316" roughness={0.6} />
      </mesh>
      {/* Huge Glowing Departure/Arrival LED Board */}
      <mesh position={[0, 7.2, 11.9]}>
        <planeGeometry args={[20, 4.2]} />
        <meshBasicMaterial map={boardTex} />
      </mesh>
      {/* Entry / Exit Gate Pillars */}
      <mesh position={[-term.w / 2 + 1.5, 2.2, 16]}><boxGeometry args={[1.2, 4.4, 1.2]} /><meshStandardMaterial color="#facc15" /></mesh>
      <mesh position={[term.w / 2 - 1.5, 2.2, 16]}><boxGeometry args={[1.2, 4.4, 1.2]} /><meshStandardMaterial color="#facc15" /></mesh>
      <group ref={staffRef} />
    </group>
  );
}

// 3. Taxi Stands (Parked Yellow-Top Taxis + Auto-Rickshaws + Signboard)
function TaxiStand({ stand }) {
  const grpRef = useRef();
  const signTex = useMemo(() => makeBoardTex(384, 128, '#facc15', '#111827', [
    ['TAXI & AUTO STAND', 52, 30, '#0f172a', true],
    [stand.name.toUpperCase() + ' • PREPAID ₹', 96, 18, '#1e293b', false]
  ]), [stand]);

  useEffect(() => {
    const g = grpRef.current; if (!g) return;
    let cancelled = false;
    const t1 = makeDelhiTaxi(); t1.position.set(-4.5, 0.04, 1.8); g.add(t1);
    const t2 = makeDelhiTaxi(); t2.position.set(1.8, 0.04, 1.8); g.add(t2);
    const a1 = makeAutoRickshaw(); a1.position.set(7.2, 0.04, 1.8); g.add(a1);
    loadGLBPassenger(0, { outfitHex: 0xf59e0b }).then(p1 => { if (!cancelled) { p1.position.set(-1.2, 0.08, -2.1); g.add(p1); } }).catch(() => {});
    loadGLBPassenger(1, { outfitHex: 0x7c3aed }).then(p2 => { if (!cancelled) { p2.position.set(0.4, 0.08, -2.2); g.add(p2); } }).catch(() => {});
    return () => { cancelled = true; while (g.children.length) { const c = g.children[0]; g.remove(c); disposeObject3D(c); } };
  }, []);

  return (
    <group position={[stand.x, 0, stand.z]} rotation={[0, stand.yaw, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, 0.03, 1.8]}>
        <planeGeometry args={[18, 6.2]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.35, -3.2]} castShadow>
        <boxGeometry args={[8.4, 2.7, 2.2]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.2, -2.1]}>
        <planeGeometry args={[7.4, 1.7]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
      <group ref={grpRef} />
    </group>
  );
}

// 4. Realistic Indian Petrol Pump / Fuel Station
function PetrolStation({ station }) {
  const crewRef = useRef();
  const ringRef = useRef();
  const pylonTex = useMemo(() => makeBoardTex(256, 512, '#0b3c7a', '#ef4444', [
    [station.brand, 76, 36, '#fff', true],
    ['PETROL', 175, 32, '#facc15', true],
    [`₹${station.petrolPrice.toFixed(2)}`, 230, 44, '#4ade80', true],
    ['DIESEL', 325, 32, '#38bdf8', true],
    [`₹${station.dieselPrice.toFixed(2)}`, 380, 44, '#fde047', true],
    ['AIR • 24x7', 462, 26, '#fff', false]
  ]), [station]);

  useEffect(() => {
    const g = crewRef.current; if (!g) return;
    let cancelled = false;
    loadGLBPassenger(6, { outfitHex: 0xef4444 }).then(att1 => { if (!cancelled) { att1.position.set(-2.2, 0.1, 2.2); g.add(att1); } }).catch(() => {});
    loadGLBPassenger(2, { outfitHex: 0xef4444 }).then(att2 => { if (!cancelled) { att2.position.set(4.5, 0.1, -2.2); g.add(att2); } }).catch(() => {});
    return () => { cancelled = true; while (g.children.length) { const c = g.children[0]; g.remove(c); disposeObject3D(c); } };
  }, []);

  useFrame(state => {
    if (ringRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.06;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={[station.x, 0, station.z]} rotation={[0, station.yaw, 0]}>
      {/* Station Concrete Forecourt */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[24, 0.08, 18]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.86} />
      </mesh>
      {/* Canopy Pillars */}
      {[[-7.5, -4.5], [7.5, -4.5], [-7.5, 4.5], [7.5, 4.5]].map(([px, pz], i) => (
        <mesh key={i} position={[px, 2.9, pz]} castShadow>
          <boxGeometry args={[0.72, 5.8, 0.72]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
        </mesh>
      ))}
      {/* Illuminated Indian Fuel Station Canopy (Blue/Red/Orange Fascia) */}
      <mesh position={[0, 6.0, 0]} castShadow>
        <boxGeometry args={[18.8, 1.1, 13.6]} />
        <meshStandardMaterial color="#0d47a1" roughness={0.35} />
      </mesh>
      <mesh position={[0, 6.18, 6.86]}>
        <boxGeometry args={[19.0, 0.48, 0.14]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
      <mesh position={[0, 5.72, 6.86]}>
        <boxGeometry args={[19.0, 0.28, 0.14]} />
        <meshBasicMaterial color="#facc15" />
      </mesh>
      {/* Dispenser Islands & Pumps */}
      {[-3.4, 3.4].map(ix => (
        <group key={ix} position={[ix, 0, 0]}>
          <mesh position={[0, 0.2, 0]}><boxGeometry args={[1.9, 0.36, 7.6]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
          {[-2.2, 2.2].map(pz => (
            <group key={pz} position={[0, 1.15, pz]}>
              <mesh castShadow><boxGeometry args={[0.92, 1.85, 0.62]} /><meshStandardMaterial color="#f8fafc" roughness={0.35} /></mesh>
              <mesh position={[0, 0.45, 0.32]}><planeGeometry args={[0.68, 0.45]} /><meshBasicMaterial color="#020617" /></mesh>
              <mesh position={[0, 0.85, 0]}><boxGeometry args={[0.96, 0.22, 0.66]} /><meshBasicMaterial color={pz > 0 ? '#16a34a' : '#ef4444'} /></mesh>
            </group>
          ))}
        </group>
      ))}
      {/* Tall LED Fuel Price Pylon */}
      <mesh position={[-10.2, 4.4, 7.2]} castShadow>
        <boxGeometry args={[2.6, 8.8, 0.65]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[-10.2, 5.4, 7.56]}>
        <planeGeometry args={[2.4, 4.8]} />
        <meshBasicMaterial map={pylonTex} />
      </mesh>
      {/* Air Filling Stand */}
      <mesh position={[10.2, 1.1, 5.2]} castShadow>
        <boxGeometry args={[0.7, 2.2, 0.55]} />
        <meshStandardMaterial color="#2563eb" roughness={0.45} />
      </mesh>
      {/* Convenience Shop (24x7 Mart) */}
      <mesh position={[0, 2.3, -8.2]} castShadow>
        <boxGeometry args={[14, 4.5, 4.8]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.7, -5.75]}>
        <boxGeometry args={[10, 2.9, 0.12]} />
        <meshPhysicalMaterial color="#1e3a5f" metalness={0.5} roughness={0.1} />
      </mesh>
      {/* Pulsing Refuel Zone Indicator */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, 2.2]}>
        <ringGeometry args={[3.4, 3.85, 32]} />
        <meshBasicMaterial color="#f97316" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
      <group ref={crewRef} />
    </group>
  );
}

// 5. Delhi Traffic Police Booth & Uniformed Officer
function TrafficPolicePost() {
  const grpRef = useRef();
  useEffect(() => {
    const g = grpRef.current; if (!g) return;
    let cancelled = false;
    loadGLBPassenger(3, { outfitHex: 0xf8fafc }).then(cop => { if (!cancelled) { cop.position.set(1.8, 0, 1.2); g.add(cop); } }).catch(() => {});
    return () => { cancelled = true; while (g.children.length) { const c = g.children[0]; g.remove(c); disposeObject3D(c); } };
  }, []);
  return (
    <group position={[TRAFFIC_POLICE_POST.x, 0, TRAFFIC_POLICE_POST.z]}>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[1.35, 1.45, 0.5, 8]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
      <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[1.1, 1.1, 2.2, 8]} /><meshStandardMaterial color="#f8fafc" /></mesh>
      <mesh position={[0, 2.85, 0]}><cylinderGeometry args={[0.1, 1.6, 0.9, 8]} /><meshStandardMaterial color="#facc15" /></mesh>
      <group ref={grpRef} />
    </group>
  );
}

// 6. Animated 3D Indian Passenger Queues & Boarding Walk Cycles
function PassengerQueues({ queuesRef, activeStopRef }) {
  const mountRef = useRef();
  const actorsRef = useRef({}); // stopId -> Array<{ uid, mesh, baseX, baseZ, walkT, boarding }>

  useFrame((state, dt) => {
    const mount = mountRef.current;
    if (!mount) return;
    const t = state.clock.elapsedTime;
    const queues = queuesRef.current || {};
    const active = activeStopRef.current || null;

    BUS_STOPS.forEach(stop => {
      const list = queues[stop.id] || [];
      if (!actorsRef.current[stop.id]) actorsRef.current[stop.id] = [];
      const cur = actorsRef.current[stop.id];

      // Remove departed/boarded meshes
      for (let i = cur.length - 1; i >= 0; i--) {
        if (!list.find(p => p.uid === cur[i].uid)) {
          mount.remove(cur[i].mesh);
          disposeObject3D(cur[i].mesh);
          cur.splice(i, 1);
        }
      }

      // Add newly spawned waiting REAL GLB passengers
      list.forEach((p, idx) => {
        let a = cur.find(x => x.uid === p.uid);
        if (!a) {
          const off = (idx - 2) * 1.15;
          const bx = stop.x + Math.cos(stop.yaw) * off;
          const bz = stop.z - Math.sin(stop.yaw) * off;
          const holder = new THREE.Group();
          holder.position.set(bx, 0.24, bz);
          holder.rotation.y = stop.yaw;
          mount.add(holder);
          a = { uid: p.uid, mesh: holder, bx, bz, idx, limbs: {} };
          cur.push(a);
          loadGLBPassenger(idx + stop.x, { outfitHex: p.outfit }).then(glb => {
            if (!holder.parent) return;
            holder.add(glb);
            a.limbs = glb.userData || {};
          }).catch(() => {});
        }
        // Subtle idle sway or walking animation towards open bus door!
        const isBoarding = active && active.stopId === stop.id && active.doorOpen;
        const { legL, legR, armL, armR } = a.limbs || {};
        if (isBoarding) {
          const tx = active.doorX, tz = active.doorZ;
          a.mesh.position.x += (tx - a.mesh.position.x) * Math.min(1, dt * 2.2);
          a.mesh.position.z += (tz - a.mesh.position.z) * Math.min(1, dt * 2.2);
          const swing = Math.sin(t * 10 + a.idx) * 0.55;
          if (legL) legL.rotation.x = swing;
          if (legR) legR.rotation.x = -swing;
          if (armL) armL.rotation.x = -swing * 0.7;
          if (armR) armR.rotation.x = swing * 0.7;
        } else {
          a.mesh.position.x += (a.bx - a.mesh.position.x) * Math.min(1, dt * 3);
          a.mesh.position.z += (a.bz - a.mesh.position.z) * Math.min(1, dt * 3);
          if (legL) legL.rotation.x = 0;
          if (legR) legR.rotation.x = 0;
          if (armL) armL.rotation.x = Math.sin(t * 1.8 + a.idx) * 0.08;
          if (armR) armR.rotation.x = -Math.sin(t * 1.8 + a.idx) * 0.08;
        }
      });
    });
  });

  useEffect(() => () => {
    const mount = mountRef.current;
    if (!mount) return;
    while (mount.children.length) { const c = mount.children[0]; mount.remove(c); disposeObject3D(c); }
  }, []);

  return <group ref={mountRef} />;
}

export default function TransitWorld({ queuesRef, activeStopRef, nextStopId }) {
  return (
    <group>
      {BUS_STOPS.map(s => <BusStopShelter key={s.id} stop={s} isNext={s.id === nextStopId} />)}
      {BUS_TERMINALS.map(tm => <BusTerminal key={tm.id} term={tm} />)}
      {TAXI_STANDS.map(st => <TaxiStand key={st.id} stand={st} />)}
      {FUEL_STATIONS.map(fs => <PetrolStation key={fs.id} station={fs} />)}
      <TrafficPolicePost />
      <PassengerQueues queuesRef={queuesRef} activeStopRef={activeStopRef} />
    </group>
  );
}
