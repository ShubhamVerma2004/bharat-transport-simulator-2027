/* =========================================================================
 * DELHI NCR DRIVE 2027 — Fleet (8 Luxury Cars + 4 Indian Coach Buses),
 * Route GPS Waypoints, World Math, Solid Colliders & EN/HI i18n
 * ========================================================================= */
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
export const wrapAngle = a => {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};
export const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

export const WORLD = {
  UNDERPASS_HALF_W: 9.2,
  UNDERPASS_DEPTH: -5.65,
  UP_S_TOP: 108,
  UP_S_BOT: 48,
  UP_N_BOT: -118,
  UP_N_TOP: -178,
  FLY_HALF_W: 7.4,
  FLY_HEIGHT: 6.9,
  FLY_S_BOT: 190,
  FLY_S_TOP: 100,
  FLY_N_TOP: -170,
  FLY_N_BOT: -260,
  WEST_X: -220,
  EAST_X: 220,
  SOUTH_Z: 220,
  MID_Z: -40,
  NORTH_Z: -290,
  RB_GRAND: { x: 0, z: -290, rIn: 16, rOut: 34 },
  RB_CYBER: { x: -220, z: -40, rIn: 14, rOut: 31 },
  METRO_X: -48,
  METRO_Y: 10.6
};

export function underpassY(z) {
  if (z >= WORLD.UP_S_TOP || z <= WORLD.UP_N_TOP) return 0;
  if (z > WORLD.UP_S_BOT) return lerp(0, WORLD.UNDERPASS_DEPTH, smoothstep(WORLD.UP_S_TOP, WORLD.UP_S_BOT, z));
  if (z < WORLD.UP_N_BOT) return lerp(WORLD.UNDERPASS_DEPTH, 0, smoothstep(WORLD.UP_N_BOT, WORLD.UP_N_TOP, z));
  return WORLD.UNDERPASS_DEPTH;
}

export function flyoverX(z) {
  if (z >= WORLD.FLY_S_TOP) return lerp(22, 39, smoothstep(WORLD.FLY_S_TOP, WORLD.FLY_S_BOT, z));
  if (z <= WORLD.FLY_N_TOP) return lerp(22, 39, smoothstep(WORLD.FLY_N_TOP, WORLD.FLY_N_BOT, z));
  return 22 + 5.2 * Math.sin(((z - WORLD.FLY_N_TOP) / (WORLD.FLY_S_TOP - WORLD.FLY_N_TOP)) * Math.PI);
}

export function flyoverY(z) {
  if (z >= WORLD.FLY_S_BOT || z <= WORLD.FLY_N_BOT) return 0;
  if (z > WORLD.FLY_S_TOP) return lerp(WORLD.FLY_HEIGHT, 0, smoothstep(WORLD.FLY_S_TOP, WORLD.FLY_S_BOT, z));
  if (z < WORLD.FLY_N_TOP) return lerp(WORLD.FLY_HEIGHT, 0, smoothstep(WORLD.FLY_N_TOP, WORLD.FLY_N_BOT, z));
  return WORLD.FLY_HEIGHT;
}

export function sampleRoadDeck(x, z, curY) {
  if (z <= WORLD.FLY_S_BOT + 1.5 && z >= WORLD.FLY_N_BOT - 1.5) {
    const fx = flyoverX(z);
    if (Math.abs(x - fx) <= WORLD.FLY_HALF_W + 0.5) {
      const fy = flyoverY(z);
      if (fy < 1.35 || curY >= fy - 2.6) return { y: fy, level: fy > 1.2 ? 'flyover' : 'flyramp', fx };
    }
  }
  if (z <= WORLD.UP_S_TOP + 1.5 && z >= WORLD.UP_N_TOP - 1.5 && Math.abs(x) <= WORLD.UNDERPASS_HALF_W + 0.5) {
    const uy = underpassY(z);
    if (!(z <= WORLD.UP_S_BOT && z >= WORLD.UP_N_BOT)) return { y: uy, level: 'underpass_ramp' };
    return curY < -2.0 ? { y: uy, level: 'tunnel' } : { y: 0, level: 'ground_roof' };
  }
  return { y: 0, level: 'ground' };
}

