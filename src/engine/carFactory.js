/* =========================================================================
 * 3D Vehicle Factory — 8 Luxury Cars + 4 Indian Coach Buses + makeCar + GLB
 * ========================================================================= */
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { getLeatherTexture, getTextureSet } from './textures.js';
import { VEHICLE_EDITIONS } from '../data/catalog.js';

export function disposeObject3D(obj) {
  if (!obj) return;
  const skipSubtree = new Set();
  obj.traverse(ch => {
    if (ch.userData?.sharedCache) {
      ch.traverse(s => skipSubtree.add(s));
      return;
    }
    if (skipSubtree.has(ch)) return;
    if (ch.geometry) ch.geometry.dispose();
    if (ch.material) {
      const ms = Array.isArray(ch.material) ? ch.material : [ch.material];
      ms.forEach(m => { if (m && typeof m.dispose === 'function') m.dispose(); });
    }
  });
}

// Crisp Indian Coach Bus Livery Canvas Texture (Siddhivinayak / DTC / Volvo / EV inspired!)
function makeBusLiveryTex(paintHex, liveryHex, name) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192;
  const ctx = c.getContext('2d');
  const pCol = '#' + paintHex.toString(16).padStart(6, '0');
  const lCol = '#' + liveryHex.toString(16).padStart(6, '0');
  ctx.fillStyle = pCol; ctx.fillRect(0, 0, 512, 192);
  // Swooping dynamic Indian coach livery curves
  ctx.fillStyle = lCol;
  ctx.beginPath(); ctx.moveTo(0, 130); ctx.quadraticCurveTo(180, 52, 512, 128); ctx.lineTo(512, 192); ctx.lineTo(0, 192); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f97316';
  ctx.beginPath(); ctx.moveTo(0, 152); ctx.quadraticCurveTo(210, 96, 512, 146); ctx.lineTo(512, 162); ctx.lineTo(0, 168); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.font = 'bold 26px Arial'; ctx.fillText(name.toUpperCase(), 28, 178);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

