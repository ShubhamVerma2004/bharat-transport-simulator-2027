/* =========================================================================
 * BHARAT TRANSPORT SIMULATOR 2027 — Uploaded Real 3D Railway Station Loader
 * Loads /models/station_custom/station.fbx (4.7 MB Kaydara FBX Binary)
 * Auto-scales & grounds cleanly via Box3 for realistic platform integration.
 * ========================================================================= */
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';

let cachedStation = null;

export function loadCustomStationFBX() {
  if (cachedStation) return cachedStation;
  cachedStation = new Promise((resolve, reject) => {
    const loader = new FBXLoader();
    loader.load(
      '/models/station_custom/station.fbx',
      fbx => {
        fbx.traverse(obj => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            // Ensure materials aren't invisible / overly glossy
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach(m => {
              if (!m) return;
              if (m.shininess !== undefined && m.shininess > 80) m.shininess = 40;
            });
          }
        });
        const box = new THREE.Box3().setFromObject(fbx);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        // Normalize longest horizontal footprint to ~44m station building length
        const maxSpan = Math.max(size.x, size.z, 0.001);
        const scale = 44 / maxSpan;
        const holder = new THREE.Group();
        fbx.scale.setScalar(scale);
        fbx.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        holder.add(fbx);
        // Align longest axis parallel to Z tracks
        if (size.x > size.z) {
          holder.rotation.y = Math.PI / 2;
        }
        holder.userData = { sharedCache: true };
        resolve(holder);
      },
      undefined,
      err => {
        cachedStation = null;
        reject(err);
      }
    );
  });
  return cachedStation;
}
