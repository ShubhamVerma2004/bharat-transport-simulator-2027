/* =========================================================================
 * Cached OBJ + MTL Loader for Uploaded Real 3D Bus Model (Bus.rar)
 * Strips SketchUp ground shadow box (Mesh35), normalizes scale/bounds,
 * enhances PBR textures, and attaches live brake/head/indicator lights!
 * ========================================================================= */
import * as THREE from 'three';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

let cachedMaster = null;
let loadingPromise = null;

function prepareBusClone(master) {
  const busInner = master.clone(true);
  // Clone materials on lights/paint independently if needed later
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  chassis.add(busInner);
  root.add(chassis);

  // Add realistic live Headlights, Tail/Brake bar & Blinking Left/Right Indicators
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  [-0.92, 0.92].forEach(hx => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.12), hlMat);
    hl.position.set(hx, 0.72, -5.06);
    chassis.add(hl);
  });

  const tailMat = new THREE.MeshBasicMaterial({ color: 0x991b1b });
  const brakeLMat = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.1), tailMat);
  tailBar.position.set(0, 0.85, 5.06);
  chassis.add(tailBar);
  [-0.88, 0.88].forEach(bx => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.12), brakeLMat);
    b.position.set(bx, 0.85, 5.07);
    chassis.add(b);
  });

  const indFL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.1), new THREE.MeshBasicMaterial({ color: 0x3f2a06 }));
  const indFR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.1), new THREE.MeshBasicMaterial({ color: 0x3f2a06 }));
  indFL.position.set(-1.18, 0.62, -5.06);
  indFR.position.set(1.18, 0.62, -5.06);
  const indRLMat = new THREE.MeshBasicMaterial({ color: 0x452804 });
  const indRRMat = new THREE.MeshBasicMaterial({ color: 0x452804 });
  const indRL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.1), indRLMat);
  const indRR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.1), indRRMat);
  indRL.position.set(-1.18, 0.68, 5.07);
  indRR.position.set(1.18, 0.68, 5.07);
  chassis.add(indFL, indFR, indRL, indRR);

  return {
    root, chassis,
    wheels: [], steerPivots: [], steerPivot: null,
    brakeLMat, tailMat, indFL, indFR, indRLMat, indRRMat,
    doorPivot: null, nitroFlames: [], glassMat: null,
    setPaintColor: () => {},
    setSeatTheme: () => {},
    setSeatLayout: () => {}
  };
}

export function loadUploadedBusOBJ() {
  if (cachedMaster) return Promise.resolve(prepareBusClone(cachedMaster));
  if (loadingPromise) return loadingPromise.then(m => prepareBusClone(m));

  loadingPromise = new Promise((resolve, reject) => {
    const mtlLoader = new MTLLoader();
    mtlLoader.setPath('/models/bus_custom/');
    mtlLoader.setResourcePath('/models/bus_custom/');

    mtlLoader.load(
      'bus.mtl',
      materials => {
        materials.preload();
        const objLoader = new OBJLoader();
        objLoader.setMaterials(materials);
        objLoader.setPath('/models/bus_custom/');
        objLoader.load(
          'bus.obj',
          obj => {
            // Strip SketchUp flat ground shadow plane (Mesh35 Model)
            const toRemove = [];
            obj.traverse(ch => {
              if (ch.name && ch.name.startsWith('Mesh35')) toRemove.push(ch);
            });
            toRemove.forEach(ch => ch.parent?.remove(ch));

            // Enhance materials: SRGB colorSpace + DoubleSide + realistic automotive sheen
            obj.traverse(ch => {
              if (!ch.isMesh) return;
              ch.castShadow = true;
              ch.receiveShadow = true;
              const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
              ch.material = mats.map(m => {
                if (!m) return m;
                const map = m.map || null;
                if (map) {
                  map.colorSpace = THREE.SRGBColorSpace;
                  map.anisotropy = 4;
                  map.needsUpdate = true;
                }
                const col = m.color ? m.color.clone() : new THREE.Color(0xffffff);
                // Brighten slightly if SketchUp exported low diffuse Kd with texture
                if (map) col.setRGB(1, 1, 1);
                return new THREE.MeshStandardMaterial({
                  color: col,
                  map,
                  roughness: map ? 0.34 : 0.45,
                  metalness: map ? 0.16 : 0.25,
                  side: THREE.DoubleSide
                });
              });
              if (ch.material.length === 1) ch.material = ch.material[0];
            });

            // Normalize exact true bus bounds → 10.2m length, FLIP 180° so front windshield faces -Z (forward!)
            const box = new THREE.Box3().setFromObject(obj);
            const sz = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(sz.x, sz.z, 0.001);
            const s = 10.2 / maxDim;
            obj.scale.setScalar(s);
            obj.rotation.y = (sz.x > sz.z ? Math.PI / 2 : 0) + Math.PI;

            const box2 = new THREE.Box3().setFromObject(obj);
            const center = box2.getCenter(new THREE.Vector3());
            obj.position.set(-center.x, -box2.min.y, -center.z);

            const holder = new THREE.Group();
            holder.add(obj);
            cachedMaster = holder;
            resolve(holder);
          },
          undefined,
          err => { loadingPromise = null; reject(err); }
        );
      },
      undefined,
      err => { loadingPromise = null; reject(err); }
    );
  });

  return loadingPromise.then(m => prepareBusClone(m));
}