// Detailed Drivable Indian Coach Bus Builder (front = -Z, wheels separated & spinning!)
export function buildCoachBus(ed, opts = {}) {
  const root = new THREE.Group(), chassis = new THREE.Group(); root.add(chassis);
  const paintHex = opts.paint ?? ed.paint;
  const livTex = makeBusLiveryTex(paintHex, ed.livery || 0xfacc15, ed.name);
  const paintMat = new THREE.MeshPhysicalMaterial({ color: paintHex, metalness: 0.28, roughness: 0.22, clearcoat: 0.85 });
  const sideMat = new THREE.MeshPhysicalMaterial({ map: livTex, metalness: 0.22, roughness: 0.24, clearcoat: 0.8 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1522, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.52, clearcoat: 1.0 });
  const darkTrim = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.45, metalness: 0.4 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.92 });
  const leatherMat = new THREE.MeshStandardMaterial({ map: getLeatherTexture(opts.seatTheme || ed.seat), roughness: 0.72 });

  // Main rounded bus body (9.8m long, 2.58m wide, 2.8m tall)
  const sh = new THREE.Shape();
  sh.moveTo(-4.9, 0.42); sh.lineTo(-4.9, 2.95); sh.quadraticCurveTo(-4.85, 3.22, -4.55, 3.22);
  sh.lineTo(4.52, 3.22); sh.quadraticCurveTo(4.92, 3.16, 4.92, 2.55); sh.lineTo(4.92, 0.42); sh.closePath();
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 2.46, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 });
  bg.translate(0, 0, -1.23);
  const hull = new THREE.Mesh(bg, [paintMat, sideMat]);
  hull.rotation.y = Math.PI / 2; hull.castShadow = true; hull.receiveShadow = true; chassis.add(hull);

  // Side livery panels (crisp graphic bands)
  [-1.295, 1.295].forEach(sx => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.38), sideMat);
    p.position.set(sx, 1.12, 0); p.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2; chassis.add(p);
  });

  // Panoramic tinted windshield, rear window & long coach side windows
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 1.48), glassMat);
  ws.position.set(0, 2.22, -4.98); ws.rotation.y = Math.PI; chassis.add(ws);
  [-1.295, 1.295].forEach(sx => {
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(8.9, 1.04), glassMat);
    sw.position.set(sx, 2.24, 0.05); sw.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2; chassis.add(sw);
    // Long chrome wing-mirror arms (authentic Indian coach look!)
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.07, 0.07), paintMat); arm.position.set(sx * 1.12, 2.42, -4.85); chassis.add(arm);
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.24), darkTrim); mir.position.set(sx * 1.28, 2.18, -4.85); chassis.add(mir);
  });

  // Decorative Marigold Garland on Front Bumper (Indian Coach signature!)
  const garlandMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.9 });
  const garCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.08, 2.08, -5.02), new THREE.Vector3(-0.55, 1.42, -5.04), new THREE.Vector3(0, 1.12, -5.05), new THREE.Vector3(0.55, 1.42, -5.04), new THREE.Vector3(1.08, 2.08, -5.02)]);
  chassis.add(new THREE.Mesh(new THREE.TubeGeometry(garCurve, 18, 0.045, 6, false), garlandMat));

  // Roof AC pod, luggage rack rail & LED destination board
  const ac = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.44, 3.6), chrome); ac.position.set(0, 3.45, -0.2); ac.castShadow = true; chassis.add(ac);
  const dest = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.34), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); dest.position.set(0, 2.98, -4.99); dest.rotation.y = Math.PI; chassis.add(dest);

  // Twin headlights, front grille, tail/brake bar & indicators
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.46, 0.1), darkTrim); grille.position.set(0, 0.92, -4.96); chassis.add(grille);
  [-0.92, 0.92].forEach(hx => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.12), new THREE.MeshBasicMaterial({ color: 0xfff8dc }));
    hl.position.set(hx, 0.88, -4.96); chassis.add(hl);
  });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0x991b1b }), brakeLMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.1), tailMat); tailBar.position.set(0, 0.95, 4.97); chassis.add(tailBar);
  [-0.9, 0.9].forEach(bx => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.12), brakeLMat); b.position.set(bx, 0.95, 4.98); chassis.add(b); });

  const indFL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.1), new THREE.MeshBasicMaterial({ color: 0x3f2a06 }));
  const indFR = indFL.clone(); indFR.material = indFL.material.clone();
  indFL.position.set(-1.18, 0.72, -4.97); indFR.position.set(1.18, 0.72, -4.97); chassis.add(indFL, indFR);
  const indRLMat = new THREE.MeshBasicMaterial({ color: 0x452804 }), indRRMat = new THREE.MeshBasicMaterial({ color: 0x452804 });

  // Visible coach dashboard & rotating steering wheel inside high front cabin
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.36, 0.72), darkTrim); dash.position.set(0, 1.56, -4.32); chassis.add(dash);
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.2, 0.56), leatherMat); seatBase.position.set(0.52, 1.38, -3.55); chassis.add(seatBase);
  const steerPivot = new THREE.Group(); steerPivot.position.set(0.52, 1.72, -3.96); steerPivot.rotation.x = -0.52;
  steerPivot.add(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 8, 22), darkTrim));
  steerPivot.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.036, 0.02), chrome));
  chassis.add(steerPivot);

  // Animated Front Passenger Door (Indian left curb side: -X)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.29, 0.56, -2.18);
  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 2.02, 0.96),
    new THREE.MeshPhysicalMaterial({ color: paintHex, metalness: 0.25, roughness: 0.25, clearcoat: 0.8 })
  );
  doorLeaf.position.set(0, 1.01, 0.48);
  const doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.86, 0.68), glassMat);
  doorWin.position.set(0, 1.38, 0.48);
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.05), chrome);
  doorHandle.position.set(-0.02, 0.88, 0.86);
  doorPivot.add(doorLeaf, doorWin, doorHandle);
  chassis.add(doorPivot);
  // Subtle dark stepwell recess visible when door opens
  const stepwell = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.0, 0.98), darkTrim);
  stepwell.position.set(-1.05, 1.56, -1.7);
  chassis.add(stepwell);

  // Heavy-duty rotating bus wheels (4 wheels, front steering pivots!)
  const wRad = 0.50;
  const tyreGeo = new THREE.CylinderGeometry(wRad, wRad, 0.36, 20); tyreGeo.rotateZ(Math.PI / 2);
  const tyreMat = new THREE.MeshStandardMaterial({ color: 0x13161b, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: ed.rim || 0xcbd5e1, roughness: 0.24, metalness: 0.85 });
  const wheels = [], steerPivots = [];
  [[-1.18, wRad, -3.05, true], [1.18, wRad, -3.05, true], [-1.18, wRad, 2.75, false], [1.18, wRad, 2.75, false]].forEach(([wx, wy, wz, isF]) => {
    const sp = new THREE.Group(); sp.position.set(wx, wy, wz);
    const spin = new THREE.Group();
    const ty = new THREE.Mesh(tyreGeo, tyreMat); ty.castShadow = true; spin.add(ty);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.38, 12), rimMat); rim.rotation.z = Math.PI / 2; spin.add(rim);
    sp.add(spin); root.add(sp); wheels.push(spin); if (isF) steerPivots.push(sp);
  });

  return {
    root, chassis, steerPivot, steerPivots, wheels, brakeLMat, tailMat, indFL, indFR, indRLMat, indRRMat,
    doorPivot, nitroFlames: [], glassMat,
    setPaintColor: hx => paintMat.color.setHex(hx),
    setSeatTheme: id => { leatherMat.map = getLeatherTexture(id); leatherMat.needsUpdate = true; },
    setSeatLayout: () => {}
  };
}

