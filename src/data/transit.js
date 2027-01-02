/* =========================================================================
 * DELHI NCR DRIVE 2027 — Public Transportation Data
 * Bus Stops, Terminals, Taxi Stands, Petrol Pumps, Passengers & Career
 * ========================================================================= */

// Indian left-hand traffic: curb side is to the LEFT of travel direction
export const BUS_STOPS = [
  {
    id: 'stop_cyber', name: 'Cyber City Gate', shortName: 'Cyber City', routeNo: 'NCR-101',
    x: -12.6, z: 132, laneX: -4.2, yaw: Math.PI / 2, radius: 13, dir: -1,
    fareBase: 35, waitCount: 5,
    boardPos: { x: -9.8, z: 132 }
  },
  {
    id: 'stop_central', name: 'Central Chauraha Plaza', shortName: 'Chauraha', routeNo: 'NCR-101',
    x: -29.0, z: -8, laneX: -21, yaw: Math.PI / 2, radius: 13, dir: -1,
    fareBase: 45, waitCount: 4,
    boardPos: { x: -26.2, z: -8 }
  },
  {
    id: 'stop_rajiv', name: 'Rajiv Chowk ISBT', shortName: 'Rajiv Chowk', routeNo: 'ISBT-1',
    x: -12.6, z: -214, laneX: -4.2, yaw: Math.PI / 2, radius: 15, dir: -1,
    fareBase: 60, waitCount: 6,
    boardPos: { x: -9.8, z: -214 }
  },
  {
    id: 'stop_metro', name: 'Metro Hub West', shortName: 'Metro Hub', routeNo: 'NCR-204',
    x: -230, z: -158, laneX: -220, yaw: Math.PI / 2, radius: 14, dir: 1,
    fareBase: 55, waitCount: 5,
    boardPos: { x: -225.8, z: -158 }
  },
  {
    id: 'stop_golf', name: 'Golf Course Avenue', shortName: 'Golf Course', routeNo: 'NCR-302',
    x: 92, z: -51.5, laneX: 92, yaw: 0, radius: 14, dir: 1,
    fareBase: 50, waitCount: 4,
    boardPos: { x: 92, z: -48.5 }
  },
  {
    id: 'stop_noida', name: 'Noida Link Terminal', shortName: 'Noida Link', routeNo: 'DTC-415',
    x: 98, z: 208.5, laneX: 98, yaw: Math.PI, radius: 14, dir: -1,
    fareBase: 65, waitCount: 5,
    boardPos: { x: 98, z: 211.5 }
  }
];

export const BUS_TERMINALS = [
  {
    id: 'term_isbt', name: 'Rajiv Chowk ISBT Terminal', shortName: 'ISBT',
    x: -60, z: -218, w: 46, d: 34, yaw: Math.PI / 2, bays: 4,
    entryZ: -202, routes: ['NCR-101 • Cyber City', 'DTC-415 • Noida Link', 'VOL-901 • Airport']
  },
  {
    id: 'term_south', name: 'South NCR Bus Depot', shortName: 'NCR Depot',
    x: -60, z: 172, w: 42, d: 30, yaw: Math.PI / 2, bays: 3,
    entryZ: 172, routes: ['NCR-101 • Rajiv Chowk', 'EV-202 • Metro Hub', 'DTC-108 • Golf Ave']
  }
];

export const TAXI_STANDS = [
  {
    id: 'taxi_cyber', name: 'Cyber Hub Taxi Stand', shortName: 'Taxi Hub',
    x: 34, z: 66, yaw: -Math.PI / 2, radius: 14, baseFare: 120
  },
  {
    id: 'taxi_horizon', name: 'Horizon Plaza Taxi Stand', shortName: 'Horizon Taxi',
    x: 186, z: -16, yaw: Math.PI, radius: 14, baseFare: 150
  }
];

export const FUEL_STATIONS = [
  {
    id: 'fuel_south', name: 'NCR Energy Station', shortName: 'Petrol Pump',
    brand: 'NCR FUELS', x: 40, z: 132, yaw: -Math.PI / 2, radius: 14,
    petrolPrice: 94.72, dieselPrice: 89.62
  },
  {
    id: 'fuel_west', name: 'Yamuna Highway Fuels', shortName: 'Yamuna Fuel',
    brand: 'YAMUNA OIL', x: -186, z: -195, yaw: Math.PI / 2, radius: 14,
    petrolPrice: 95.10, dieselPrice: 89.95
  }
];

export const TRAFFIC_POLICE_POST = {
  x: -14.2, z: -26.5, name: 'Cyber City Traffic Post'
};

export const PASSENGER_NAMES = [
  'Aarav Sharma', 'Priya Verma', 'Rohan Gupta', 'Ananya Singh',
  'Vikram Mehta', 'Neha Joshi', 'Arjun Yadav', 'Kavita Patel',
  'Siddharth Nair', 'Pooja Malhotra', 'Rahul Chauhan', 'Deepika Rao',
  'Manish Tiwari', 'Sneha Kapoor', 'Karan Bansal', 'Ritu Agarwal',
  'Amit Kumar', 'Shreya Mishra', 'Varun Khanna', 'Divya Saxena'
];

