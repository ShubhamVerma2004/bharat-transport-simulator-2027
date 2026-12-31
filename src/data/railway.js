/* =========================================================================
 * DELHI NCR DRIVE 2027 — Indian Railway System, Level Crossings,
 * Hindi+English Road Signs, Village/Markets & Pedestrian Paths
 * ========================================================================= */

export const RAILWAY = {
  TRACK_Z: 254,
  X_MIN: -380,
  X_MAX: 380,
  CROSSING_X: 0,
  CROSSING_HALF_W: 13.5,
  CROSSING_STOP_Z: 11.5, // meters north/south of TRACK_Z where gates & traffic stop
  GATE_TRIGGER_DIST: 95, // activate lights, bell & close gate when train is within 95m
  TRAIN_SPEED: 22
};

export const RAILWAY_STATIONS = [
  {
    id: 'st_ncr', nameEn: 'NCR JUNCTION', nameHi: 'एनसीआर जंक्शन', code: 'NCRJ',
    x: 96, z: RAILWAY.TRACK_Z, length: 76, width: 8.5, isLarge: true
  },
  {
    id: 'st_village', nameEn: 'SARAI GAON HALT', nameHi: 'सराय गाँव हॉल्ट', code: 'SRGH',
    x: -116, z: RAILWAY.TRACK_Z, length: 38, width: 6.2, isLarge: false
  }
];

export const HINDI_SIGNS = [
  { x: -16.5, z: 184, yaw: 0, l1: 'दिल्ली / गुरुग्राम', l2: 'DELHI • GURUGRAM NH-48', bg: '#0a5235' },
  { x: 16.5,  z: 230, yaw: Math.PI, l1: 'रेलवे फाटक आगे', l2: 'RAILWAY CROSSING • 25m', bg: '#b91c1c' },
  { x: -16.5, z: 98,  yaw: 0, l1: 'साइबर सिटी अंडरपास', l2: 'CYBER CITY • NOIDA LINK', bg: '#0a5235' }
];

export const LOCAL_SHOPS = [
  { x: -28, z: 196, yaw: Math.PI / 2, hi: 'चाय की टपरी', en: 'TEA & SAMOSA STALL', color: '#fef08a', accent: '#b45309' },
  { x: -28, z: 214, yaw: Math.PI / 2, hi: 'किराना & जनरल स्टोर', en: 'LOCAL MARKET SHOP', color: '#e0f2fe', accent: '#0369a1' },
  { x: 28,  z: 202, yaw: -Math.PI / 2, hi: 'दिल्ली ढाबा', en: 'SHARMA DHABA • 24x7', color: '#fed7aa', accent: '#c2410c' }
];

export const VILLAGE_HOUSES = [
  { x: -96,  z: 294, w: 9,  d: 7, h: 4.5, col: '#e7d5b8', roof: '#9a3412' },
  { x: -118, z: 298, w: 11, d: 8, h: 5.0, col: '#d6e3d0', roof: '#7c2d12' },
  { x: -142, z: 290, w: 8,  d: 7, h: 4.2, col: '#f3e8d2', roof: '#854d0e' },
  { x: -108, z: 318, w: 10, d: 7, h: 4.8, col: '#e2d1c3', roof: '#991b1b' },
  { x: -136, z: 322, w: 9,  d: 6, h: 4.4, col: '#fef3c7', roof: '#7c2d12' }
];

export const SPEED_BREAKERS = [
  { x: 0, z: 234, w: 24 },
  { x: 0, z: 274, w: 24 },
  { x: 0, z: 120, w: 18 }
];

export const PEDESTRIAN_PATHS = [
  // Walking footpaths along both sides of South Expressway (left & right!)
  { x: -15.2, z0: 116, z1: 244, spd: 1.5, dir: 1,  outfit: 0xe11d48, scale: 1.0 },
  { x: -15.6, z0: 116, z1: 244, spd: 1.2, dir: -1, outfit: 0x2563eb, scale: 0.96 },
  { x: 15.2,  z0: 116, z1: 244, spd: 1.4, dir: -1, outfit: 0x16a34a, scale: 1.0 },
  { x: 15.8,  z0: 116, z1: 244, spd: 1.1, dir: 1,  outfit: 0xf59e0b, scale: 0.80 }, // child
  { x: -15.2, z0: 266, z1: 312, spd: 1.3, dir: 1,  outfit: 0x7c3aed, scale: 1.0 },
  { x: 15.2,  z0: 266, z1: 312, spd: 1.0, dir: -1, outfit: 0xea580c, scale: 0.92 }, // elderly
  // Zebra-crossing pedestrians crossing East–West safely near z = 186
  { z: 186, x0: -14.5, x1: 14.5, axis: 'x', spd: 1.35, dir: 1, outfit: 0x0ea5e9, scale: 1.0 },
  { z: 188, x0: -14.5, x1: 14.5, axis: 'x', spd: 1.25, dir: -1, outfit: 0xdb2777, scale: 0.95 }
];

export const WEATHER_MODES = [
  { id: 'day',     label: 'Daylight' },
  { id: 'sunrise', label: 'Sunrise' },
  { id: 'sunset',  label: 'Sunset' },
  { id: 'night',   label: 'Night' },
  { id: 'rain',    label: 'Rainy' }
];