// Clean low-poly game-ready vehicle (sedan | suv | sports) with front = +X & separated wheels
export function makeCar(type = 'sedan', color = 0xd32f2f, glossy = true) {
  const specs = {
    sedan:  { w: 1.8,  front: 2.1, rear: -2.1, lightY: 0.68, body: [[-2.1,0.4],[2.1,0.4],[2.1,0.8],[1.0,0.98],[-2.1,0.98]],   cab: [[-1.3,0.98],[-0.8,1.5],[0.4,1.5],[1.05,0.98]] },
    suv:    { w: 1.9,  front: 2.1, rear: -2.1, lightY: 0.8,  body: [[-2.1,0.45],[2.1,0.45],[2.1,0.98],[1.1,1.15],[-2.1,1.15]], cab: [[-2.05,1.15],[-1.85,1.85],[0.5,1.85],[1.1,1.15]] },
    sports: { w: 1.95, front: 2.2, rear: -2.1, lightY: 0.55, body: [[-2.1,0.35],[2.2,0.35],[2.2,0.62],[0.8,0.9],[-2.1,0.95]],  cab: [[-1.2,0.93],[-0.4,1.3],[0.2,1.3],[1.0,0.87]] }
  };
  const s = specs[type] || specs.sedan;
  const car = new THREE.Group(); car.name = `LowPoly_${type}`;
  const paint = glossy
    ? new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, metalness: 0.42, clearcoat: 0.9, clearcoatRoughness: 0.08 })
    : new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.3, flatShading: true });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x101c28, roughness: 0.08, metalness: 0.72, clearcoat: 1.0 });
  const tyre = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
  const rim = new THREE.MeshStandardMaterial({ color: 0xd0d4da, roughness: 0.22, metalness: 0.88 });
  const add = (geo, mat, x = 0, y = 0, z = 0, name = '') => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (name) m.name = name; m.castShadow = true; car.add(m); return m; };
  const slab = (pts, width, mat, name = '') => {
    const shape = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const b = 0.06, geo = new THREE.ExtrudeGeometry(shape, { depth: width - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1 });
    geo.translate(0, 0, -(width - b * 2) / 2); return add(geo, mat, 0, 0, 0, name);
  };
  slab(s.body, s.w, paint, 'Body'); slab(s.cab, s.w - 0.25, glass, 'Windows');
  const [, a, c] = s.cab;
  slab([[a[0], a[1]], [c[0], c[1]], [c[0] - 0.1, c[1] + 0.1], [a[0] + 0.1, a[1] + 0.1]], s.w - 0.2, paint, 'Roof');

  const tyreGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.32, 16); tyreGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.34, 8); rimGeo.rotateX(Math.PI / 2);
  car.userData.wheels = [];
  for (const [x, fb] of [[1.35, 'F'], [-1.35, 'R']]) {
    for (const [z, lr] of [[1, 'R'], [-1, 'L']]) {
      const w = add(tyreGeo, tyre, x, 0.42, z * (s.w / 2 - 0.08), `Wheel_${fb}${lr}`);
      w.add(new THREE.Mesh(rimGeo, rim)); car.userData.wheels.push(w);
    }
  }
  const lG = new THREE.BoxGeometry(0.08, 0.13, 0.4);
  const head = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4cc, emissiveIntensity: 0.9 });
  const tail = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0x660000, emissiveIntensity: 0.9 });
  for (const [z, lr] of [[1, 'R'], [-1, 'L']]) { add(lG, head, s.front + 0.05, s.lightY, z * (s.w / 2 - 0.35), `Headlight_${lr}`); add(lG, tail, s.rear - 0.05, 0.78, z * (s.w / 2 - 0.35), `Taillight_${lr}`); }
  car.userData.tailMat = tail;
  return car;
}