export const OUTFIT_COLORS = [
  0xe11d48, 0x2563eb, 0xf59e0b, 0x16a34a, 0x7c3aed,
  0x0ea5e9, 0xea580c, 0xf4f4f5, 0x0f766e, 0xdb2777
];

export const SKIN_COLORS = [0xd69e72, 0xc68652, 0xb57242, 0xe0b08a];

export const VEHICLE_PRICES = {
  bus_custom: 0,
  aurelia: 0,
  bus_siddhi: 0,
  imperial: 1200,
  sovereign: 1600,
  stealth: 2800,
  rajputana: 3400,
  connaught: 4200,
  metro: 3000,
  horizon: 2400,
  orig_suv: 0,
  mid_suv: 1800,
  mini_city: 0,
  city_taxi: 0,
  police_patrol: 2200,
  city_van: 900,
  city_amb: 1400,
  bus_dtc: 1500,
  bus_volvo: 3800,
  bus_green: 2600
};

export const UPGRADE_DEFS = [
  { id: 'engine',  name: 'Turbo Engine',    desc: '+8% acceleration & top speed per lvl', baseCost: 500, maxLvl: 4 },
  { id: 'brakes',  name: 'ABS Air Brakes',  desc: '+10% smoother stopping & safety',      baseCost: 400, maxLvl: 4 },
  { id: 'tank',    name: 'Fuel Tank Cap',   desc: '-10% fuel burn rate per lvl',          baseCost: 450, maxLvl: 4 },
  { id: 'comfort', name: 'AC Suspension',   desc: '-15% crash comfort drop & +10% fare',  baseCost: 600, maxLvl: 4 }
];

export const ACHIEVEMENTS = [
  { id: 'first_board',  title: 'First Passenger',    desc: 'Board your first passenger at a stop', check: p => p.totalPassengers >= 1 },
  { id: 'ten_dropped',  title: 'NCR Conductor',      desc: 'Drop 10 passengers at right stops',    check: p => p.totalDropped >= 10 },
  { id: 'five_stops',   title: 'Route Regular',      desc: 'Complete 5 bus stop pickups/drops',    check: p => p.completedStops >= 5 },
  { id: 'rich_driver',  title: 'Depot Crorepati',    desc: 'Earn ₹2,500+ in wallet balance',       check: p => p.money >= 2500 },
  { id: 'fuel_saver',   title: 'Pit Stop Pro',       desc: 'Refuel at an NCR petrol station',      check: p => p.refuelCount >= 1 }
];

export const DAILY_MISSIONS = [
  { id: 'dm_board', title: 'Board 6 Passengers',  goal: 6,  reward: 350, key: 'totalPassengers' },
  { id: 'dm_drop',  title: 'Drop 4 at Destination', goal: 4, reward: 500, key: 'totalDropped' },
  { id: 'dm_stops', title: 'Serve 3 Bus Stops',   goal: 3,  reward: 400, key: 'completedStops' },
  { id: 'dm_fuel',  title: 'Refuel 1 Time',       goal: 1,  reward: 200, key: 'refuelCount' }
];

let paxSeq = 1;
export function createPassengerForStop(stopId) {
  const others = BUS_STOPS.filter(s => s.id !== stopId);
  const dest = others[Math.floor(Math.random() * others.length)] || BUS_STOPS[0];
  const name = PASSENGER_NAMES[Math.floor(Math.random() * PASSENGER_NAMES.length)];
  const fare = 25 + Math.floor(Math.random() * 55);
  return {
    uid: `px_${paxSeq++}`,
    name,
    fromId: stopId,
    destId: dest.id,
    destName: dest.shortName,
    fare,
    ticketNo: `NCR-${1000 + (paxSeq * 37) % 8999}`,
    outfit: OUTFIT_COLORS[Math.floor(Math.random() * OUTFIT_COLORS.length)],
    skin: SKIN_COLORS[Math.floor(Math.random() * SKIN_COLORS.length)]
  };
}

export function buildInitialQueues() {
  const q = {};
  BUS_STOPS.forEach(s => {
    q[s.id] = Array.from({ length: s.waitCount }, () => createPassengerForStop(s.id));
  });
  return q;
}

export const DEFAULT_CAREER = {
  money: 1800,
  ownedVehicles: ['bus_custom', 'aurelia', 'bus_siddhi', 'orig_suv', 'mini_city', 'city_taxi'],
  upgrades: { engine: 0, brakes: 0, tank: 0, comfort: 0 },
  totalPassengers: 0,
  totalDropped: 0,
  completedStops: 0,
  refuelCount: 0,
  satisfaction: 96,
  bestScore: 0
};
