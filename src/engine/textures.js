/* =========================================================================
 * Procedural PBR Texture Factory (1024px Asphalt, Concrete, Leaves, Facades)
 * ========================================================================= */
import * as THREE from 'three';
import { clamp, SEAT_THEMES } from '../data/catalog.js';

const CACHE = {};

function makeCanvasTex(w, h, drawFn, opts = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  if (opts.repeatX || opts.repeatY) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeatX || 1, opts.repeatY || 1);
  }
  tex.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function getLeatherTexture(themeKey) {
  const th = SEAT_THEMES[themeKey] || SEAT_THEMES.tan;
  if (CACHE['leather_' + th.id]) return CACHE['leather_' + th.id];
  const hx = th.base.replace('#', '');
  const br = parseInt(hx.slice(0, 2), 16), bg = parseInt(hx.slice(2, 4), 16), bb = parseInt(hx.slice(4, 6), 16);
  const tex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = th.base; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3600; i++) {
      const d = Math.floor(Math.random() * 18) - 9;
      ctx.fillStyle = `rgb(${clamp(br + d, 0, 255)},${clamp(bg + d, 0, 255)},${clamp(bb + d, 0, 255)})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    ctx.strokeStyle = th.stitch; ctx.lineWidth = 1.6;
    for (let k = -h; k < w + h; k += 32) {
      ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(k, h); ctx.lineTo(k + h, 0); ctx.stroke();
    }
  }, { repeatX: 2, repeatY: 2 });
  CACHE['leather_' + th.id] = tex;
  return tex;
}

export function getTextureSet() {
  if (CACHE.ready) return CACHE;
  const drawAsphalt = (ctx, w, h, withLines) => {
    ctx.fillStyle = '#2d3137'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 36; i++) {
      const px = Math.random() * w, py = Math.random() * h, pr = 36 + Math.random() * 100;
      const g = ctx.createRadialGradient(px, py, 6, px, py, pr);
      g.addColorStop(0, Math.random() > 0.5 ? 'rgba(18,21,26,0.3)' : 'rgba(64,70,78,0.2)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    }
    for (let i = 0; i < 42000; i++) {
      const v = 32 + Math.floor(Math.random() * 54);
      ctx.fillStyle = `rgb(${v + (Math.random() < 0.14 ? 8 : 0)},${v + 2},${v + 4})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    if (withLines) {
      [0.18, 0.36, 0.64, 0.82].forEach(p => {
        const g = ctx.createLinearGradient(w * (p - 0.055), 0, w * (p + 0.055), 0);
        g.addColorStop(0, 'rgba(12,14,18,0)'); g.addColorStop(0.5, 'rgba(10,12,16,0.34)'); g.addColorStop(1, 'rgba(12,14,18,0)');
        ctx.fillStyle = g; ctx.fillRect(w * (p - 0.06), 0, w * 0.12, h);
      });
      ctx.fillStyle = 'rgba(240,242,245,0.88)'; ctx.fillRect(w * 0.044, 0, 14, h); ctx.fillRect(w * 0.942, 0, 14, h);
      ctx.fillStyle = 'rgba(232,178,42,0.92)'; ctx.fillRect(w * 0.5 - 16, 0, 10, h); ctx.fillRect(w * 0.5 + 6, 0, 10, h);
      ctx.fillStyle = 'rgba(238,240,244,0.82)';
      for (let y = 24; y < h; y += 256) { ctx.fillRect(w * 0.255 - 6, y, 12, 122); ctx.fillRect(w * 0.745 - 6, y, 12, 122); }
    }
  };

  CACHE.asphalt = makeCanvasTex(1024, 1024, (c, w, h) => drawAsphalt(c, w, h, false), { repeatX: 1, repeatY: 1 });
  CACHE.road4 = makeCanvasTex(1024, 1024, (c, w, h) => drawAsphalt(c, w, h, true), { repeatX: 1, repeatY: 1 });
  CACHE.asphaltBump = makeCanvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 28000; i++) { const v = 70 + Math.floor(Math.random() * 115); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  }, { repeatX: 2, repeatY: 2, srgb: false });
  CACHE.concrete = makeCanvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#b4b6b2'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16000; i++) { const v = 132 + Math.floor(Math.random() * 68); c.fillStyle = `rgb(${v + 2},${v + 1},${v - 2})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    c.strokeStyle = 'rgba(72,72,68,0.48)'; c.lineWidth = 2.5;
    for (let x = 0; x <= w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }, { repeatX: 1, repeatY: 1 });
  CACHE.hazard = makeCanvasTex(512, 128, (c, w, h) => {
    c.fillStyle = '#d4d4ce'; c.fillRect(0, 0, w, h);
    for (let x = -128; x < w + 128; x += 128) { c.fillStyle = '#d99e16'; c.fillRect(x, 0, 64, h); c.fillStyle = '#1b1d22'; c.fillRect(x + 64, 0, 64, h); }
  }, { repeatX: 1, repeatY: 1 });
  CACHE.grass = makeCanvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#3c542b'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 20000; i++) {
      if (Math.random() < 0.14) c.fillStyle = `rgb(${84 + Math.random() * 28},${78 + Math.random() * 24},52)`;
      else { const g = 72 + Math.floor(Math.random() * 54); c.fillStyle = `rgb(${Math.floor(g * 0.66)},${g},${Math.floor(g * 0.44)})`; }
      c.fillRect(Math.random() * w, Math.random() * h, 2, 4);
    }
  }, { repeatX: 20, repeatY: 20 });
  CACHE.bark = makeCanvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#4a3a2d'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 3) { const d = Math.floor(Math.random() * 32) - 16; c.fillStyle = `rgb(${74 + d},${58 + d},${45 + d})`; c.fillRect(x, 0, 3, h); }
  }, { repeatX: 2, repeatY: 3 });

  const mkLeaf = (pal, flowers) => makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#3c2e22'; ctx.lineCap = 'round';
    [[256,492,256,160,9],[256,370,115,215,6],[256,340,398,196,6],[256,265,162,102,5],[256,250,356,96,5]].forEach(([x1,y1,x2,y2,lw]) => { ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); });
    for (let i = 0; i < 110; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.pow(Math.random(), 0.72) * 195;
      const lx = 256 + Math.cos(a) * r, ly = 248 + Math.sin(a) * r * 0.92;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(a + (Math.random() - 0.5));
      ctx.fillStyle = pal[Math.floor(Math.random() * pal.length)];
      const len = 34 + Math.random() * 26, wid = 11 + Math.random() * 8;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.45, -wid, len, 0); ctx.quadraticCurveTo(len * 0.45, wid, 0, 0); ctx.fill();
      ctx.restore();
    }
    if (flowers) for (let f = 0; f < 30; f++) { ctx.fillStyle = flowers[f % flowers.length]; ctx.beginPath(); ctx.arc(110 + Math.random() * 290, 95 + Math.random() * 280, 8, 0, Math.PI * 2); ctx.fill(); }
  });
  CACHE.leafNeem = mkLeaf(['#1e3f1d','#274f23','#31602a','#3c7231','#478238']);
  CACHE.leafAshoka = mkLeaf(['#1b3b1e','#234a24','#2c5a2a','#356930']);
  CACHE.leafShrub = mkLeaf(['#20441f','#2b5626','#36672d'], ['#b91c6e','#d9468f']);
  CACHE.grassBlade = makeCanvasTex(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    for (let b = 0; b < 9; b++) {
      const bx = 18 + b * 11, bh = 60 + Math.random() * 54, lean = (Math.random() - 0.5) * 26;
      const g = 92 + Math.floor(Math.random() * 56);
      ctx.strokeStyle = b % 4 === 0 ? `rgb(${g + 20},${g + 10},58)` : `rgb(${Math.floor(g * 0.62)},${g},${Math.floor(g * 0.40)})`;
      ctx.lineWidth = 4.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, h); ctx.quadraticCurveTo(bx + lean * 0.45, h - bh * 0.55, bx + lean, h - bh); ctx.stroke();
    }
  });
  CACHE.wood = makeCanvasTex(256, 64, (c, w, h) => {
    c.fillStyle = '#472818'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { c.fillStyle = `rgba(${50 + Math.random() * 38},${24 + Math.random() * 18},12,0.5)`; c.fillRect(0, y, w, 2); }
  });
  CACHE.tyre = makeCanvasTex(256, 64, (c, w, h) => {
    c.fillStyle = '#14171c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2d323b'; c.lineWidth = 4;
    for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 4); c.lineTo(x + 8, h / 2); c.lineTo(x, h - 4); c.stroke(); }
  }, { repeatX: 3, repeatY: 1 });
  CACHE.zebra = makeCanvasTex(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(238,240,242,0.88)'; for (let x = 8; x < w; x += 36) c.fillRect(x, 6, 19, h - 12); });
  CACHE.hwySign = (l1, l2, ar) => makeCanvasTex(512, 192, (c, w, h) => {
    c.fillStyle = '#0a5235'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = '#fff'; c.font = 'bold 42px Arial'; c.fillText(l1, 36, 86);
    c.fillStyle = '#fde68a'; c.font = 'bold 29px Arial'; c.fillText(l2, 36, 138);
    if (ar) { c.fillStyle = '#fff'; c.font = 'bold 88px Arial'; c.textAlign = 'right'; c.fillText(ar, w - 32, 126); }
  });

  const mkGlass = (frame, pal, cw, ch, sh) => ({
    map: makeCanvasTex(512, 1024, (c, w, h) => {
      c.fillStyle = frame; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += ch) for (let x = 0; x < w; x += cw) {
        c.fillStyle = pal[Math.floor(Math.random() * pal.length)];
        c.fillRect(x + 3, y + sh, cw - 6, ch - sh - 3);
        if (Math.random() > 0.65) { c.fillStyle = 'rgba(255,244,218,0.22)'; c.fillRect(x + 5, y + sh + 4, cw - 10, 5); }
      }
    }),
    rough: makeCanvasTex(256, 512, (c, w, h) => {
      c.fillStyle = '#cfcfcf'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#181818';
      for (let y = 0; y < h; y += ch / 2) for (let x = 0; x < w; x += cw / 2) c.fillRect(x + 2, y + sh / 2, cw / 2 - 4, ch / 2 - sh / 2 - 2);
    }, { srgb: false })
  });
  CACHE.facadePBR = [
    mkGlass('#1a2a3a', ['#1d4261','#285478','#17324b','#366b93'], 32, 48, 10),
    mkGlass('#2f3033', ['#2c333c','#3e4752','#22272f','#545c67'], 36, 52, 12),
    mkGlass('#c8cdd3', ['#254866','#3a6484','#1c3952','#527c9c'], 38, 48, 14),
    mkGlass('#142f34', ['#184a50','#24646c','#13383d','#327b82'], 32, 46, 10),
    mkGlass('#cbbba4', ['#2d3f4d','#3f5260','#22303c','#596a74'], 48, 64, 22)
  ];
  // Photorealistic crushed-granite railway ballast gravel (color + bump)
  CACHE.ballast = makeCanvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#4e4c48'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 14000; i++) {
      const gx = Math.random() * w, gy = Math.random() * h;
      const r = 1.5 + Math.random() * 4.5;
      const v = 52 + Math.floor(Math.random() * 98);
      const warm = Math.floor(Math.random() * 14) - 4;
      c.fillStyle = `rgb(${v + warm},${v},${v - 2})`;
      c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + r, gy - r * 0.4); c.lineTo(gx + r * 0.8, gy + r); c.lineTo(gx - r * 0.5, gy + r * 0.6); c.closePath(); c.fill();
    }
    // Subtle dark oil-grease shading down rail centerline
    const og = c.createLinearGradient(0, 0, w, 0);
    og.addColorStop(0, 'rgba(0,0,0,0)'); og.addColorStop(0.5, 'rgba(18,14,10,0.38)'); og.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = og; c.fillRect(0, 0, w, h);
  }, { repeatX: 2, repeatY: 80 });
  CACHE.ballastBump = makeCanvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#777'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16000; i++) {
      const v = 40 + Math.floor(Math.random() * 195);
      c.fillStyle = `rgb(${v},${v},${v})`;
      c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 2 + Math.random() * 4);
    }
  }, { repeatX: 2, repeatY: 80, srgb: false });
  CACHE.ready = true;
  return CACHE;
}