export function exportSportsCarGLB(onDone) {
  const model = makeCar('sports', 0xd32f2f, true);
  let tris = 0; model.traverse(ch => { if (ch.isMesh && ch.geometry) { const g = ch.geometry; tris += g.index ? g.index.count / 3 : g.attributes.position.count / 3; } });
  new GLTFExporter().parse(model, result => {
    const url = URL.createObjectURL(new Blob([result], { type: 'model/gltf-binary' }));
    const a = document.createElement('a'); a.href = url; a.download = 'lowpoly-sports-car-red.glb';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    disposeObject3D(model); if (onDone) onDone(Math.round(tris));
  }, undefined, { binary: true, onlyVisible: true });
}

export function buildSculptedVehicle(ed, opts = {}) {
  if (ed.kind === 'bus') return buildCoachBus(ed, opts);
  const tex = getTextureSet();
  const style = ed.bodyStyle || 'sedan';
  const isSuv = style === 'suv', isGt = style === 'gt', isLwb = style === 'lwb', isEv = style === 'ev';
  const root = new THREE.Group(), chassis = new THREE.Group(); root.add(chassis);

  const paintMat = new THREE.MeshPhysicalMaterial({ color: opts.paint ?? ed.paint, metalness: 0.44, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.04 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1422, metalness: 0.16, roughness: 0.05, transparent: true, opacity: 0.58, clearcoat: 1.0 });
  const roofGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x070b11, metalness: 0.35, roughness: 0.04, clearcoat: 1.0 });
  const trimBlack = new THREE.MeshStandardMaterial({ color: 0x11151c, roughness: 0.24, metalness: 0.48 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.12, metalness: 0.96 });
  const leatherMat = new THREE.MeshStandardMaterial({ map: getLeatherTexture(opts.seatTheme || ed.seat), roughness: 0.66 });
  const darkDash = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.55 });
  const woodMat = new THREE.MeshStandardMaterial({ map: tex.wood, roughness: 0.24, metalness: 0.15 });

  const lenS = isLwb ? 1.09 : isGt ? 0.97 : isSuv ? 1.04 : 1.0;
  const wS = isGt ? 1.06 : isSuv ? 1.08 : 1.0;
  const roofY = isSuv ? 1.78 : isGt ? 1.32 : isLwb ? 1.48 : 1.44;
  const beltY = isSuv ? 1.18 : isGt ? 0.90 : 1.00;
  const gc = isSuv ? 0.40 : isGt ? 0.23 : 0.29;
  const wRad = isSuv ? 0.44 : isGt ? 0.36 : 0.365;

  const prof = new THREE.Shape();
  prof.moveTo(-2.36 * lenS, gc); prof.lineTo(-2.40 * lenS, gc + 0.28);
  prof.quadraticCurveTo(-2.32 * lenS, beltY - 0.05, -1.94 * lenS, beltY);
  prof.lineTo(1.14 * lenS, beltY - 0.02);
  prof.lineTo((isSuv ? 2.26 : 2.14) * lenS, beltY - (isSuv ? 0.06 : 0.14));
  prof.quadraticCurveTo(2.42 * lenS, beltY - 0.24, 2.39 * lenS, gc + 0.16);
  prof.lineTo(2.30 * lenS, gc); prof.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(prof, { depth: 1.68 * wS, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.075, bevelSegments: 4 });
  bodyGeo.translate(0, 0, -0.84 * wS);
  const bodyMesh = new THREE.Mesh(bodyGeo, paintMat); bodyMesh.rotation.y = Math.PI / 2; bodyMesh.castShadow = true; bodyMesh.receiveShadow = true; chassis.add(bodyMesh);

  const roofLen = isSuv ? 2.55 * lenS : isLwb ? 1.82 * lenS : isGt ? 1.32 * lenS : 1.56 * lenS;
  const rCZ = isSuv ? 0.50 : 0.12;
  const roofFrame = new THREE.Mesh(new THREE.BoxGeometry(1.52 * wS, 0.075, roofLen), paintMat); roofFrame.position.set(0, roofY, rCZ); roofFrame.castShadow = true; chassis.add(roofFrame);
  const pano = new THREE.Mesh(new THREE.BoxGeometry(1.26 * wS, 0.09, roofLen * 0.8), roofGlassMat); pano.position.set(0, roofY + 0.006, rCZ); chassis.add(pano);
  if (isSuv) [-0.66 * wS, 0.66 * wS].forEach(rx => { const rl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, roofLen * 0.88), chrome); rl.position.set(rx, roofY + 0.08, rCZ); chassis.add(rl); });

  const pH = roofY - beltY + 0.14;
  [-1, 1].forEach(s => {
    const aP = new THREE.Mesh(new THREE.BoxGeometry(0.07, pH * 1.25, 0.08), trimBlack); aP.position.set(s * 0.74 * wS, (roofY + beltY) / 2, -0.78 * lenS); aP.rotation.x = isSuv ? 0.52 : 0.74; aP.rotation.z = s * 0.12; chassis.add(aP);
    const bP = new THREE.Mesh(new THREE.BoxGeometry(0.055, pH, 0.12), trimBlack); bP.position.set(s * 0.79 * wS, (roofY + beltY) / 2, 0.14); bP.rotation.z = s * 0.14; chassis.add(bP);
    const cP = new THREE.Mesh(new THREE.BoxGeometry(0.095, pH * (isSuv ? 1.05 : 1.32), 0.22), paintMat); cP.position.set(s * 0.74 * wS, (roofY + beltY) / 2, isSuv ? 1.72 * lenS : 1.08 * lenS); cP.rotation.x = isSuv ? -0.18 : -0.84; cP.rotation.z = s * 0.14; chassis.add(cP);
  });
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.46 * wS, pH * 1.3), glassMat); ws.position.set(0, (roofY + beltY) / 2, -0.78 * lenS); ws.rotation.x = isSuv ? -0.62 : -0.86; chassis.add(ws);
  const rg = new THREE.Mesh(new THREE.PlaneGeometry(1.42 * wS, pH * (isSuv ? 1.02 : 1.3)), glassMat); rg.position.set(0, (roofY + beltY) / 2, isSuv ? 1.78 * lenS : 1.12 * lenS); rg.rotation.y = Math.PI; rg.rotation.x = isSuv ? -0.2 : -0.86; chassis.add(rg);
  [-0.81 * wS, 0.81 * wS].forEach(sx => { const sw = new THREE.Mesh(new THREE.PlaneGeometry(roofLen * 1.06, pH * 0.82), glassMat); sw.position.set(sx, (roofY + beltY) / 2, rCZ); sw.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2; chassis.add(sw); });

  const fZ = -2.42 * lenS, rZ = 2.38 * lenS;
  const grille = new THREE.Mesh(new THREE.BoxGeometry((isEv ? 1.05 : 1.15) * wS, isSuv ? 0.42 : 0.28, 0.09), isEv ? new THREE.MeshBasicMaterial({ color: ed.accent }) : trimBlack);
  grille.position.set(0, gc + (isSuv ? 0.42 : 0.28), fZ); chassis.add(grille);
  [-0.68 * wS, 0.68 * wS].forEach(hx => { const ln = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.09, 0.14), new THREE.MeshBasicMaterial({ color: 0xf8fbff })); ln.position.set(hx, grille.position.y + 0.16, fZ + 0.04); chassis.add(ln); });
  if (isGt) { const wing = new THREE.Mesh(new THREE.BoxGeometry(1.78 * wS, 0.055, 0.28), trimBlack); wing.position.set(0, beltY + 0.22, 2.28 * lenS); wing.rotation.x = 0.12; chassis.add(wing); }
  const tailMat = new THREE.MeshBasicMaterial({ color: 0x991b1b }), brakeLMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.68 * wS, 0.075, 0.08), tailMat); tailBar.position.set(0, beltY - 0.18, rZ); chassis.add(tailBar);
  [-0.64 * wS, 0.64 * wS].forEach(bx => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 0.09), brakeLMat); b.position.set(bx, tailBar.position.y, rZ + 0.01); chassis.add(b); });
  const indFL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.08), new THREE.MeshBasicMaterial({ color: 0x3f2a06 }));
  const indFR = indFL.clone(); indFR.material = indFL.material.clone();
  indFL.position.set(-1.04 * wS, beltY + 0.04, -0.65 * lenS); indFR.position.set(1.04 * wS, beltY + 0.04, -0.65 * lenS); chassis.add(indFL, indFR);
  const indRLMat = new THREE.MeshBasicMaterial({ color: 0x452804 }), indRRMat = new THREE.MeshBasicMaterial({ color: 0x452804 });
  const nitroFlames = [];
  [-0.54 * wS, 0.54 * wS].forEach(ex => {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.95, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 }));
    fl.rotation.x = Math.PI / 2; fl.position.set(ex, gc + 0.05, rZ + 0.58); fl.visible = false; chassis.add(fl); nitroFlames.push(fl);
  });

  const cockpit = new THREE.Group(); chassis.add(cockpit);
  [-0.40, 0.40].forEach(sx => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.15, 0.52), leatherMat); b.position.set(sx, gc + 0.30, 0.12); cockpit.add(b); const k = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.14), leatherMat); k.position.set(sx, gc + 0.62, 0.36); k.rotation.x = 0.22; cockpit.add(k); });
  const rearBench = new THREE.Group(), rearCapt = new THREE.Group(), thirdRow = new THREE.Group();
  cockpit.add(rearBench, rearCapt, thirdRow);
  const rb = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.44, 0.45), leatherMat); rb.position.set(0, gc + 0.44, 0.92 * lenS); rearBench.add(rb);
  [-0.44, 0.44].forEach(sx => { const cb = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.48), leatherMat); cb.position.set(sx, gc + 0.32, 0.88 * lenS); rearCapt.add(cb); });
  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.56), woodMat); rArm.position.set(0, gc + 0.46, 0.92 * lenS); rearCapt.add(rArm);
  [-0.36, 0.36].forEach(sx => { const jb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.38), leatherMat); jb.position.set(sx, gc + 0.38, 1.40 * lenS); thirdRow.add(jb); });
  const setSeatLayout = id => { rearBench.visible = (id === '5' || id === '7'); rearCapt.visible = (id === '4'); thirdRow.visible = (id === '7'); };
  setSeatLayout(opts.seatLayout || ed.layout);

  const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.56 * wS, 0.16, 0.56), darkDash); dTop.position.set(0, beltY, -0.58 * lenS); cockpit.add(dTop);
  const steerPivot = new THREE.Group(); steerPivot.position.set(0.40, beltY - 0.04, -0.20 * lenS); steerPivot.rotation.x = -0.28;
  steerPivot.add(new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.019, 10, 26), darkDash));
  steerPivot.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.026, 0.018), chrome));
  cockpit.add(steerPivot);

  const tyreGeo = new THREE.CylinderGeometry(wRad, wRad, isSuv ? 0.31 : 0.27, 24); tyreGeo.rotateZ(Math.PI / 2);
  const tyreMat = new THREE.MeshStandardMaterial({ map: tex.tyre, roughness: 0.88 });
  const rimMat = new THREE.MeshStandardMaterial({ color: ed.rim, roughness: 0.20, metalness: 0.90 });
  const discMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.30, metalness: 0.88 });
  const calMat = new THREE.MeshStandardMaterial({ color: ed.caliper, roughness: 0.30, metalness: 0.42 });
  const wheels = [], steerPivots = [];
  [[-0.87*wS, wRad, -1.48*lenS, true],[0.87*wS, wRad, -1.48*lenS, true],[-0.87*wS, wRad, 1.46*lenS, false],[0.87*wS, wRad, 1.46*lenS, false]].forEach(([wx, wy, wz, isF]) => {
    const sp = new THREE.Group(); sp.position.set(wx, wy, wz);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.12), calMat); cal.position.set(wx > 0 ? 0.02 : -0.02, 0.04, 0.16); sp.add(cal);
    const spin = new THREE.Group();
    const ty = new THREE.Mesh(tyreGeo, tyreMat); ty.castShadow = true; spin.add(ty);
    const dc = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.62, wRad * 0.62, 0.05, 16), discMat); dc.rotation.z = Math.PI / 2; spin.add(dc);
    const lp = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.68, 0.022, 8, 22), chrome); lp.rotation.y = Math.PI / 2; lp.position.x = wx > 0 ? 0.13 : -0.13; spin.add(lp);
    for (let k = 0; k < 5; k++) { const sk = new THREE.Mesh(new THREE.BoxGeometry(0.032, wRad * 1.28, 0.034), rimMat); sk.position.x = wx > 0 ? 0.125 : -0.125; sk.rotation.x = (k / 5) * Math.PI; spin.add(sk); }
    sp.add(spin); root.add(sp); wheels.push(spin); if (isF) steerPivots.push(sp);
  });

  return {
    root, chassis, steerPivot, steerPivots, wheels, brakeLMat, tailMat, indFL, indFR, indRLMat, indRRMat, nitroFlames, glassMat,
    setPaintColor: hx => paintMat.color.setHex(hx),
    setSeatTheme: id => { leatherMat.map = getLeatherTexture(id); leatherMat.needsUpdate = true; },
    setSeatLayout
  };
}

