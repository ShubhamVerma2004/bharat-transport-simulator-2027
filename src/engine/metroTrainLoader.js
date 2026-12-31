/* =========================================================================
 * Cached OBJ + PBR Texture Loader for Real KS_3010 Metro Train
 * Uses optimized JPG/PNG textures converted from the uploaded 180MB TGAs
 * (body_color/normal, glass_color, interior_color/normal)
 * ========================================================================= */
import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

let cachedMaster = null;
let loadingPromise = null;

export function loadMetroTrainOBJ() {
  if (cachedMaster) return Promise.resolve(cachedMaster.clone(true));
  if (loadingPromise) return loadingPromise.then(m => m.clone(true));

  loadingPromise = new Promise((resolve, reject) => {
    const texLoader = new THREE.TextureLoader();
    const loadTex = (file, srgb = true) => {
      const tx = texLoader.load(`/models/metro_ks3010/${file}`);
      tx.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tx.anisotropy = 4;
      tx.flipY = true;
      return tx;
    };

    const bodyMat = new THREE.MeshStandardMaterial({
      map: loadTex('body_color.jpg', true),
      normalMap: loadTex('body_normal.jpg', false),
      roughness: 0.36,
      metalness: 0.42,
      side: THREE.DoubleSide
    });
    const interiorMat = new THREE.MeshStandardMaterial({
      map: loadTex('interior_color.jpg', true),
      normalMap: loadTex('interior_normal.jpg', false),
      roughness: 0.72,
      metalness: 0.12,
      side: THREE.DoubleSide
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      map: loadTex('glass_color.png', true),
      color: 0x0f2538,
      roughness: 0.08,
      metalness: 0.55,
      transparent: true,
      opacity: 0.56,
      clearcoat: 1.0,
      side: THREE.DoubleSide
    });

    const objLoader = new OBJLoader();
    objLoader.load(
      '/models/metro_ks3010/KS_3010_obj.obj',
      obj => {
        obj.traverse(ch => {
          if (!ch.isMesh) return;
          const nm = (ch.name || '').toLowerCase();
          ch.castShadow = true;
          ch.receiveShadow = true;
          if (nm.includes('interior') || nm.includes('isl_')) {
            ch.material = interiorMat;
          } else if (nm.startsWith('gl_') || nm.startsWith('ldgl_') || nm.startsWith('rdgl_')) {
            ch.material = glassMat;
          } else {
            ch.material = bodyMat;
          }
        });

        // Normalize true KS_3010 bounds → length 34m (matches viaduct nicely), sit flush on rails y=0
        const box = new THREE.Box3().setFromObject(obj);
        const sz = box.getSize(new THREE.Vector3());
        const scale = 34.0 / Math.max(sz.z, sz.x, 0.001);
        obj.scale.setScalar(scale);
        if (sz.x > sz.z) obj.rotation.y = Math.PI / 2;

        const box2 = new THREE.Box3().setFromObject(obj);
        const center = box2.getCenter(new THREE.Vector3());
        obj.position.set(-center.x, -box2.min.y, -center.z);

        const holder = new THREE.Group();
        holder.add(obj);
        // Subtle glowing headlight bar on front & rear ends of the articulated train
        const hlGeo = new THREE.BoxGeometry(1.8, 0.24, 0.14);
        const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
        const tlMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const frontL = new THREE.Mesh(hlGeo, hlMat); frontL.position.set(0, 1.4, -17.05);
        const rearL = new THREE.Mesh(hlGeo, tlMat); rearL.position.set(0, 1.4, 17.05);
        holder.add(frontL, rearL);

        cachedMaster = holder;
        resolve(holder);
      },
      undefined,
      err => { loadingPromise = null; reject(err); }
    );
  });

  return loadingPromise.then(m => m.clone(true));
}
