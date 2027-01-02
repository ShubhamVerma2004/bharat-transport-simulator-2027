/* =========================================================================
 * BHARAT TRANSPORT SIMULATOR 2027 — Unified GLB Asset Hub
 * Loads, caches, grounds (exact vertex Box3), orients (front = -Z),
 * recolors paint/body panels, and dynamically re-signs station boards!
 *
 * Verified orientations from GLB mesh geometry:
 *   - All 13 car GLBs & intercity_bus.glb: front faces +Z -> rotated Math.PI -> -Z
 *   - wap7_lhb_full_rake, icf_wap4_full_rake, amrit_bharat_v3: loco at +Z -> rotated Math.PI -> -Z
 *   - All train/metro GLBs are true 1:1 broad-gauge scale (3.16–3.26m W, 5.25–5.59m H)
 *   - varanasi_station.glb has sign1..sign35 nodes for live Hindi+English renaming!
 * ========================================================================= */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const gltfCache = new Map();
const loader = new GLTFLoader();

function loadRawGLTF(url) {
  if (!gltfCache.has(url)) {
    const p = new Promise((resolve, reject) => {
      loader.load(url, gltf => resolve(gltf.scene), undefined, err => {
        gltfCache.delete(url);
        reject(err);
      });
    });
    gltfCache.set(url, p);
  }
  return gltfCache.get(url);
}

export function computeExactBox(root) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  root.traverse(obj => {
    if (!obj.isMesh || !obj.geometry?.attributes?.position) return;
    const pos = obj.geometry.attributes.position;
    const m = obj.matrixWorld;
    const step = pos.count > 20000 ? 4 : 1;
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m);
      box.expandByPoint(v);
    }
  });
  return box;
}

export function makeStationSignTexture(hi, en, bg = '#facc15', fg = '#111827', border = '#111827') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 500, 148);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.font = 'bold 42px Arial';
  ctx.fillText(hi || en, 256, 66);
  ctx.font = 'bold 28px Arial';
  ctx.fillText((en || '').toUpperCase(), 256, 120);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

export function makeSquareSignTexture(code, bg = '#0f172a', fg = '#fbbf24') {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 192, 192);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 176, 176);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px Arial';
  ctx.fillText((code || 'IR').slice(0, 5).toUpperCase(), 96, 102);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Arial';
  ctx.fillText('STATION', 96, 146);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

/**
 * Loads a GLB car or bus, rotates front from +Z -> -Z, normalizes length,
 * grounds bottom cleanly at y = 0, and recolors body paint panels cleanly.
 */
export async function loadGLBVehicle(url, targetLen = 4.6, paintHex = null, isBus = false, options = {}) {
  const master = await loadRawGLTF(url);
  const clone = master.clone(true);
  const bodyColor = paintHex !== null ? new THREE.Color(paintHex) : null;
  const paintMats = [];

  clone.traverse(obj => {
    if (!obj.isMesh) return;
    obj.castShadow = !options.noShadow;
    obj.receiveShadow = true;
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const nm = (obj.name || '').toLowerCase();
      const isPaint = isBus
        ? (nm.includes('body_side') || nm.includes('body_right') || nm.includes('body_front') || nm.includes('body_rear') || nm.includes('body_left') || nm.includes('door_front_side') || nm.includes('body_roof'))
        : (nm.includes('paint') || (nm.includes('body') && !nm.includes('glass') && !nm.includes('tyre') && !nm.includes('wheel') && !nm.includes('interior') && !nm.includes('alloy') && !nm.includes('trim') && !nm.includes('plate')));
      if (isPaint) {
        const next = mats.map(m => {
          if (!m) return m;
          const mn = (m.name || '').toLowerCase();
          if (mn.includes('glass') || mn.includes('rubber') || mn.includes('tyre') || mn.includes('chrome') || mn.includes('plate')) return m;
          const cm = m.clone();
          if (bodyColor) cm.color = bodyColor.clone();
          if (!isBus) {
            cm.metalness = Math.max(cm.metalness ?? 0.35, 0.38);
            cm.roughness = Math.min(cm.roughness ?? 0.3, 0.28);
          }
          cm.needsUpdate = true;
          paintMats.push(cm);
          return cm;
        });
        obj.material = Array.isArray(obj.material) ? next : next[0];
      }
    }
  });

  // All 13 car GLBs and intercity_bus.glb face +Z -> rotate Math.PI so front faces -Z!
  const pivot = new THREE.Group();
  clone.rotation.y = Math.PI;
  pivot.add(clone);

  const box = computeExactBox(pivot);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  // Rotate if somehow wider than long
  if (size.x > size.z) {
    clone.rotation.y += Math.PI / 2;
    const b2 = computeExactBox(pivot);
    b2.getSize(size);
    b2.getCenter(center);
    box.copy(b2);
  }

  const scale = targetLen / Math.max(size.z, 0.001);
  const wrapper = new THREE.Group();
  pivot.scale.setScalar(scale);
  pivot.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  wrapper.add(pivot);

  const setPaintColor = hex => {
    const col = new THREE.Color(hex);
    paintMats.forEach(m => { m.color.copy(col); });
  };

  wrapper.userData = {
    root: wrapper,
    chassis: pivot,
    wheels: [],
    steerPivots: [],
    steerPivot: null,
    brakeLMat: null,
    tailMat: null,
    indFL: null,
    indFR: null,
    nitroFlames: [],
    glassMat: null,
    wheelRadius: isBus ? 0.52 : 0.36,
    setPaintColor,
    sharedCache: true,
    isRealGLB: true
  };
  return wrapper;
}