export function render3DCardThumbnails() {
  const out = {};
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x0c1626);
  const cam = new THREE.PerspectiveCamera(34, 132 / 68, 0.1, 60);
  sc.add(new THREE.AmbientLight(0xdbeafe, 0.92));
  const k = new THREE.DirectionalLight(0xfff8eb, 2.2); k.position.set(7, 9, 7); sc.add(k);
  const r = new THREE.DirectionalLight(0x38bdf8, 1.1); r.position.set(-8, 4, -6); sc.add(r);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(10, 32), new THREE.MeshStandardMaterial({ color: 0x101a2a, roughness: 0.25, metalness: 0.5 })); fl.rotation.x = -Math.PI / 2; sc.add(fl);
  const ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  ren.setSize(264, 136); ren.outputColorSpace = THREE.SRGBColorSpace; ren.toneMapping = THREE.ACESFilmicToneMapping;
  VEHICLE_EDITIONS.forEach(ed => {
    const car = buildSculptedVehicle(ed);
    if (ed.kind === 'bus') { cam.position.set(8.2, 3.0, -9.2); cam.lookAt(0, 1.5, 0); car.root.rotation.y = -Math.PI * 0.12; }
    else { cam.position.set(4.5, 1.95, 5.1); cam.lookAt(0, 0.68, 0); car.root.rotation.y = Math.PI * 0.14; }
    sc.add(car.root); ren.render(sc, cam); out[ed.id] = ren.domElement.toDataURL('image/jpeg', 0.86);
    sc.remove(car.root); disposeObject3D(car.root);
  });
  ren.dispose();
  return out;
}