export function getZoneInfo(x, z, level) {
  if (level === 'tunnel') return { name: 'Cyber City Underpass', limit: 60 };
  if (level === 'underpass_ramp') return { name: 'Underpass Approach', limit: 60 };
  if (level === 'flyover') return { name: 'NCR Elevated Skyway', limit: 80 };
  if (level === 'flyramp') return { name: 'Skyway Ramp', limit: 60 };
  if (dist2(x, z, WORLD.RB_GRAND.x, WORLD.RB_GRAND.z) < 48) return { name: 'Rajiv Chowk Roundabout', limit: 40 };
  if (dist2(x, z, WORLD.RB_CYBER.x, WORLD.RB_CYBER.z) < 44) return { name: 'Cyber Hub Roundabout', limit: 40 };
  if (Math.abs(z - WORLD.MID_Z) < 20 && Math.abs(x) < 42) return { name: 'Cyber City Chauraha', limit: 50 };
  if (Math.abs(x) < 30) return { name: 'Delhi-Gurugram Expressway', limit: 80 };
  if (Math.abs(z - WORLD.MID_Z) < 18) return { name: 'Golf Course Avenue', limit: 60 };
  if (Math.abs(z - WORLD.SOUTH_Z) < 18) return { name: 'Noida Link Boulevard', limit: 70 };
  if (Math.abs(z - WORLD.NORTH_Z) < 20) return { name: 'North Ring Expressway', limit: 80 };
  return { name: 'Delhi NCR District', limit: 60 };
}

// Building coordinates shared between renderer AND solid collision engine
export const BUILDINGS = [
  [-86,-210,32,28,92,0],[-140,-180,34,34,118,3],[-102,-110,30,30,74,2],[88,-210,34,30,108,0],
  [148,-195,36,32,126,1],[108,-120,28,28,86,3],[158,-110,30,26,98,2],[96,40,30,28,76,0],
  [150,36,34,30,94,1],[-92,34,30,26,70,1],[-146,36,32,28,88,0],[-94,124,28,26,56,4],[102,126,28,24,68,2]
];

export const PAINT_SWATCHES = [
  { id: 'pearl',  hex: 0xf4f6f9, css: '#f4f6f9', name: 'Pearl White' },
  { id: 'blue',   hex: 0x0b7ec2, css: '#0b7ec2', name: 'Siddhi Blue' },
  { id: 'saffron',hex: 0xf97316, css: '#f97316', name: 'DTC Orange' },
  { id: 'green',  hex: 0x15803d, css: '#15803d', name: 'Emerald Green' },
  { id: 'black',  hex: 0x141820, css: '#141820', name: 'Obsidian Black' },
  { id: 'gold',   hex: 0xc29855, css: '#c29855', name: 'Champagne Gold' },
  { id: 'red',    hex: 0xb91c1c, css: '#b91c1c', name: 'Express Red' },
  { id: 'silver', hex: 0xc2cbd4, css: '#c2cbd4', name: 'Platinum Silver' }
];