/**
 * Loads any Indian Railways or Delhi Metro GLB train/rake.
 * Front locomotive always faces -Z.
 * When keepRealScale=true (default), preserves true 1:1 broad-gauge width & height!
 * If alignFrontZ is provided (e.g. -10), positions the lead nose right at z = alignFrontZ
 * so driver cabin & station stop points line up identically for locos, EMUs & full rakes!
 */
export async function loadGLBTrain(
  url,
  { maxLength = null, railHeadY = 0.40, stripeHex = null, alignFrontZ = null, rotate180 = true, castShadow = false } = {}
) {
  const master = await loadRawGLTF(url);
  const clone = master.clone(true);

  clone.traverse(obj => {
    if (!obj.isMesh) return;
    obj.castShadow = castShadow;
    obj.receiveShadow = true;
  });

  const pivot = new THREE.Group();
  if (rotate180) clone.rotation.y = Math.PI;
  pivot.add(clone);

  const box = computeExactBox(pivot);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  if (size.x > size.z) {
    clone.rotation.y += Math.PI / 2;
    const b2 = computeExactBox(pivot);
    b2.getSize(size);
    b2.getCenter(center);
    box.copy(b2);
  }

  const rawLen = Math.max(size.z, 0.001);
  const widthScale = 3.18 / Math.max(size.x, 0.001);
  const finalScale = maxLength ? Math.min(maxLength / rawLen, 1.0) : Math.min(Math.max(widthScale, 0.90), 1.05);

  const scaledLen = size.z * finalScale;
  const scaledW = size.x * finalScale;
  const scaledH = size.y * finalScale;

  // Position pivot so either centered OR front nose aligns cleanly to alignFrontZ
  let posZ = -center.z * finalScale;
  let frontZ = -(scaledLen / 2);
  let rearZ = scaledLen / 2;
  if (alignFrontZ !== null) {
    posZ = alignFrontZ - box.min.z * finalScale;
    frontZ = alignFrontZ;
    rearZ = alignFrontZ + scaledLen;
  }

  const wrapper = new THREE.Group();
  pivot.scale.setScalar(finalScale);
  pivot.position.set(-center.x * finalScale, -box.min.y * finalScale + railHeadY, posZ);
  wrapper.add(pivot);

  // Keep pure original GLB geometry (no overlaid headlight box or stripe band!)
  wrapper.userData = {
    wheels: [],
    hlMat: null,
    sharedCache: true,
    isRealGLB: true,
    length: scaledLen,
    width: scaledW,
    height: scaledH,
    frontZ,
    rearZ
  };
  return wrapper;
}

/**
 * Loads varanasi_station_connected.glb (1:1 real-world meters, 744m continuous rails!)
 * and dynamically re-signs ALL `sign*` boards with the target station's authentic
 * Hindi + English name and station code!
 */