// =========================================================================
// Indian Public Transport Traffic & Character Builders (Front = +X)
// =========================================================================
export function makeAutoRickshaw() {
  const g = new THREE.Group();
  const green = new THREE.MeshPhysicalMaterial({ color: 0x15803d, roughness: 0.28, metalness: 0.18, clearcoat: 0.7 });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 });
  const black = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.75 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x111e2d, roughness: 0.08, metalness: 0.6 });
  const tyreMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.92 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.22, metalness: 0.88 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.62, 1.24), green);
  body.position.set(0, 0.56, 0); body.castShadow = true; g.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.92, 1.26), yellow);
  top.position.set(-0.22, 1.32, 0); top.castShadow = true; g.add(top);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 1.30), black);
  roof.position.set(-0.08, 1.82, 0); g.add(roof);
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 1.06), glass);
  ws.position.set(0.95, 1.26, 0); ws.rotation.z = 0.2; g.add(ws);
  const frontNose = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.92), yellow);
  frontNose.position.set(1.06, 0.62, 0); g.add(frontNose);
  const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), new THREE.MeshBasicMaterial({ color: 0xfff8dc }));
  hl.rotation.z = Math.PI / 2; hl.position.set(1.36, 0.72, 0); g.add(hl);
  const tailMat = new THREE.MeshBasicMaterial({ color: 0x991b1b });
  [-0.42, 0.42].forEach(z => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.2), tailMat);
    tl.position.set(-1.2, 0.62, z); g.add(tl);
  });

  const wGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.18, 14); wGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.2, 8); rimGeo.rotateX(Math.PI / 2);
  const wheels = [];
  [[0.92, 0.28, 0], [-0.78, 0.28, 0.64], [-0.78, 0.28, -0.64]].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wGeo, tyreMat); w.position.set(x, y, z); w.castShadow = true;
    w.add(new THREE.Mesh(rimGeo, chrome)); g.add(w); wheels.push(w);
  });
  g.userData.wheels = wheels;
  g.userData.tailMat = tailMat;
  return g;
}

