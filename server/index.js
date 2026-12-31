/* =========================================================================
 * DELHI NCR DRIVE 2027 — Lightweight Node.js REST Backend (Zero extra deps)
 * Endpoints:
 *   GET  /api/health
 *   GET  /api/progress
 *   POST /api/progress      { selectedCar, paintHex, seatTheme, seatLayout, bestScore, totalDist, completedMissions }
 *   GET  /api/leaderboard
 * ========================================================================= */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'player-data.json');
const PORT = process.env.PORT || 3001;

const DEFAULT_DATA = {
  progress: {
    selectedCar: 'aurelia',
    paintHex: '#f4f6f9',
    seatTheme: 'tan',
    seatLayout: '5',
    money: 1800,
    ownedVehicles: ['aurelia', 'bus_siddhi'],
    upgrades: { engine: 0, brakes: 0, tank: 0, comfort: 0 },
    totalPassengers: 0,
    totalDropped: 0,
    completedStops: 0,
    refuelCount: 0,
    satisfaction: 96,
    bestScore: 0,
    totalDistKm: 0,
    completedMissions: 0,
    updatedAt: new Date().toISOString()
  },
  leaderboard: [
    { name: 'Aarav (Gurugram)', car: 'Aurelia Pearl', score: 6850 },
    { name: 'Riya (Noida)', car: 'Imperial Sapphire', score: 6120 },
    { name: 'Kabir (South Delhi)', car: 'Connaught GT', score: 5490 }
  ]
};

function readStore() {
  try {
    if (fs.existsSync(DATA_FILE)) return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (_) {}
  return structuredClone(DEFAULT_DATA);
}

function writeStore(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 204, {});
  const url = req.url?.split('?')[0];

  if (req.method === 'GET' && url === '/api/health') {
    return sendJson(res, 200, { ok: true, service: 'delhi-ncr-drive-api', time: new Date().toISOString() });
  }
  if (req.method === 'GET' && url === '/api/progress') {
    return sendJson(res, 200, readStore().progress);
  }
  if (req.method === 'GET' && url === '/api/leaderboard') {
    return sendJson(res, 200, readStore().leaderboard);
  }
  if (req.method === 'POST' && url === '/api/progress') {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 64000) req.destroy(); });
    req.on('end', () => {
      try {
        const patch = JSON.parse(body || '{}');
        const store = readStore();
        store.progress = {
          ...store.progress,
          ...patch,
          bestScore: Math.max(store.progress.bestScore || 0, Number(patch.bestScore || 0)),
          updatedAt: new Date().toISOString()
        };
        if (patch.playerName && Number(patch.runScore) > 0) {
          store.leaderboard.push({
            name: String(patch.playerName).slice(0, 24),
            car: String(patch.carName || 'Aurelia Pearl'),
            score: Math.round(Number(patch.runScore))
          });
          store.leaderboard.sort((a, b) => b.score - a.score);
          store.leaderboard = store.leaderboard.slice(0, 10);
        }
        writeStore(store);
        return sendJson(res, 200, { saved: true, progress: store.progress });
      } catch (err) {
        return sendJson(res, 400, { error: 'Invalid JSON payload' });
      }
    });
    return;
  }
  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`[Delhi NCR Drive API] Running on http://localhost:${PORT}`);
});