export async function loadGLBStation(
  url = '/models/glb/varanasi_station_connected.glb',
  { targetLen = 110, keepRealScale = true, railAlignY = 0.0, hi = 'वाराणसी जंक्शन', en = 'Varanasi Jn', code = 'BSB', bg = '#facc15', fg = '#111827', border = '#111827' } = {}
) {
  const master = await loadRawGLTF(url);
  const clone = master.clone(true);
  const wideSignTex = makeStationSignTexture(hi, en, bg, fg, border);
  const sqSignTex = makeSquareSignTexture(code || en.slice(0, 4), bg === '#facc15' ? '#0f172a' : bg, bg === '#facc15' ? '#fbbf24' : fg);

  clone.traverse(obj => {
    if (!obj.isMesh) return;
    obj.castShadow = false;
    obj.receiveShadow = true;
    const nm = (obj.name || '').toLowerCase();
    if (nm.includes('sign')) {
      const geo = obj.geometry;
      if (geo && !geo.boundingBox) geo.computeBoundingBox();
      const bb = geo?.boundingBox;
      let isWide = true;
      if (bb) {
        const dx = bb.max.x - bb.min.x;
        const dy = bb.max.y - bb.min.y;
        const dz = bb.max.z - bb.min.z;
        const horiz = Math.max(dx, dz);
        isWide = horiz > dy * 1.25;
      }
      obj.material = new THREE.MeshBasicMaterial({
        map: isWide ? wideSignTex : sqSignTex,
        side: THREE.DoubleSide
      });
    }
  });

  const pivot = new THREE.Group();
  pivot.add(clone);
  const box = computeExactBox(pivot);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scale = keepRealScale ? 1.0 : (targetLen / Math.max(size.x, size.z, 0.001));
  const wrapper = new THREE.Group();
  pivot.scale.setScalar(scale);
  if (keepRealScale) {
    // Preserve native railtop = 0 alignment so connected rails sit flush on the corridor!
    pivot.position.set(0, railAlignY, 0);
  } else {
    pivot.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  }
  wrapper.add(pivot);
  wrapper.userData = { sharedCache: true, size: size.multiplyScalar(scale) };
  return wrapper;
}

export const PASSENGER_GLB_URLS = [
  '/models/glb/passengers/yatri_man.glb',
  '/models/glb/passengers/yatri_girl.glb',
  '/models/glb/passengers/09_student_ladka.glb',
  '/models/glb/passengers/19_office_ladka.glb',
  '/models/glb/passengers/29_tourist_ladka.glb',
  '/models/glb/passengers/35_buzurg_ladka.glb',
  '/models/glb/passengers/43_aam_ladka.glb',
  '/models/glb/passengers/01_baccha_ladka.glb',
  '/models/glb/passengers/02_baccha_ladki.glb'
];

/**
 * Loads one of the 9 real GLB passenger models (yatri_man, yatri_girl,
 * student, office, tourist, buzurg, aam, kid boy, kid girl).
 * Grounds feet cleanly at y = 0, exposes legL/legR/armL/armR for walk cycles,
 * and optionally tints outfit material (jacket/hoodie/kurti/pink).
 */
export async function loadGLBPassenger(variantIdx = 0, { height = null, outfitHex = null } = {}) {
  const url = PASSENGER_GLB_URLS[Math.abs(variantIdx) % PASSENGER_GLB_URLS.length];
  const master = await loadRawGLTF(url);
  const clone = master.clone(true);

  const tintColor = outfitHex !== null ? new THREE.Color(outfitHex) : null;
  clone.traverse(obj => {
    if (!obj.isMesh) return;
    obj.castShadow = false;
    obj.receiveShadow = true;
    if (tintColor && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const next = mats.map(m => {
        if (!m) return m;
        const mn = (m.name || '').toLowerCase();
        if (mn.includes('jacket') || mn.includes('hoodie') || mn.includes('kurti')) {
          const cm = m.clone();
          cm.color = tintColor.clone();
          cm.needsUpdate = true;
          return cm;
        }
        return m;
      });
      obj.material = Array.isArray(obj.material) ? next : next[0];
    }
  });

  const pivot = new THREE.Group();
  pivot.add(clone);
  const box = computeExactBox(pivot);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const defaultH = url.includes('baccha') ? 1.18 : 1.72;
  const targetH = height || defaultH;
  const scale = targetH / Math.max(size.y, 0.001);

  const wrapper = new THREE.Group();
  pivot.scale.setScalar(scale);
  pivot.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  wrapper.add(pivot);

  wrapper.userData = {
    legL: clone.getObjectByName('legL') || null,
    legR: clone.getObjectByName('legR') || null,
    armL: clone.getObjectByName('armL') || null,
    armR: clone.getObjectByName('armR') || null,
    sharedCache: true,
    isRealGLB: true
  };
  return wrapper;
}