// 20 SELECTABLE VEHICLES: 15 Real GLB Cars/SUVs/Taxis + 5 Renamed Real GLB Coach Buses!
export const VEHICLE_EDITIONS = [
  // Luxury & City Cars (all real GLBs from cars/)
  { id: 'aurelia',       kind: 'car', bodyStyle: 'sedan', name: 'Aurelia Pearl',        tag: 'SEDAN',   glbUrl: '/models/glb/cars/06_luxury_sedan.glb', route: 'Cyber City → Rajiv Chowk', paint: 0xf4f6f9, livery: 0x38bdf8, caliper: 0xdc2626, rim: 0x1a1e26, accent: 0x38bdf8, seat: 'tan',      layout: '5', pax: 5,  engine: '3.0L V6',   bhp: 385, topKmh: 210, halfW: 0.98, halfL: 2.38, eyeY: 1.22, isNew: true,  desc: 'Real 3D Pearl Luxury Sedan • RHD' },
  { id: 'imperial',      kind: 'car', bodyStyle: 'lwb',   name: 'Imperial Sapphire',    tag: 'LWB',     glbUrl: '/models/glb/cars/05_sedan.glb',        route: 'Golf Course → Horizon',    paint: 0x16427d, livery: 0xe2e8f0, caliper: 0x2563eb, rim: 0xcbd5e1, accent: 0xe2e8f0, seat: 'ivory',    layout: '4', pax: 4,  engine: '4.0L V8',   bhp: 495, topKmh: 225, halfW: 0.98, halfL: 2.50, eyeY: 1.24, isNew: true,  desc: 'Real 3D Executive Sedan' },
  { id: 'sovereign',     kind: 'car', bodyStyle: 'suv',   name: 'Noida Sovereign',      tag: 'C-SUV',   glbUrl: '/models/glb/cars/12_compact_suv.glb',  route: 'Skyway → Noida Link',      paint: 0x0f5148, livery: 0xfbbf24, caliper: 0xf59e0b, rim: 0x272d38, accent: 0xfbbf24, seat: 'tan',      layout: '5', pax: 5,  engine: '2.0L HYB',  bhp: 240, topKmh: 195, halfW: 1.00, halfL: 2.25, eyeY: 1.40, isNew: false, desc: 'Real 3D Emerald Compact SUV' },
  { id: 'stealth',       kind: 'car', bodyStyle: 'gt',    name: 'Cyber Stealth',        tag: 'GT',      glbUrl: '/models/glb/cars/10_sports_coupe.glb', route: 'Underpass → Metro Hub',    paint: 0x141820, livery: 0xf59e0b, caliper: 0xf97316, rim: 0x0c0f14, accent: 0xf59e0b, seat: 'burgundy', layout: '4', pax: 4,  engine: '4.4L TT',   bhp: 610, topKmh: 250, halfW: 1.04, halfL: 2.30, eyeY: 1.12, isNew: true,  desc: 'Real 3D Gloss Black GT Coupe' },
  { id: 'rajputana',     kind: 'car', bodyStyle: 'lwb',   name: 'Rajputana Gold',       tag: 'EXEC',    glbUrl: '/models/glb/cars/06_luxury_sedan.glb', route: 'Rajiv Chowk → Mall',       paint: 0xc29855, livery: 0xfde68a, caliper: 0xb45309, rim: 0x9c7b40, accent: 0xfde68a, seat: 'black',    layout: '5', pax: 5,  engine: '4.0L V8',   bhp: 510, topKmh: 225, halfW: 0.98, halfL: 2.38, eyeY: 1.24, isNew: false, desc: 'Real 3D Champagne Gold Flagship' },
  { id: 'connaught',     kind: 'car', bodyStyle: 'gt',    name: 'Connaught GT',         tag: 'SPORT',   glbUrl: '/models/glb/cars/10_sports_coupe.glb', route: 'South Blvd → Flyover',     paint: 0x9b1822, livery: 0xf87171, caliper: 0xeab308, rim: 0x1d222b, accent: 0xf87171, seat: 'ivory',    layout: '4', pax: 4,  engine: '4.5L V8',   bhp: 640, topKmh: 260, halfW: 1.04, halfL: 2.30, eyeY: 1.12, isNew: false, desc: 'Real 3D Metallic Red Grand Tourer' },
  { id: 'metro',         kind: 'car', bodyStyle: 'sedan', name: 'Metro Platinum',       tag: 'HATCH',   glbUrl: '/models/glb/cars/03_hatchback.glb',    route: 'Horizon → Cyber Hub',      paint: 0xc2cbd4, livery: 0x38bdf8, caliper: 0x0ea5e9, rim: 0x1e293b, accent: 0x38bdf8, seat: 'black',    layout: '5', pax: 5,  engine: 'DUAL EV',   bhp: 290, topKmh: 190, halfW: 0.94, halfL: 2.10, eyeY: 1.24, isNew: false, desc: 'Real 3D Liquid Silver Hatchback' },
  { id: 'horizon',       kind: 'car', bodyStyle: 'suv',   name: 'Horizon Tourer',       tag: 'SUV 7',   glbUrl: '/models/glb/cars/14_big_suv_7seat.glb',route: 'Ring Road → Grand Plaza',  paint: 0x334155, livery: 0x34d399, caliper: 0x10b981, rim: 0x1c222b, accent: 0x34d399, seat: 'tan',      layout: '7', pax: 7,  engine: '3.0L AWD',  bhp: 440, topKmh: 195, halfW: 1.06, halfL: 2.48, eyeY: 1.54, isNew: true,  desc: 'Real 3D Premium 7-Seat SUV' },
  { id: 'orig_suv',      kind: 'car', bodyStyle: 'suv',   name: 'Bharat Cruiser SUV',   tag: 'SUV',     glbUrl: '/models/glb/cars/original_suv.glb',    route: 'Gurugram → Aravalli',      paint: 0x1e293b, livery: 0x38bdf8, caliper: 0xdc2626, rim: 0xcbd5e1, accent: 0x38bdf8, seat: 'tan',      layout: '7', pax: 7,  engine: '3.2L 4X4',  bhp: 360, topKmh: 190, halfW: 1.06, halfL: 2.45, eyeY: 1.56, isNew: true,  desc: 'Real 3D Uploaded Flagship SUV' },
  { id: 'mid_suv',       kind: 'car', bodyStyle: 'suv',   name: 'Aravalli Mid-SUV',     tag: 'SUV',     glbUrl: '/models/glb/cars/13_suv.glb',          route: 'Cyber Hub → Ring Road',    paint: 0x1e40af, livery: 0xf8fafc, caliper: 0x2563eb, rim: 0x94a3b8, accent: 0x60a5fa, seat: 'ivory',    layout: '5', pax: 5,  engine: '2.2L DSL',  bhp: 215, topKmh: 185, halfW: 1.02, halfL: 2.32, eyeY: 1.48, isNew: true,  desc: 'Real 3D Mid-Size Family SUV' },
  { id: 'mini_city',     kind: 'car', bodyStyle: 'sedan', name: 'Delhi Mini Hatch',     tag: 'MINI',    glbUrl: '/models/glb/cars/01_mini_hatch.glb',   route: 'Connaught → Metro Hub',    paint: 0xea580c, livery: 0xffffff, caliper: 0xf59e0b, rim: 0x1e293b, accent: 0xfbbf24, seat: 'black',    layout: '4', pax: 4,  engine: '1.2L PET',  bhp: 115, topKmh: 165, halfW: 0.90, halfL: 1.88, eyeY: 1.24, isNew: true,  desc: 'Real 3D Compact City Hatchback' },
  { id: 'city_taxi',     kind: 'car', bodyStyle: 'sedan', name: 'NCR City Taxi',        tag: 'TAXI',    glbUrl: '/models/glb/cars/07_taxi.glb',         route: 'Airport → Cyber City',     paint: 0xfacc15, livery: 0x111827, caliper: 0x111827, rim: 0x64748b, accent: 0xfde047, seat: 'black',    layout: '5', pax: 5,  engine: '1.5L CNG',  bhp: 120, topKmh: 170, halfW: 0.96, halfL: 2.24, eyeY: 1.24, isNew: true,  desc: 'Real 3D Delhi-NCR Commercial Taxi' },
  { id: 'police_patrol', kind: 'car', bodyStyle: 'sedan', name: 'Delhi Police PCR',     tag: 'PCR',     glbUrl: '/models/glb/cars/08_police_sedan.glb', route: 'Patrol → Expressway',      paint: 0xf8fafc, livery: 0x1d4ed8, caliper: 0xdc2626, rim: 0x1e293b, accent: 0x3b82f6, seat: 'black',    layout: '5', pax: 5,  engine: '2.5L TRB',  bhp: 280, topKmh: 215, halfW: 0.98, halfL: 2.34, eyeY: 1.26, isNew: true,  desc: 'Real 3D Highway Patrol Interceptor' },
  { id: 'city_van',      kind: 'car', bodyStyle: 'suv',   name: 'NCR Smart Van',        tag: 'VAN',     glbUrl: '/models/glb/cars/19_van.glb',          route: 'Market → Noida Link',      paint: 0xe2e8f0, livery: 0x0284c7, caliper: 0x334155, rim: 0x94a3b8, accent: 0x38bdf8, seat: 'black',    layout: '7', pax: 8,  engine: '1.8L CNG',  bhp: 145, topKmh: 155, halfW: 1.00, halfL: 2.30, eyeY: 1.56, isNew: true,  desc: 'Real 3D Utility Passenger Van' },
  { id: 'city_amb',      kind: 'car', bodyStyle: 'suv',   name: 'AIIMS Ambulance',      tag: 'EMS',     glbUrl: '/models/glb/cars/20_ambulance.glb',    route: 'Hospital → Expressway',    paint: 0xf8fafc, livery: 0xdc2626, caliper: 0xdc2626, rim: 0xcbd5e1, accent: 0xef4444, seat: 'black',    layout: '5', pax: 4,  engine: '2.8L DSL',  bhp: 195, topKmh: 175, halfW: 1.02, halfL: 2.40, eyeY: 1.62, isNew: true,  desc: 'Real 3D Emergency Medical Unit' },
  // 5 Renamed Real 3D Intercity Coach Buses (all powered by intercity_bus.glb!)
  { id: 'bus_custom',    kind: 'bus', bodyStyle: 'bus',   glbUrl: '/models/glb/intercity_bus.glb', name: 'Bharat Express AC',      tag: 'AC 44',  route: 'Cyber City → Rajiv Chowk', paint: 0x0c88cc, livery: 0xfacc15, caliper: 0xf97316, rim: 0xcbd5e1, accent: 0xfacc15, seat: 'tan',      layout: '5', pax: 44, engine: '6.7L DSL',  bhp: 340, topKmh: 120, halfW: 1.32, halfL: 5.5, eyeY: 2.32, isNew: true,  desc: 'Real 3D Blue-Gold Highway AC Bus • 44 Seats' },
  { id: 'bus_siddhi',    kind: 'bus', bodyStyle: 'bus',   glbUrl: '/models/glb/intercity_bus.glb', name: 'Shatabdi Volvo 9600',    tag: 'VOLVO',  route: 'Cyber City → Rajiv Chowk', paint: 0xf1f5f9, livery: 0x0284c7, caliper: 0x0284c7, rim: 0xcbd5e1, accent: 0x38bdf8, seat: 'tan',      layout: '5', pax: 46, engine: '7.7L TRB',  bhp: 380, topKmh: 128, halfW: 1.32, halfL: 5.5, eyeY: 2.32, isNew: true,  desc: 'Real 3D Pearl Luxury Volvo • 46 Seats' },
  { id: 'bus_dtc',       kind: 'bus', bodyStyle: 'bus',   glbUrl: '/models/glb/intercity_bus.glb', name: 'Delhi City Low-Floor',   tag: 'CITY 38',route: 'South Blvd → Metro Hub',   paint: 0xea580c, livery: 0xf8fafc, caliper: 0x111827, rim: 0x94a3b8, accent: 0xfde047, seat: 'black',    layout: '5', pax: 38, engine: 'CNG AC',    bhp: 260, topKmh: 105, halfW: 1.32, halfL: 5.5, eyeY: 2.32, isNew: true,  desc: 'Real 3D Saffron City AC Bus • 38 Seats' },
  { id: 'bus_volvo',     kind: 'bus', bodyStyle: 'bus',   glbUrl: '/models/glb/intercity_bus.glb', name: 'Maharaja Sleeper Coach', tag: 'LUX 40', route: 'Noida Expwy → Horizon',    paint: 0xb91c1c, livery: 0xfbbf24, caliper: 0xf59e0b, rim: 0xe2e8f0, accent: 0xfbbf24, seat: 'burgundy', layout: '4', pax: 40, engine: '9.4L TRB',  bhp: 360, topKmh: 125, halfW: 1.32, halfL: 5.5, eyeY: 2.32, isNew: true,  desc: 'Real 3D Royal Red Sleeper Coach • 40 Seats' },
  { id: 'bus_green',     kind: 'bus', bodyStyle: 'bus',   glbUrl: '/models/glb/intercity_bus.glb', name: 'Noida EV Smart Bus',     tag: 'EV 42',  route: 'Ring Road → Cyber Hub',    paint: 0x15803d, livery: 0xe2e8f0, caliper: 0x34d399, rim: 0xd1d5db, accent: 0x6ee7b7, seat: 'ivory',    layout: '5', pax: 42, engine: 'EV COACH',  bhp: 340, topKmh: 112, halfW: 1.32, halfL: 5.5, eyeY: 2.32, isNew: true,  desc: 'Real 3D Green Electric Transit Bus • 42 Seats' }
];

