/* =========================================================================
 * BHARAT TRANSPORT SIMULATOR 2027 — Uploaded Real 3D Coach Loader
 * Loads /models/coach_icf/coach.glb (extracted from Coaches (1).rar, 3.44 MB)
 * Supports dynamic recoloring for EVERY train:
 *   - LHB: Fiery Red (#c21807) + Silver (#e2e8f0)
 *   - ICF: Classic Blue (#1e40af) + Bright Yellow (#facc15)
 *   - Others: trainSpec.color + trainSpec.stripe
 * ========================================================================= */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

let cachedCoach = null;

export function getTrainLivery(trainSpec) {
  if (!trainSpec) return { body: 0xc21807, stripe: 0xe2e8f0, roof: 0xcbd5e1, label: 'LHB' };
  if (trainSpec.id === 'wap7') {
    return { body: 0xf4f6f9, stripe: 0xc21807, roof: 0xd1d5db, preserveOriginalLoco: true, label: 'WAP-7' };
  }
  if (trainSpec.style === 'icf') {
    // Classic Indian Railways ICF: Royal Blue + Bright Yellow!
    const isGreen = trainSpec.id === 'garibrath';
    return {
      body: isGreen ? 0x15803d : 0x1e40af,
      stripe: 0xfacc15,
      roof: 0xcbd5e1,
      label: 'ICF'
    };
  }
  if (trainSpec.style === 'lhb') {
    // Classic Indian Railways LHB: Fiery Red + Silver!
    const customBlue = ['shatabdi', 'bhopal_shatabdi', 'ajmer_shatabdi', 'kalka_shatabdi', 'chd_shatabdi', 'ddn_shatabdi', 'swarn_shatabdi', 'jan_shatabdi', 'gatimaan', 'humsafar', 'gomti_express', 'karnavati', 'brindavan', 'taj_express', 'pragati', 'intercity', 'indrayani', 'godavari', 'janmabhoomi', 'east_coast', 'visakha', 'ashram_express', 'ajmer_intercity', 'padatik', 'kanchankanya', 'gujarat_mail', 'bangalore_mail', 'sayajinagari', 'nanda_devi', 'konark', 'sanghamitra', 'saraighat', 'gujarat_express', 'duronto', 'tejas', 'mahamana', 'neelachal', 'amrit'].includes(trainSpec.id);
    if (customBlue) {
      return { body: trainSpec.color, stripe: trainSpec.stripe, roof: 0xcbd5e1, label: 'LHB' };
    }
    return { body: 0xc21807, stripe: 0xe2e8f0, roof: 0xd1d5db, label: 'LHB' };
  }
  return { body: trainSpec.color ?? 0xc21807, stripe: trainSpec.stripe ?? 0xe2e8f0, roof: 0xcbd5e1, label: 'EXP' };
}

export function loadRealCoachGLB() {
  if (cachedCoach) return cachedCoach;
  cachedCoach = new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(
      '/models/coach_icf/coach.glb',
      gltf => {
        const raw = gltf.scene;
        raw.traverse(obj => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        raw.userData = { sharedCache: true };
        resolve(raw);
      },
      undefined,
      err => {
        cachedCoach = null;
        reject(err);
      }
    );
  });
  return cachedCoach;
}

/**
 * Clones the real coach GLB and paints it in the train's exact LHB / ICF / Express livery,
 * adding crisp color bands, dark windows, couplers & spinning steel bogie wheels.
 */
export function buildRealCoachInstance(master, livery, isDoubleDecker = false) {
  const g = new THREE.Group();
  const clone = master.clone(true);

  const bodyMat = new THREE.MeshPhysicalMaterial({ color: livery.body, roughness: 0.28, metalness: 0.3, clearcoat: 0.65 });
  const stripeMat = new THREE.MeshPhysicalMaterial({ color: livery.stripe, roughness: 0.3, metalness: 0.25, clearcoat: 0.5 });
  const roofMat = new THREE.MeshStandardMaterial({ color: livery.roof, roughness: 0.36, metalness: 0.52 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x161f2b, roughness: 0.68, metalness: 0.45 });
  const winMat = new THREE.MeshPhysicalMaterial({ color: 0x09131f, roughness: 0.06, metalness: 0.72, clearcoat: 1 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.72, metalness: 0.6 });

  clone.traverse(obj => {
    if (!obj.isMesh || !obj.material) return;
    const nm = obj.material.name || '';
    if (nm === 'COACH_BODY') obj.material = bodyMat;
    else if (nm === 'COACH_STRIPE') obj.material = stripeMat;
    else if (nm === 'COACH_ROOF') obj.material = roofMat;
    else obj.material = darkMat;
  });

  // Scale slightly taller for Double-Decker express while grounding neatly on rail head (y = 0.40)
  clone.scale.set(0.96, isDoubleDecker ? 0.94 : 0.80, 0.99);
  clone.position.set(0, 0.82, 0);
  g.add(clone);

  // Clean outer painted body wrap & stripe overlays matching exact real coach envelope
  // (Ensures LHB Red+Silver & ICF Blue+Yellow read vividly from EVERY camera angle!)
  const h = isDoubleDecker ? 3.55 : 2.92;
  const sideShell = new THREE.Mesh(new THREE.BoxGeometry(3.04, h * 0.88, 16.7), bodyMat);
  sideShell.position.set(0, 2.48 + (isDoubleDecker ? 0.28 : 0), 0);
  sideShell.castShadow = true;
  sideShell.receiveShadow = true;
  g.add(sideShell);

  const stripeBand = new THREE.Mesh(new THREE.BoxGeometry(3.08, isDoubleDecker ? 0.44 : 0.56, 16.74), stripeMat);
  stripeBand.position.set(0, 2.15 + (isDoubleDecker ? 0.65 : 0.0), 0);
  g.add(stripeBand);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(2.88, 0.3, 16.72), roofMat);
  roofCap.position.set(0, isDoubleDecker ? 4.42 : 4.02, 0);
  g.add(roofCap);

  // Crisp window glass rows
  for (let wz = -6.8; wz <= 6.8; wz += 1.7) {
    if (isDoubleDecker) {
      const wUp = new THREE.Mesh(new THREE.BoxGeometry(3.11, 0.58, 1.1), winMat); wUp.position.set(0, 3.52, wz); g.add(wUp);
      const wLo = new THREE.Mesh(new THREE.BoxGeometry(3.11, 0.54, 1.1), winMat); wLo.position.set(0, 1.88, wz); g.add(wLo);
    } else {
      const wn = new THREE.Mesh(new THREE.BoxGeometry(3.11, 0.72, 1.12), winMat); wn.position.set(0, 2.86, wz); g.add(wn);
    }
  }

  // Dark vestibule coupler connecting coach-to-coach & loco-to-coach
  const coupler = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.25, 1.3), steelMat);
  coupler.position.set(0, 2.38, -8.8);
  g.add(coupler);

  // Lightweight Broad-Gauge spinning bogie wheels (y = 0.85 - 0.45 = 0.40 rail head!)
  const wheels = [];
  [-6.0, -4.5, 4.5, 6.0].forEach(wz => {
    [-0.84, 0.84].forEach(wx => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.18, 12), steelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.85, wz);
      g.add(w);
      wheels.push(w);
    });
  });

  g.userData = { wheels, sharedCache: true };
  return g;
}