/**
 * Loads railway_bridge_scene.glb (143m real steel-truss river bridge!).
 * Hides the static baked `train` mesh so player/AI trains pass straight through!
 * Rotates X -> Z, widens slightly across X so BOTH double-tracks (0.0m & 4.6m)
 * sit cleanly inside the truss girders, and aligns rail deck flush at y = 0.36.
 */
export async function loadGLBBridge(url = '/models/glb/railway_bridge_scene.glb', { centerX = 2.3, railY = 0.0 } = {}) {
  const master = await loadRawGLTF(url);
  const clone = master.clone(true);

  clone.traverse(obj => {
    const nm = (obj.name || '').toLowerCase();
    if (nm === 'train' || nm.startsWith('train_')) {
      obj.visible = false;
      return;
    }
    if (obj.isMesh) {
      obj.castShadow = false;
      obj.receiveShadow = true;
    }
  });

  // Bridge spans X=[-22..121] (center ~49.5); rotate +PI/2 so it spans along Z!
  const pivot = new THREE.Group();
  clone.rotation.y = Math.PI / 2;
  clone.position.set(0, railY, 49.4);
  pivot.add(clone);

  // Widen gently across X (1.42x) so both 0.0m & 4.6m tracks fit cleanly inside the truss!
  pivot.scale.set(1.42, 1.08, 1.0);

  const wrapper = new THREE.Group();
  wrapper.position.set(centerX, 0, 0);
  wrapper.add(pivot);
  // Make river & canyon base visible even from afar
  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(360, 152),
    new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.14, metalness: 0.35, clearcoat: 0.9 })
  );
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -8.8, 0);
  wrapper.add(river);
  wrapper.userData = { sharedCache: true, isRealGLB: true };
  return wrapper;
}

/**
 * Loads reusable real GLB track kit geometry + materials (`concrete_sleeper_psc.glb`,
 * `rail.glb`) for ultra-fast GPU InstancedMesh tracks across Metro & Indian Railways!
 */
export async function loadGLBTrackPart(url) {
  const master = await loadRawGLTF(url);
  const parts = [];
  master.traverse(obj => {
    if (obj.isMesh && obj.geometry) {
      parts.push({ geometry: obj.geometry, material: obj.material });
    }
  });
  return parts;
}

/**
 * Loads any railway_track_kit GLB (`double_crossover_scissors.glb`, `portal_frame.glb`,
 * `ohe_mast_single.glb`, `proceed_green.glb`, `caution_yellow.glb`, `stop_red.glb`,
 * `speed_board_50.glb`, `caution_board.glb`).
 * Automatically hides green `grass` mat sub-meshes when `hideGrass=true` so crossovers
 * blend seamlessly onto both concrete Metro viaducts and Railway ballast beds!
 */
export async function loadGLBTrackObject(url, { hideGrass = true, scaleX = 1, scaleY = 1, scaleZ = 1 } = {}) {
  const master = await loadRawGLTF(url);
  const clone = master.clone(true);
  clone.traverse(obj => {
    if (!obj.isMesh) return;
    obj.castShadow = false;
    obj.receiveShadow = true;
    const mn = (Array.isArray(obj.material) ? obj.material[0]?.name : obj.material?.name || '').toLowerCase();
    if (hideGrass && mn.includes('grass')) {
      obj.visible = false;
    }
  });
  clone.scale.set(scaleX, scaleY, scaleZ);
  clone.userData = { sharedCache: true, isRealGLB: true };
  return clone;
}