export const SEAT_THEMES = {
  tan:      { id: 'tan',      name: 'Cognac Tan',     base: '#b47441', stitch: 'rgba(72,38,16,0.45)',   swatch: '#b47441' },
  ivory:    { id: 'ivory',    name: 'Ivory Pearl',    base: '#e5ddd0', stitch: 'rgba(130,118,100,0.42)', swatch: '#e5ddd0' },
  black:    { id: 'black',    name: 'Obsidian Black', base: '#232830', stitch: 'rgba(148,163,184,0.34)', swatch: '#232830' },
  burgundy: { id: 'burgundy', name: 'Executive Wine', base: '#7f2433', stitch: 'rgba(38,10,16,0.52)',   swatch: '#7f2433' }
};

export const SEAT_LAYOUTS = {
  '4': { id: '4', label: 'Executive 2+2', desc: 'Captain lounge', seats: 4, bonus: 1.15 },
  '5': { id: '5', label: 'Luxury 2+3',    desc: 'Classic bench',  seats: 5, bonus: 1.0 },
  '7': { id: '7', label: 'Grand 2+3+2',   desc: '3-row family',   seats: 7, bonus: 1.25 }
};

export const SEAT_POSITIONS = {
  driver:   { id: 'driver',   label: 'Driver (RHD)',     x: 0.40,  y: 1.21, z: -0.02, lookOffX: -0.08, lookOffY: -0.75 },
  codriver: { id: 'codriver', label: 'Co-Driver',        x: -0.40, y: 1.20, z: -0.02, lookOffX: 0.06,  lookOffY: -0.72 },
  rearL:    { id: 'rearL',    label: 'Rear Left VIP',    x: -0.42, y: 1.22, z: 0.68,  lookOffX: 0.10,  lookOffY: -0.48 },
  rearR:    { id: 'rearR',    label: 'Rear Right VIP',   x: 0.42,  y: 1.22, z: 0.68,  lookOffX: -0.10, lookOffY: -0.48 },
  rearC:    { id: 'rearC',    label: 'Rear Center View', x: 0.0,   y: 1.24, z: 0.64,  lookOffX: 0.0,   lookOffY: -0.52 }
};

