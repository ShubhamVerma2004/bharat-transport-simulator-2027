/* =========================================================================
 * BHARAT TRANSPORT SIMULATOR 2027 — Uploaded Real 3D WAP-7 Locomotive Loader
 * Loads /models/train_wap7/wap7.glb (stripped of embedded tracks, 22.3 MB)
 * Uses EXACT vertex-space bounding box (immune to Blender rotated AABB bloat!)
 * Normalizes scale to 20.5m length, wheels seated tightly on rail head (y=0.38).
 * ========================================================================= */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

let cachedPromise = null;

function computeExactVertexBox(root) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  root.traverse(obj => {
    if (!obj.isMesh || !obj.geometry) return;
    const pos = obj.geometry.attributes?.position;
    if (!pos) return;
    const m = obj.matrixWorld;
    // Sample every vertex (or step 1 on small meshes) for exact transformed bounds
    const step = pos.count > 50000 ? 4 : 1;
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m);
      box.expandByPoint(v);
    }
  });
  return box;
}

export function loadWAP7LocomotiveGLB() {
  if (cachedPromise) return cachedPromise;
  cachedPromise = new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(
      '/models/train_wap7/wap7.glb',
      gltf => {
        const raw = gltf.scene;

        raw.traverse(obj => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach(m => {
              if (!m) return;
              if (m.name && m.name.toLowerCase().includes('glass')) {
                m.roughness = 0.08;
                m.metalness = 0.45;
              }
            });
          }
        });

        // Wrap & compute EXACT vertex-space bounds (NOT inflated local AABB corners!)
        const pivot = new THREE.Group();
        pivot.add(raw);
        const rawBox = computeExactVertexBox(pivot);
        const rawSize = new THREE.Vector3();
        rawBox.getSize(rawSize);

        // Rotate so the longest horizontal axis aligns with Z (forward = -Z)
        const holder = new THREE.Group();
        holder.add(pivot);
        if (rawSize.x > rawSize.z) {
          pivot.rotation.y = Math.PI / 2;
        }
        const box2 = computeExactVertexBox(holder);
        const size2 = new THREE.Vector3();
        const center2 = new THREE.Vector3();
        box2.getSize(size2);
        box2.getCenter(center2);

        // Authentic Broad-Gauge WAP-7 length = 20.5m, rail head sits at y = 0.36
        const maxLen = Math.max(size2.x, size2.z, 0.001);
        const scale = 20.5 / maxLen;
        holder.scale.setScalar(scale);

        // Shift so center X/Z = 0 and EXACT wheel bottom sits firmly at y = 0.40 (gleaming rail head = 0.41)!
        const wrapper = new THREE.Group();
        wrapper.add(holder);
        holder.position.set(
          -center2.x * scale,
          -box2.min.y * scale + 0.40,
          -center2.z * scale
        );

        // Add subtle twin headlamp glows on front nose (-Z) wired to headlight toggle
        const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
        const hlTop = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 12), hlMat);
        hlTop.rotation.x = Math.PI / 2;
        hlTop.position.set(0, 4.35, -9.9);
        wrapper.add(hlTop);

        const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.14), hlMat);
        hlL.position.set(-0.92, 1.85, -10.15);
        const hlR = hlL.clone();
        hlR.position.x = 0.92;
        wrapper.add(hlL, hlR);

        // Note: omit GLB wheel meshes from coach-style rotation.x spin to avoid tilting Blender Z-rotated axles
        wrapper.userData = { wheels: [], hlMat, isRealWAP7: true, sharedCache: true };
        resolve(wrapper);
      },
      undefined,
      err => {
        cachedPromise = null;
        reject(err);
      }
    );
  });
  return cachedPromise;
}

export function cloneWAP7(master, livery = null) {
  const c = master.clone(true);
  let hlMat = null;
  c.traverse(obj => {
    if (!obj.isMesh) return;
    if (obj.material && obj.material.isMeshBasicMaterial && obj.material.color?.getHex() === 0xfff8dc) {
      hlMat = obj.material;
    }
    // Live livery tinting so Locomotive matches LHB Red / ICF Blue+Yellow / Express colors!
    if (livery && !livery.preserveOriginalLoco && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const nextMats = mats.map(m => {
        if (!m) return m;
        const nm = (m.name || '').toLowerCase();
        if (nm.includes('train body') || nm === 'material.061' || nm === 'top.001' || nm === 'top 2') {
          const cm = m.clone();
          cm.color = new THREE.Color(livery.body);
          if (nm.includes('train body')) {
            cm.map = null; // solid clean LHB Red / ICF Blue paint without white text bleed
            cm.needsUpdate = true;
          }
          return cm;
        }
        if (nm.includes('.train low') || nm === 'material.032' || nm === 'material.018') {
          const cm = m.clone();
          cm.color = new THREE.Color(livery.stripe);
          cm.needsUpdate = true;
          return cm;
        }
        return m;
      });
      obj.material = Array.isArray(obj.material) ? nextMats : nextMats[0];
    }
  });
  c.userData = { wheels: [], hlMat, isRealWAP7: true, sharedCache: true };
  return c;
}