export function makeDelhiTaxi() {
  const car = makeCar('sedan', 0x11141a, true);
  // Iconic yellow roof & TAXI top dome sign
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 1.48), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 }));
  roof.position.set(-0.22, 1.56, 0); car.add(roof);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.56), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  sign.position.set(-0.18, 1.69, 0); car.add(sign);
  return car;
}

export function makeCargoTruck() {
  const g = new THREE.Group();
  const cabMat = new THREE.MeshPhysicalMaterial({ color: 0xea580c, roughness: 0.32, metalness: 0.25, clearcoat: 0.6 });
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.65 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x112030, roughness: 0.08, metalness: 0.68 });
  const tyreMat = new THREE.MeshStandardMaterial({ color: 0x13161b, roughness: 0.92 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.25, metalness: 0.85 });

  // Truck chassis & cab (+X front)
  const bed = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.45, 2.38), new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 }));
  bed.position.set(-0.2, 0.72, 0); g.add(bed);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.15, 2.32), cabMat);
  cab.position.set(2.35, 1.85, 0); cab.castShadow = true; g.add(cab);
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.86, 2.02), glass);
  ws.position.set(3.43, 2.2, 0); g.add(ws);
  const cargo = new THREE.Mesh(new THREE.BoxGeometry(4.95, 2.55, 2.42), boxMat);
  cargo.position.set(-1.35, 2.22, 0); cargo.castShadow = true; cargo.receiveShadow = true; g.add(cargo);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.98, 0.34, 2.45), stripeMat);
  stripe.position.set(-1.35, 1.45, 0); g.add(stripe);

  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0x991b1b });
  [-0.85, 0.85].forEach(z => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.42), hlMat); hl.position.set(3.45, 1.15, z); g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.44), tailMat); tl.position.set(-3.84, 0.92, z); g.add(tl);
  });

  const wGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.36, 16); wGeo.rotateX(Math.PI / 2);
  const rGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.38, 10); rGeo.rotateX(Math.PI / 2);
  const wheels = [];
  [[2.35, 0.52, 1.18], [2.35, 0.52, -1.18], [-1.95, 0.52, 1.18], [-1.95, 0.52, -1.18], [-0.75, 0.52, 1.18], [-0.75, 0.52, -1.18]].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wGeo, tyreMat); w.position.set(x, y, z); w.castShadow = true;
    w.add(new THREE.Mesh(rGeo, rimMat)); g.add(w); wheels.push(w);
  });
  g.userData.wheels = wheels;
  g.userData.tailMat = tailMat;
  return g;
}