// Detailed Routes with full GPS polyline waypoints for amber mini-map path & 3D checkpoints!
export const MISSIONS = [
  {
    id: 1, title: 'Cyber City Underpass', shortFrom: 'Cyber City', shortTo: 'Rajiv Chowk',
    sub: 'Underpass Express • 60 km/h', instruction: 'STRAIGHT INTO UNDERPASS', arrow: '↑',
    nextStop: 'Cyber City Tunnel Portal',
    spawn: { x: -4.2, y: 0, z: 168, yaw: 0 },
    target: { x: -4.2, y: 0, z: -202, r: 18 },
    gpsPath: [[-4.2, 168], [-4.2, 108], [-4.2, 48], [-4.2, -40], [-4.2, -118], [-4.2, -202]]
  },
  {
    id: 2, title: 'Rajiv Chowk Roundabout', shortFrom: 'Rajiv Chowk', shortTo: 'Metro Hub',
    sub: 'Roundabout Exit West • 60 km/h', instruction: 'EXIT WEST AT ROUNDABOUT', arrow: '↖',
    nextStop: 'West Ring Corner',
    spawn: { x: -4.2, y: 0, z: -205, yaw: 0 },
    target: { x: WORLD.WEST_X, y: 0, z: -215, r: 20 },
    gpsPath: [[-4.2, -205], [-4.2, -262], [-22, -290], [-140, -290], [-220, -290], [-220, -215]]
  },
  {
    id: 3, title: 'Cyber Hub Avenue', shortFrom: 'Metro Hub', shortTo: 'Horizon Plaza',
    sub: 'Golf Course Ave • Signalized', instruction: 'EAST ON GOLF COURSE AVE', arrow: '→',
    nextStop: 'Central Chauraha',
    spawn: { x: WORLD.WEST_X, y: 0, z: -150, yaw: Math.PI },
    target: { x: 185, y: 0, z: WORLD.MID_Z - 4.4, r: 20 },
    gpsPath: [[-220, -150], [-220, -68], [-195, -44], [0, -44], [185, -44]]
  },
  {
    id: 4, title: 'Noida Link Boulevard', shortFrom: 'Horizon Plaza', shortTo: 'Skyway Ramp',
    sub: 'South Boulevard • 70 km/h', instruction: 'SOUTH THEN WEST TO FLYOVER', arrow: '↙',
    nextStop: 'NCR Energy Fuel Stop',
    spawn: { x: WORLD.EAST_X, y: 0, z: -15, yaw: Math.PI },
    target: { x: 39, y: 0, z: 200, r: 20 },
    gpsPath: [[220, -15], [220, 220], [120, 220], [39, 220], [39, 200]]
  },
  {
    id: 5, title: 'NCR Skyway Finale', shortFrom: 'South Flyover', shortTo: 'Grand Plaza',
    sub: 'Elevated Skyway • 80 km/h', instruction: 'RIDE THE ELEVATED FLYOVER', arrow: '↑',
    nextStop: 'Grand Plaza Finish Arch',
    spawn: { x: 39, y: 0, z: 200, yaw: 0 },
    target: { x: 0, y: 0, z: -252, r: 22 },
    gpsPath: [[39, 200], [30, 145], [22, 100], [27, -35], [22, -170], [39, -260], [0, -252]]
  }
];