// Detailed multi-part 3D Indian Passenger / Staff / Police figure
export function makeIndianPerson(outfitColor = 0x2563eb, skinColor = 0xc68652, pantColor = 0x1e293b, capColor = null) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.78 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: outfitColor, roughness: 0.85 });
  const pantMat = new THREE.MeshStandardMaterial({ color: pantColor, roughness: 0.88 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.9 });

  // Legs (pivot at hip for walk cycle)
  const legGeo = new THREE.CylinderGeometry(0.085, 0.07, 0.76, 8); legGeo.translate(0, -0.38, 0);
  const legL = new THREE.Mesh(legGeo, pantMat); legL.position.set(-0.11, 0.76, 0); legL.castShadow = true;
  const legR = new THREE.Mesh(legGeo, pantMat); legR.position.set(0.11, 0.76, 0); legR.castShadow = true;
  g.add(legL, legR);

  // Torso (slightly tapered kurta/shirt)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.62, 10), shirtMat);
  torso.position.set(0, 1.08, 0); torso.scale.set(1.12, 1, 0.78); torso.castShadow = true; g.add(torso);

  // Arms
  const armGeo = new THREE.CylinderGeometry(0.055, 0.05, 0.56, 8); armGeo.translate(0, -0.25, 0);
  const armL = new THREE.Mesh(armGeo, shirtMat); armL.position.set(-0.26, 1.34, 0);
  const armR = new THREE.Mesh(armGeo, shirtMat); armR.position.set(0.26, 1.34, 0);
  g.add(armL, armR);

  // Head & hair / cap
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), skinMat);
  head.position.set(0, 1.56, 0); head.castShadow = true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), capColor ? new THREE.MeshStandardMaterial({ color: capColor }) : hairMat);
  hair.position.set(0, 1.59, 0); g.add(hair);

  g.userData = { legL, legR, armL, armR };
  return g;
}