export const I18N = {
  en: {
    navShowroom: 'Showroom', navRoutes: 'Routes', navSeats: 'Seats', navControls: 'Controls', langBtn: 'हिंदी',
    playNow: 'Play now', seatOptionBtn: 'Select Seats & Cabin', watchPreview: 'Watch cinematic preview',
    stripTitle: '20 Cars & Buses', stripSub: 'Pick any real 3D GLB car, SUV, taxi, PCR or Indian bus', allBtn: 'All 20 →',
    footerStat1: 'vehicles', footerStat2: 'GPS routes', footerStat3: 'seat layouts',
    seatModalTitle: 'Cabin & Seat Options', routeModalTitle: 'Delhi NCR Routes', ctrlModalTitle: 'Drive Settings'
  },
  hi: {
    navShowroom: 'शोरूम', navRoutes: 'रूट्स', navSeats: 'सीट्स', navControls: 'कंट्रोल्स', langBtn: 'EN',
    playNow: 'अभी खेलें', seatOptionBtn: 'सीट और केबिन चुनें', watchPreview: 'प्रीव्यू देखें',
    stripTitle: '20 कार और बस', stripSub: 'कोई भी असली 3D GLB कार, SUV या भारतीय बस चुनें', allBtn: 'सभी 20 →',
    footerStat1: 'गाड़ियाँ', footerStat2: 'जीपीएस रूट्स', footerStat3: 'सीट लेआउट',
    seatModalTitle: 'केबिन और सीट विकल्प', routeModalTitle: 'दिल्ली NCR रूट्स', ctrlModalTitle: 'ड्राइव सेटिंग्स'
  }
};
