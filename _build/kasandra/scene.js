// The Kasandra house model, from its floor plan to the finished house, for the scroll story on its page.
// Runs in a browser (index.html), driven frame by frame by render.mjs, which saves the frames the page scrubs through.
// See docs/kasandra-story.md. Made the same way as the Joyce's (_build/joyce/scene.js, docs/joyce-story.md), with its
// own plan and the Kasandra's finishes.
//
// Units are metres. The plan is the architect's sheet A2 (KASANDRA FLOOR PLAN.pdf): grid A to D across, grid 1 (the
// back) to grid 4 (the gate). The house stands between grid B and grid D, 6 metres wide; A to B (2 metres) is left
// open, as on the plan. x runs from grid A (the left, seen from the street) to grid D: B 2.0, C 4.8, D 8.0. z from
// grid 1 to grid 4 (2 4.5, 3 7.5, 4 8.9), and on past it to the sidewalk and the road; y is up. The second floor
// stands at 3.0.
// The walls, openings, stairs and furniture are traced by hand from the plan; the sizes in the labels are measured on
// it, wall centre to wall centre, rounded to 10 cm.
// The finishes (cream walls, wood bands over the glass, dark brown edges and posts, cream railings and gates, wooden
// blinds, the downlights) follow the developer's render.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const BG = '#E4E4DF';
const H = 2.8;            // wall height
const EXT = 0.15;         // outer wall thickness
const INT = 0.1;          // inner wall thickness

/* ---------- easing ---------- */
const clamp01 = v => Math.max(0, Math.min(1, v));
const seg = (s, a, b) => clamp01((s - a) / (b - a));
const smooth = t => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const easeOut = t => 1 - (1 - clamp01(t)) ** 3;
// up between a and b, down again between c and d
const window4 = (s, a, b, c, d) => smooth(seg(s, a, b)) * (1 - smooth(seg(s, c, d)));

// a low-discrepancy sequence, for the passes of a frame
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
// the same picture every render: a seeded random
function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------- textures drawn on a canvas ---------- */
const FONT = '"Plus Jakarta Sans", Arial, sans-serif';
function canvasTexture(w, h, draw, repeat = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// speckle: n dots of random shade over the whole canvas
function speckle(g, w, h, r, n, alpha, size = 1.5) {
  for (let i = 0; i < n; i++) {
    const v = r() > 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${alpha * r()})`;
    g.fillRect(r() * w, r() * h, size, size);
  }
}
const TEX = {
  // white plaster: 2 m a tile
  plaster: () => canvasTexture(512, 512, (g, w, h) => {
    const r = rng(1);
    g.fillStyle = '#F3F0EA'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {   // soft clouds of trowel marks, drawn again across the edges so it tiles
      const x = r() * w, y = r() * h, rad = 30 + r() * 90, c = r() > 0.5 ? '120,108,90' : '255,255,250', a = 0.012 + r() * 0.022;
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
    speckle(g, w, h, r, 14000, 0.07, 2);
  }),
  // upright boards of warm wood, 0.15 m each: 1.2 m a tile
  wood: () => canvasTexture(512, 512, (g, w, h) => {
    const r = rng(2), n = 8, bw = w / n;
    for (let i = 0; i < n; i++) {
      const base = [[150, 98, 62], [138, 88, 55], [160, 106, 68], [145, 93, 58]][Math.floor(r() * 4)];
      g.fillStyle = `rgb(${base})`; g.fillRect(i * bw, 0, bw, h);
      for (let k = 0; k < 26; k++) {   // grain
        const x = i * bw + r() * bw, d = (r() - 0.5) * 8;
        g.strokeStyle = `rgba(70,40,20,${0.08 + r() * 0.14})`; g.lineWidth = 0.6 + r() * 1.4;
        g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + d, h * 0.33, x - d, h * 0.66, x + d * 0.5, h); g.stroke();
      }
      g.fillStyle = 'rgba(40,22,12,.55)'; g.fillRect(i * bw, 0, 3, h);   // the joint
    }
  }),
  // horizontal oak planks for the bedrooms: 1.6 m a tile
  planks: () => canvasTexture(512, 512, (g, w, h) => {
    const r = rng(3), rows = 8, ph = h / rows;
    for (let j = 0; j < rows; j++) {
      const off = r() * w;
      for (let k = -1; k < 2; k++) {
        const x0 = off + k * w * 0.62;
        const c = [[196, 160, 118], [186, 150, 108], [204, 170, 128]][Math.floor(r() * 3)];
        g.fillStyle = `rgb(${c})`; g.fillRect(x0, j * ph, w * 0.62, ph);
        g.fillStyle = 'rgba(90,60,30,.35)'; g.fillRect(x0, j * ph, 2, ph);
      }
      for (let k = 0; k < 18; k++) {
        g.strokeStyle = `rgba(110,75,40,${0.06 + r() * 0.1})`; g.lineWidth = 1;
        const y = j * ph + r() * ph;
        g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 4); g.stroke();
      }
      g.fillStyle = 'rgba(80,52,26,.45)'; g.fillRect(0, j * ph, w, 2);
    }
  }),
  // 60 cm floor tiles with thin grout: 1.2 m a tile
  tiles: () => canvasTexture(512, 512, (g, w, h) => {
    const r = rng(4);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const v = 228 + Math.floor(r() * 14);
      g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(i * w / 2, j * h / 2, w / 2, h / 2);
    }
    speckle(g, w, h, r, 3000, 0.04, 3);
    g.fillStyle = 'rgba(120,115,105,.55)';
    for (let k = 0; k <= 2; k++) { g.fillRect(k * w / 2 - 1.5, 0, 3, h); g.fillRect(0, k * h / 2 - 1.5, w, 3); }
  }),
  // small bathroom tiles: 0.6 m a tile
  bath: () => canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#D9DEDF'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, rng(5), 1200, 0.04, 2);
    g.fillStyle = 'rgba(110,120,122,.6)';
    for (let k = 0; k <= 4; k++) { g.fillRect(k * w / 4 - 1, 0, 2, h); g.fillRect(0, k * h / 4 - 1, w, 2); }
  }),
  // brushed concrete with saw-cut joints: 2 m a tile
  concrete: () => canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#BDBAB3'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, rng(6), 9000, 0.05, 3);
    g.fillStyle = 'rgba(80,78,72,.45)'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h);
  }),
  // grass: 1.5 m a tile
  grass: () => canvasTexture(512, 512, (g, w, h) => {
    const r = rng(7);
    g.fillStyle = '#5B873B'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {   // patches of darker and lighter grass, drawn again across the edges so it tiles
      const x = r() * w, y = r() * h, rad = 40 + r() * 100, c = r() > 0.5 ? '70,110,44' : '112,150,70', a = 0.18 + r() * 0.2;
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
    for (let i = 0; i < 16000; i++) {   // blades
      const c = [[80, 120, 50], [98, 138, 60], [68, 104, 42], [116, 150, 70], [60, 94, 38]][Math.floor(r() * 5)];
      const x = r() * w, y = r() * h, l = 3 + r() * 6, an = (r() - 0.5) * 0.9;
      g.strokeStyle = `rgba(${c},.75)`; g.lineWidth = 0.8 + r();
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(an) * l, y - Math.cos(an) * l); g.stroke();
    }
  }),
  // asphalt: 3 m a tile
  asphalt: () => canvasTexture(512, 512, (g, w, h) => {
    const r = rng(8);
    g.fillStyle = '#5F5E5B'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {   // patches, darker where the tyres run
      const x = r() * w, y = r() * h, rad = 50 + r() * 120, c = r() > 0.6 ? '40,40,40' : '120,118,112', a = 0.05 + r() * 0.08;
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
    for (let i = 0; i < 26000; i++) { const v = 60 + Math.floor(r() * 140); g.fillStyle = `rgba(${v},${v - 2},${v - 6},${0.25 + r() * 0.4})`; g.fillRect(r() * w, r() * h, 1 + r() * 2.2, 1 + r() * 2.2); }
  }),
  // dark plaster for the fence posts: 1 m a tile
  dark: () => canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#55524E'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, rng(9), 3000, 0.05, 2);
  }),
  // wood with the grain running along the slats, no joints: 1.2 m a tile
  woodH: () => canvasTexture(512, 512, (g, w, h) => {
    const r = rng(10);
    g.fillStyle = 'rgb(140,92,58)'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 40; k++) {   // long streaks of lighter and darker wood
      const c = [[156, 104, 66], [128, 82, 50], [148, 98, 62]][Math.floor(r() * 3)];
      g.fillStyle = `rgba(${c},.55)`; g.fillRect(0, r() * h, w, 4 + r() * 16);
    }
    for (let k = 0; k < 160; k++) {   // grain
      const y = r() * h, d = (r() - 0.5) * 6;
      g.strokeStyle = `rgba(70,40,20,${0.06 + r() * 0.12})`; g.lineWidth = 0.6 + r() * 1.2;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.33, y + d, w * 0.66, y - d, w, y); g.stroke();
    }
  }),
  // a cluster of leaves on a clear ground, for the leaf cards of the trees and shrubs
  leaves: () => canvasTexture(256, 256, (g, w, h) => {
    const r = rng(11);
    for (let k = 0; k < 90; k++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * w * 0.4;
      const x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, s = 9 + r() * 9;
      const c = [[58, 92, 40], [74, 112, 48], [92, 128, 56], [48, 80, 34], [104, 140, 62]][Math.floor(r() * 5)];
      g.save(); g.translate(x, y); g.rotate(r() * Math.PI * 2);
      g.fillStyle = `rgb(${c})`;
      g.beginPath(); g.ellipse(0, 0, s, s * 0.45, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(200,220,150,.35)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke();
      g.restore();
    }
  }, false),
};

// Normal maps, from a height drawn in grey on a canvas (light is high), for the relief of the finishes
function normalTexture(w, h, drawHeight, strength = 2) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  drawHeight(g, w, h);
  const src = g.getImageData(0, 0, w, h).data, out = g.createImageData(w, h), d = out.data;
  const at = (x, y) => src[((((y % h) + h) % h) * w + (((x % w) + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const n = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (-dx / n * 0.5 + 0.5) * 255; d[i + 1] = (dy / n * 0.5 + 0.5) * 255; d[i + 2] = (1 / n * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
const bumps = (g, w, h, seed, n, size, alpha) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const v = r() > 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${alpha * r()})`;
    g.beginPath(); g.arc(r() * w, r() * h, size * (0.5 + r()), 0, Math.PI * 2); g.fill();
  }
};
const NORM = {
  // the boards' joints are grooves, with a little grain between
  wood: () => normalTexture(512, 512, (g, w, h) => {
    const r = rng(12), bw = w / 8;
    for (let i = 0; i < 8; i++) {
      for (let k = 0; k < 14; k++) { const x = i * bw + r() * bw, v = r() > 0.5 ? 160 : 100; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(x, 0, 1.5, h); }
      g.fillStyle = '#202020'; g.fillRect(i * bw, 0, 5, h);
    }
  }, 3),
  plaster: () => normalTexture(512, 512, (g, w, h) => bumps(g, w, h, 13, 5000, 1.6, 0.25), 2.5),
  concrete: () => normalTexture(512, 512, (g, w, h) => {
    bumps(g, w, h, 14, 4000, 1.4, 0.2);
    g.fillStyle = '#303030'; g.fillRect(0, 0, w, 4); g.fillRect(0, 0, 4, h);
  }, 3),
  slat: () => normalTexture(256, 256, (g, w, h) => {
    const r = rng(15);
    for (let k = 0; k < 60; k++) { const v = r() > 0.5 ? 170 : 90; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(0, r() * h, w, 1.2); }
  }, 2),
};

const FL = 3.0;           // the second floor's level: the ground floor's walls, then a 0.2 m slab

// the roof's long-span sheets, seen from above: ribs every 25 cm, 1 m a tile
TEX.ribs = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#9A9893'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(k * 64 + 4, 0, 10, h); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(k * 64 + 14, 0, 6, h); }
  speckle(g, w, h, rng(16), 1500, 0.03, 2);
});
NORM.ribs = () => normalTexture(256, 256, (g, w, h) => {
  for (let k = 0; k < 4; k++) { const gr = g.createLinearGradient(k * 64, 0, k * 64 + 24, 0); gr.addColorStop(0, '#808080'); gr.addColorStop(0.5, '#E0E0E0'); gr.addColorStop(1, '#808080'); g.fillStyle = gr; g.fillRect(k * 64, 0, 24, h); }
}, 4);

// The finishes of the developer's render (14 December 2026, "realistic all"): warm wood cladding, wooden blinds behind
// the glass, dark brown tiles on the gate posts, brushed aluminium in the gates.
// teak cladding: upright boards 0.1 m wide, each its own shade, with long grain and a dark joint: 1.2 m a tile
TEX.teak = () => canvasTexture(1024, 1024, (g, w, h) => {
  const r = rng(31), n = 12, bw = w / n;
  for (let i = 0; i < n; i++) {
    const base = [[168, 100, 54], [150, 86, 44], [178, 112, 62], [158, 92, 48], [140, 80, 42]][Math.floor(r() * 5)];
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, `rgb(${base.map(v => v + 6)})`); gr.addColorStop(0.5, `rgb(${base.map(v => v - 6)})`); gr.addColorStop(1, `rgb(${base.map(v => v + 3)})`);
    g.fillStyle = gr; g.fillRect(i * bw, 0, bw, h);
    for (let k = 0; k < 6; k++) {   // broad streaks
      g.fillStyle = `rgba(${r() > 0.5 ? '200,140,80' : '90,48,22'},${0.06 + r() * 0.08})`;
      g.fillRect(i * bw + r() * bw, 0, 3 + r() * 10, h);
    }
    for (let k = 0; k < 34; k++) {   // grain
      const x = i * bw + r() * bw, d = (r() - 0.5) * 10;
      g.strokeStyle = `rgba(70,34,14,${0.08 + r() * 0.16})`; g.lineWidth = 0.6 + r() * 1.6;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + d, h * 0.33, x - d, h * 0.66, x + d * 0.4, h); g.stroke();
    }
    if (r() < 0.35) {   // a knot
      const kx = i * bw + bw * (0.3 + r() * 0.4), ky = r() * h;
      for (let q = 4; q > 0; q--) { g.strokeStyle = `rgba(80,40,16,${0.12 + q * 0.04})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(kx, ky, q * 2.2, q * 6, 0, 0, Math.PI * 2); g.stroke(); }
    }
    g.fillStyle = 'rgba(34,16,6,.75)'; g.fillRect(i * bw, 0, 4, h);   // the joint
    g.fillStyle = 'rgba(255,210,160,.12)'; g.fillRect(i * bw + 4, 0, 2, h);   // its lit edge
  }
});
NORM.teak = () => normalTexture(512, 512, (g, w, h) => {
  const r = rng(32), bw = w / 12;
  for (let i = 0; i < 12; i++) {
    for (let k = 0; k < 12; k++) { const x = i * bw + r() * bw, v = r() > 0.5 ? 150 : 108; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(x, 0, 1.2, h); }
    g.fillStyle = '#202020'; g.fillRect(i * bw, 0, 3, h);
  }
}, 3);
// wooden blinds: slats 5 cm apart, warm, with a thin gap of light between: 0.5 m a tile
TEX.blinds = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#4A3826'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 10; k++) {
    const y = k * h / 10, gr = g.createLinearGradient(0, y, 0, y + h / 10);
    gr.addColorStop(0, '#F1E0C2'); gr.addColorStop(0.5, '#DCC199'); gr.addColorStop(0.85, '#B29469'); gr.addColorStop(1, '#5A4630');
    g.fillStyle = gr; g.fillRect(0, y, w, h / 10 - 3);
  }
  g.fillStyle = 'rgba(60,44,28,.45)'; g.fillRect(w * 0.25, 0, 2, h); g.fillRect(w * 0.75, 0, 2, h);   // the cords
});
// walnut boards laid flat, 0.12 m each, for the bands over the glass: 1.2 m a tile
TEX.walnut = () => canvasTexture(1024, 1024, (g, w, h) => {
  const r = rng(35), n = 10, bh = h / n;
  for (let j = 0; j < n; j++) {
    const base = [[112, 72, 46], [98, 62, 40], [124, 82, 52], [106, 68, 42]][Math.floor(r() * 4)];
    g.fillStyle = `rgb(${base})`; g.fillRect(0, j * bh, w, bh);
    for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(${r() > 0.5 ? '160,110,70' : '60,36,20'},${0.07 + r() * 0.08})`; g.fillRect(0, j * bh + r() * bh, w, 3 + r() * 9); }
    for (let k = 0; k < 40; k++) {   // grain
      const y = j * bh + r() * bh, d = (r() - 0.5) * 8;
      g.strokeStyle = `rgba(50,28,14,${0.08 + r() * 0.16})`; g.lineWidth = 0.6 + r() * 1.4;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.33, y + d, w * 0.66, y - d, w, y + d * 0.3); g.stroke();
    }
    g.fillStyle = 'rgba(26,14,6,.8)'; g.fillRect(0, j * bh, w, 4);              // the joint
    g.fillStyle = 'rgba(255,215,170,.12)'; g.fillRect(0, j * bh + 4, w, 2);     // its lit edge
  }
});
NORM.walnut = () => normalTexture(512, 512, (g, w, h) => {
  const r = rng(36), bh = h / 10;
  for (let j = 0; j < 10; j++) {
    for (let k = 0; k < 12; k++) { const y = j * bh + r() * bh, v = r() > 0.5 ? 150 : 108; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(0, y, w, 1.2); }
    g.fillStyle = '#202020'; g.fillRect(0, j * bh, w, 3);
  }
}, 3);
// concrete pavers for the carpark and the driveway, 0.2 by 0.1 m in a herringbone, in grey and warm grey: 0.8 m a tile
TEX.pavers = () => canvasTexture(512, 512, (g, w, h) => {
  const r = rng(37), u = w / 8;   // 0.1 m
  g.fillStyle = '#5C5853'; g.fillRect(0, 0, w, h);
  const brick = (x, y, bw, bh) => {
    const v = [[150, 144, 136], [138, 132, 124], [160, 152, 142], [128, 122, 116], [146, 136, 124]][Math.floor(r() * 5)];
    g.fillStyle = `rgb(${v})`; g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 1.5, y + 1.5, bw - 3, 2);
  };
  for (let j = -2; j < 10; j++) for (let i = -2; i < 10; i++) {
    const x = i * u, y = j * u + ((i % 2 + 2) % 2) * u;   // herringbone: pairs turned alternately
    if ((i + j) % 2 === 0) brick(x, y, 2 * u, u); else brick(x, y, u, 2 * u);
  }
  speckle(g, w, h, r, 9000, 0.07, 2);
});
NORM.pavers = () => normalTexture(512, 512, (g, w, h) => {
  const u = w / 8; g.fillStyle = '#303030';
  for (let k = 0; k <= 8; k++) { g.fillRect(k * u - 1.5, 0, 3, h); g.fillRect(0, k * u - 1.5, w, 3); }
}, 3);
// dark brown tiles on the gate posts, 0.3 by 0.15 m, stacked: 0.6 m a tile
TEX.postTile = () => canvasTexture(256, 256, (g, w, h) => {
  const r = rng(33);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 2; i++) {
    const v = [[78, 52, 36], [70, 46, 32], [86, 58, 40], [74, 49, 33]][Math.floor(r() * 4)], x = i * w / 2 + (j % 2) * w / 4;
    g.fillStyle = `rgb(${v})`; g.fillRect(x, j * h / 8, w / 2, h / 8);
  }
  speckle(g, w, h, r, 2500, 0.06, 2);
  g.fillStyle = 'rgba(30,20,14,.8)';
  for (let j = 0; j <= 8; j++) g.fillRect(0, j * h / 8 - 1, w, 2);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++) g.fillRect(i * w / 2 + (j % 2) * w / 4 - 1, j * h / 8, 2, h / 8);
});
NORM.postTile = () => normalTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#303030';
  for (let j = 0; j <= 8; j++) g.fillRect(0, j * h / 8 - 1.5, w, 3);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++) g.fillRect(i * w / 2 + (j % 2) * w / 4 - 1.5, j * h / 8, 3, h / 8);
}, 3);
// brushed aluminium: fine horizontal streaks: 1 m a tile
TEX.brushed = () => canvasTexture(256, 256, (g, w, h) => {
  const r = rng(34);
  g.fillStyle = '#C9CDD0'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 500; k++) { const v = r() > 0.5 ? 255 : 120; g.fillStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.06})`; g.fillRect(0, r() * h, w, 1); }
});

/* ---------- materials ---------- */
// Each piece of the house has its colour in the white model and its real finish. uReal (0 to 1) mixes from the one
// to the other. Walls also rise out of their plan, each a little after the ones behind it: the ground floor's with
// uRise, the second floor's with uRise2 (each floor's walls are drawn from their own floor, y 0 to H).
const uReal = { value: 0 };
const uRise = { value: 0 };
const uRise2 = { value: 0 };
const tiled = (t, rep) => { if (!t) return null; t = t.clone(); t.needsUpdate = true; t.repeat.set(1 / rep, 1 / rep); return t; };
function finish({ real = '#FFFFFF', white = '#F4F4F1', map = null, rep = 1, normal = null, nscale = 1, rough = 0.9, metal = 0, rise = null, ...opts }) {
  const m = new THREE.MeshStandardMaterial({ color: real, map: tiled(map, rep), roughness: rough, metalness: metal, ...opts });
  if (normal) { m.normalMap = tiled(normal, rep); m.normalScale.set(nscale, nscale); }
  const uWhite = { value: new THREE.Color(white) };
  m.onBeforeCompile = sh => {
    sh.uniforms.uReal = uReal; sh.uniforms.uWhite = uWhite;
    sh.fragmentShader = 'uniform float uReal;\nuniform vec3 uWhite;\n' +
      sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb = mix(uWhite, diffuseColor.rgb, uReal);');
    if (rise) riseShader(sh, rise);
  };
  m.customProgramCacheKey = () => (rise ? 'rise-real' : 'real');
  return m;
}
// the walls come up as a wave from the back of the plan to the street; u is the floor's uniform
function riseShader(sh, u) {
  sh.uniforms.uRise = u;
  sh.vertexShader = 'uniform float uRise;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec4 wp = modelMatrix * vec4(position, 1.0);
      float d = clamp(wp.z / 9.0, 0.0, 1.0) * 0.4;
      float k = clamp(uRise * 1.4 - d, 0.0, 1.0);
      k = k * k * (3.0 - 2.0 * k);
      transformed.y *= max(k, 0.0004); }`);
}
function riseDepth(u) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = sh => riseShader(sh, u);
  m.customProgramCacheKey = () => 'rise-depth';
  return m;
}

/* ---------- geometry helpers ---------- */
function box(x0, x1, y0, y1, z0, z1) {
  return worldUV(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
}
// UVs in metres from where each face stands, so a texture keeps its scale on every piece
function worldUV(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (Math.abs(n.getY(i)) > 0.5) uv.set([x, -z], i * 2);
    else if (Math.abs(n.getX(i)) > 0.5) uv.set([z, y], i * 2);
    else uv.set([x, y], i * 2);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}
const merge = geos => mergeGeometries(geos.map(g => (g.index ? g.toNonIndexed() : g)));
const plane = (x0, x1, z0, z1, y = 0) => worldUV(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2));
// a slab from an outline in plan [[x, z], ...], with holes, from y0 to y1
function slab(outline, holes, y0, y1) {
  const v = pts => pts.map(([x, z]) => new THREE.Vector2(x, -z));
  const shape = new THREE.Shape(v(outline));
  for (const h of holes) shape.holes.push(new THREE.Path(v(h)));
  return worldUV(new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0));
}
// a bar from one point to another, w by w across
function bar(a, b, w) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B);
  const g = new THREE.BoxGeometry(w, len, w).translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())).translate(A.x, A.y, A.z);
  return worldUV(g);
}

/* ---------- the plan: walls with their openings ---------- */
// A wall runs along x ('x') or z ('z') from a to b, and across from c0 to c1, on floor lv (0 the ground floor, 1 the
// second). Openings: [from, to, sill, head, kind, panes]: kind 'w' a window (panes: how many, side by side), 'd' a door
// (its leaf is hung from DOORS), 'dw' the main door, with a black casing outside. out: which side is outside (-1 or 1),
// for the sills. paint: the brown panel on the outside face, [from, to] along the wall.
const OUTER = 'outer', INNER = 'inner';
// h: a wall lower than the storey (under the stairs). band: wood on the outside face, [[from, to, y0, y1]]
const WALLS = [
  // the ground floor
  // the back wall, grid 1, behind the stairs and the toilet and bath
  { lv: 0, ax: 'x', a: 2.0, b: 8.0, c: [0, EXT], kind: OUTER, out: -1 },
  // the kitchen's wall on grid B, with its side door (D2) to the open strip
  { lv: 0, ax: 'z', a: EXT, b: 4.52, c: [2.0, 2.0 + EXT], kind: OUTER, out: -1, open: [[2.13, 2.83, 0, 2.1, 'd']] },
  // the kitchen's wall on the carpark, grid 2, with window W2 over the counter
  { lv: 0, ax: 'x', a: 2.0, b: 4.88, c: [4.38, 4.52], kind: OUTER, out: 1, open: [[2.56, 4.3, 1.0, 2.1, 'w', 2]] },
  // grid C: the living room's wall on the carpark, with the main door (D1)
  { lv: 0, ax: 'z', a: 4.38, b: 7.52, c: [4.73, 4.88], kind: OUTER, out: -1, open: [[6.5, 7.4, 0, 2.1, 'dw']] },
  // the front wall, grid 3: window W1, with a wood band over it as in the render
  { lv: 0, ax: 'x', a: 4.73, b: 8.0, c: [7.37, 7.52], kind: OUTER, out: 1, open: [[6.07, 7.85, 0.6, 2.1, 'w', 3]], band: [[4.73, 8.0, 2.25, H]] },
  // the right wall, grid D
  { lv: 0, ax: 'z', a: 0, b: 7.52, c: [8.0 - EXT, 8.0], kind: OUTER },
  // the toilet and bath at the back, under the top of the stairs (its walls stop under the treads): its door (D3),
  // and the small window W3 over the dining room
  { lv: 0, ax: 'z', a: EXT, b: 1.25, c: [5.87, 5.97], kind: INNER, h: 2.3, open: [[0.2, 0.85, 0, 2.06, 'd']] },
  { lv: 0, ax: 'x', a: 5.87, b: 6.98, c: [1.15, 1.25], kind: INNER, h: 2.3 },
  { lv: 0, ax: 'x', a: 6.98, b: 8.0 - EXT, c: [1.15, 1.25], kind: INNER, open: [[7.2, 7.8, 1.6, 2.1, 'w', 1]] },
  // the second floor
  { lv: 1, ax: 'x', a: 2.0, b: 8.0, c: [0, EXT], kind: OUTER, out: -1 },
  { lv: 1, ax: 'z', a: EXT, b: 5.47, c: [2.0, 2.0 + EXT], kind: OUTER, out: -1 },
  // bedroom 1: its wall on the stairs, its wall on the hall with its door (D2), its glass doors to the balcony (D5)
  { lv: 1, ax: 'x', a: 2.0 + EXT, b: 4.77, c: [1.2, 1.32], kind: INNER },
  { lv: 1, ax: 'z', a: 1.2, b: 5.42, c: [4.77, 4.87], kind: INNER, open: [[1.45, 2.15, 0, 2.1, 'd']] },
  { lv: 1, ax: 'x', a: 2.0, b: 4.87, c: [5.37, 5.47], kind: OUTER, out: 1, open: [[2.25, 4.65, 0, 2.25, 'w', 3]], band: [[2.0, 4.87, 2.3, H]] },
  // the master's bedroom: its wall on the balcony, its wall on the hall with its door (D2), its glass doors (D4)
  { lv: 1, ax: 'z', a: 5.42, b: 7.55, c: [4.77, 4.87], kind: OUTER, out: -1 },
  { lv: 1, ax: 'x', a: 4.87, b: 8.0 - EXT, c: [4.15, 4.25], kind: INNER, open: [[4.92, 5.6, 0, 2.1, 'd']] },
  { lv: 1, ax: 'x', a: 4.77, b: 8.0, c: [7.45, 7.55], kind: OUTER, out: 1, open: [[4.95, 7.85, 0, 2.25, 'w', 4]], band: [[4.77, 8.0, 2.3, H]] },
  // the toilet and bath upstairs: its wall on the hall with its door (D3) and window W3, and its back wall
  { lv: 1, ax: 'z', a: 2.55, b: 4.15, c: [5.85, 5.95], kind: INNER, open: [[2.65, 3.3, 0, 2.06, 'd'], [3.4, 4.05, 1.2, 2.1, 'w', 1]] },
  { lv: 1, ax: 'x', a: 5.85, b: 8.0 - EXT, c: [2.55, 2.65], kind: INNER },
  // the right wall, grid D
  { lv: 1, ax: 'z', a: EXT, b: 7.55, c: [8.0 - EXT, 8.0], kind: OUTER },
];
// the pier on grid B at the carpark's back, and a column at its front corner under the balcony, [x0, x1, z0, z1, height]
const COLUMNS = [[2.0, 2.25, 4.38, 5.3, H], [2.0, 2.25, 8.55, 8.85, H]];

// the pieces of one wall: solid between the openings, under each window and over each opening
function wallPieces(w, h = w.h || H) {
  const [c0, c1] = w.c, out = [], open = (w.open || []).slice().sort((p, q) => p[0] - q[0]);
  const at = (a, b, y0, y1) => out.push(w.ax === 'x' ? box(a, b, y0, y1, c0, c1) : box(c0, c1, y0, y1, a, b));
  let from = w.a;
  for (const [a, b, sill, head] of open) {
    if (b <= w.a || a >= w.b) continue;
    if (a > from) at(from, a, 0, h);
    if (sill > 0) at(a, b, 0, sill);
    if (head < h) at(a, b, head, h);
    from = b;
  }
  if (w.b > from) at(from, w.b, 0, h);
  return out;
}

// the rooms of the ground floor, for their floors and their labels:
// [name, size, x0, x1, z0, z1, floor, label x, label z, label turned, label width]
const ROOMS = [
  ['Kitchen', '2.8 × 3.3 m', 2.0 + EXT, 4.73, 1.45, 4.38, 'tiles', 3.45, 2.45, false, 1.7],
  ['Dining room', '3.2 × 3.3 m', 4.73, 8.0 - EXT, 1.25, 4.5, 'tiles', 6.4, 3.85, false, 1.9],
  ['Living room', '3.2 × 3.0 m', 4.88, 8.0 - EXT, 4.5, 7.37, 'tiles', 6.4, 5.2, false, 1.9],
  ['T&B', '2.1 × 1.2 m', 5.97, 8.0 - EXT, EXT, 1.15, 'bath', 7.25, 0.65, false, 1.0],
  ['Carpark', '2.8 × 4.4 m', 2.0, 4.73, 4.52, 8.9, 'pavers', 3.4, 6.9, true, 2.3],
  ['Garden area', '3.2 × 1.4 m', 4.73, 8.0, 7.52, 8.9, 'garden', 6.4, 8.22, false, 1.9],
  ['', '', 2.0 + EXT, 5.87, EXT, 1.45, 'tiles'],   // under the stairs
];
// the second floor's rooms, for their floors (no labels: the tags name them): [x0, x1, z0, z1, floor]
const ROOMS2 = [
  [2.0 + EXT, 4.77, 1.32, 5.37, 'planks'],   // bedroom 1
  [4.87, 8.0 - EXT, 4.25, 7.45, 'planks'],   // the master's bedroom
  [5.95, 8.0 - EXT, 2.65, 4.15, 'bath'],     // the toilet and bath
  [4.87, 8.0 - EXT, 1.2, 2.55, 'tiles'],     // the hall
  [4.87, 5.85, 2.55, 4.15, 'tiles'],
  [6.98, 8.0 - EXT, EXT, 1.2, 'tiles'],      // the top of the stairs
  [2.0, 4.77, 5.47, 8.9, 'porch'],           // the balcony, before bedroom 1 and on before the master's bedroom
  [4.77, 8.0, 7.55, 8.9, 'porch'],
];
// the stairs, along the back wall: step 1 by the kitchen, four winders turning in the corner on grid B, then twelve
// straight steps along grid 1 to the top, beside the toilet and bath upstairs; 18 rises of 1/6 m
const RISE = FL / 18, TREAD = 0.29, PIVOT = [3.5, 1.2], RUN_X = 3.5, STAIR_Z0 = EXT, STAIR_Z1 = 1.15;

/* ---------- monotone cubic through the camera keys: smooth, and never overshoots ---------- */
function track(keys) {
  const fields = Object.keys(keys[0]).filter(k => k !== 's');
  const S = keys.map(k => k.s);
  const curves = Object.fromEntries(fields.map(f => {
    const P = keys.map(k => k[f]), n = P.length, d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) d.push((P[i + 1] - P[i]) / (S[i + 1] - S[i]));
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (S[i + 1] - S[i - 1]) / ((2 * S[i + 1] - S[i] - S[i - 1]) / d[i - 1] + (S[i + 1] + S[i] - 2 * S[i - 1]) / d[i]);
    return [f, { P, m }];
  }));
  return s => {
    let i = 0;
    while (i < S.length - 2 && s > S[i + 1]) i++;
    const h = S[i + 1] - S[i], t = clamp01((s - S[i]) / h), t2 = t * t, t3 = t2 * t;
    const out = {};
    for (const f of fields) {
      const { P, m } = curves[f];
      out[f] = (2 * t3 - 3 * t2 + 1) * P[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1] + (t3 - t2) * h * m[i + 1];
    }
    return out;
  };
}

// Camera keys in story time: 0 to 6, one unit per chapter (intro, rooms, ground, upstairs, outside, visit).
// az: degrees round the house, 0 straight from the street, negative from the left. el: degrees above the ground.
// sx, sy: how far the picture is shifted (a share of the frame) to keep the house clear of that chapter's panel.
// As in the Melvin's story, the camera moves all the time and always the same way: it turns slowly round to the left
// and comes down, one key a chapter, and rises with the house. On desktop the panels all stand on the left and the
// house stays on the right until the last chapter, where it comes to the middle.
const CAMERA = {
  desktop: [
    { s: 0, tx: 5.0, ty: 0, tz: 4.4, az: 0, el: 89.5, dist: 27, fov: 30, sx: 0.21, sy: 0 },
    { s: 1, tx: 5.0, ty: 0, tz: 4.6, az: -6, el: 78, dist: 26.5, fov: 30, sx: 0.19, sy: -0.02 },
    { s: 2, tx: 5.1, ty: 0.4, tz: 4.8, az: -11, el: 66, dist: 23, fov: 30, sx: 0.17, sy: -0.04 },
    { s: 3, tx: 5.1, ty: 1.6, tz: 4.8, az: -16, el: 57, dist: 24, fov: 30, sx: 0.17, sy: -0.04 },
    { s: 4, tx: 5.0, ty: 2.2, tz: 5.0, az: -21, el: 43, dist: 25, fov: 30, sx: 0.17, sy: -0.05 },
    { s: 5, tx: 5.0, ty: 2.7, tz: 5.4, az: -23, el: 20, dist: 25, fov: 30, sx: 0.12, sy: 0.02 },
    { s: 6, tx: 5.0, ty: 3.0, tz: 5.6, az: -22, el: 5, dist: 23.5, fov: 30, sx: 0, sy: 0.06 },
  ],
  // phone panels: at the top in every chapter but the last, which stands at the bottom
  mobile: [
    { s: 0, tx: 5.0, ty: 0, tz: 4.6, az: 0, el: 89.5, dist: 18.5, fov: 62, sx: 0, sy: -0.2 },
    { s: 1, tx: 5.0, ty: 0, tz: 4.7, az: -6, el: 78, dist: 18.5, fov: 62, sx: 0, sy: -0.2 },
    { s: 2, tx: 5.1, ty: 0.4, tz: 4.8, az: -11, el: 66, dist: 20, fov: 62, sx: 0, sy: -0.2 },
    { s: 3, tx: 5.1, ty: 1.6, tz: 4.8, az: -16, el: 57, dist: 21.5, fov: 62, sx: 0, sy: -0.2 },
    { s: 4, tx: 5.0, ty: 2.2, tz: 5.0, az: -21, el: 43, dist: 22.5, fov: 62, sx: 0, sy: -0.2 },
    { s: 5, tx: 5.0, ty: 2.7, tz: 5.4, az: -23, el: 20, dist: 23, fov: 62, sx: 0, sy: -0.1 },
    { s: 6, tx: 5.0, ty: 3.2, tz: 5.6, az: -22, el: 6, dist: 21, fov: 62, sx: 0, sy: 0.1 },
  ],
};

/* ---------- the scene ---------- */
export async function createStory(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, alpha: false });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.autoClear = false;

  // Each frame is the average of several renders (`passes`), each with the camera moved by part of a pixel, the sun
  // moved a little across its disc, and one more light from a different point of the sky, with its shadows: smooth
  // edges, soft shadows, and the soft darkening of corners that the sky's light makes. The scene is drawn without a
  // background into a float target; the composite maps its light to the screen (Khronos PBR Neutral) and lays it over
  // the background colour, or over the sky in the last chapter. As in the Melvin's story.
  const CENTRE = new THREE.Vector3(5, 0, 4.5);
  const scene = new THREE.Scene();
  scene.background = null;
  const FOG_BG = new THREE.Color(BG), HORIZON = new THREE.Color('#DCCBB4');
  scene.fog = new THREE.Fog(BG, 55, 140);
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.5, 600);

  const hemi = new THREE.HemisphereLight('#FFFFFF', '#CFC8BA', 0.55);
  scene.add(hemi);
  // the sun, from the front left, high; in the last chapter it goes down behind the house, on the right, as in the
  // developer's render at dusk (offsets from CENTRE)
  const SUN_AT = new THREE.Vector3(-10, 22, 16), SUN_LOW = new THREE.Vector3(15, 6.5, -13);
  const sun = new THREE.DirectionalLight('#FFFFFF', 2.6);
  sun.target.position.copy(CENTRE);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 90 });
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 2;
  scene.add(sun, sun.target);
  const SUN_DAY = new THREE.Color('#FFFFFF'), SUN_GOLD = new THREE.Color('#FF9C5C');
  const HEMI_DAY = new THREE.Color('#FFFFFF'), HEMI_DUSK = new THREE.Color('#D6C3B0'), FOG_DUSK = new THREE.Color('#B7948A');
  const SKY_DAY = new THREE.Color('#EEF3FA'), SKY_DUSK = new THREE.Color('#DCC4B4');
  // the sky's light, from a different direction each pass
  const sky = new THREE.DirectionalLight('#EEF3FA', 1.5);
  sky.target.position.copy(CENTRE);
  sky.castShadow = true;
  sky.shadow.mapSize.set(2048, 2048);
  Object.assign(sky.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 });
  sky.shadow.bias = -0.0005;
  sky.shadow.normalBias = 0.03;
  sky.shadow.radius = 3;
  scene.add(sky, sky.target);

  // reflections: a soft sky, warm at the horizon, for the glass and the stainless steel
  {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const skyScene = new THREE.Scene();
    skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 vP; void main() { vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vP; void main() {
        float h = vP.y; vec3 top = vec3(0.30, 0.45, 0.72), hor = vec3(1.0, 0.86, 0.70), gnd = vec3(0.22, 0.24, 0.18);
        vec3 c = h > 0.0 ? mix(hor, top, pow(h, 0.55)) : mix(hor * 0.55, gnd, min(1.0, -h * 4.0));
        c += vec3(2.5, 2.0, 1.4) * pow(max(dot(vP, normalize(vec3(-0.55, 0.45, 0.6))), 0.0), 64.0);
        gl_FragColor = vec4(c, 1.0); }`,
    })));
    scene.environment = pmrem.fromScene(skyScene, 0.01).texture;
    scene.environmentIntensity = 0.45;
    pmrem.dispose();
  }

  // the render targets: one render, and the sum of them
  let rtOne = null, rtSum = null;
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = mat => { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)); return s; };
  const addMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, weight: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tex; uniform float weight; varying vec2 vUv; void main() { gl_FragColor = texture2D(tex, vUv) * weight; }',
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    depthTest: false, depthWrite: false,
  });
  const addScene = quad(addMat);
  const outMat = new THREE.ShaderMaterial({
    uniforms: {
      tex: { value: null }, bg: { value: new THREE.Color(BG) }, skyK: { value: 0 }, exposure: { value: 1.0 },
      skyTop: { value: new THREE.Color('#A9BCD0') }, skyHor: { value: new THREE.Color('#EBD7BC') },
      duskTop: { value: new THREE.Color('#5F6F95') }, duskMid: { value: new THREE.Color('#D59A84') }, duskHor: { value: new THREE.Color('#F6BE84') },
      dusk: { value: 0 }, skyOff: { value: 0 }, aspect: { value: 16 / 9 },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tex; uniform vec3 bg, skyTop, skyHor, duskTop, duskMid, duskHor; uniform float skyK, exposure, dusk, skyOff, aspect;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int k = 0; k < 6; k++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
      // the sky of the last chapter: by day a soft blue over a warm horizon; at dusk blue over rose over orange, with
      // long clouds lit orange from below and a glow where the sun has gone down (behind the house, to the right)
      vec3 skyColour(vec2 uv) {
        float y = uv.y, x = uv.x + skyOff;
        vec3 day = mix(skyHor, skyTop, smoothstep(0.35, 1.0, y));
        vec3 dk = mix(duskHor, duskMid, smoothstep(0.32, 0.62, y));
        dk = mix(dk, duskTop, smoothstep(0.58, 1.0, y));
        dk += vec3(0.30, 0.15, 0.02) * exp(-pow((x - 0.78) * 2.2, 2.0)) * smoothstep(0.95, 0.35, y);
        vec3 c = mix(day, dk, dusk);
        vec2 q = vec2(x * aspect * 1.4, y * 7.5);
        float n = fbm(q + vec2(fbm(q * 0.45) * 1.8, 0.0));
        float cov = mix(0.6, 0.47, dusk);
        float cl = smoothstep(cov, cov + 0.16, n) * smoothstep(0.3, 0.6, y);
        float thick = smoothstep(cov, cov + 0.35, n);
        vec3 lit = mix(vec3(0.98, 0.97, 0.95), vec3(1.0, 0.70, 0.45), dusk);
        vec3 shade = mix(vec3(0.82, 0.84, 0.88), vec3(0.50, 0.40, 0.46), dusk);
        vec3 cc = mix(lit, shade, thick * smoothstep(0.45, 0.85, y));
        return mix(c, cc, cl * mix(0.55, 0.92, dusk));
      }
      vec3 neutral(vec3 color) {
        const float start = 0.76, desat = 0.15;
        float x = min(color.r, min(color.g, color.b));
        float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
        color -= offset;
        float peak = max(color.r, max(color.g, color.b));
        if (peak < start) return color;
        const float d = 1.0 - start;
        float newPeak = 1.0 - d * d / (peak + d - start);
        color *= newPeak / peak;
        float g = 1.0 - 1.0 / (desat * (peak - newPeak) + 1.0);
        return mix(color, vec3(newPeak), g);
      }
      vec3 srgb(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
      void main() {
        vec4 s = texture2D(tex, vUv);
        vec3 c = s.a > 0.0001 ? s.rgb / s.a : vec3(0.0);
        c = srgb(neutral(c * exposure));
        vec3 back = mix(bg, skyColour(vUv), skyK);
        gl_FragColor = vec4(mix(back, c, clamp(s.a, 0.0, 1.0)), 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  // bg, skyTop and skyHor are used as they are written (sRGB), not converted
  for (const k of ['bg', 'skyTop', 'skyHor', 'duskTop', 'duskMid', 'duskHor']) outMat.uniforms[k].value.convertLinearToSRGB();
  const outScene = quad(outMat);

  // the ground: only the shadows show on it, over the background colour
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#3A3830', opacity: 0.32 }));
  ground.position.y = 0.001; ground.receiveShadow = true; ground.renderOrder = -2;
  scene.add(ground);

  // the sheet the plan is drawn on is the composite's background colour: PAPER, turning into BG in the second chapter
  const PAPER = new THREE.Color('#F1F0EB').convertLinearToSRGB(), BG_SRGB = new THREE.Color(BG).convertLinearToSRGB();
  const sunAt = SUN_AT.clone();

  const edgeMats = [];
  const edges = (geo, rise) => {
    const m = new THREE.LineBasicMaterial({ color: '#7E7E79', transparent: true, opacity: 0.5 });
    if (rise) { m.onBeforeCompile = sh => riseShader(sh, rise); m.customProgramCacheKey = () => 'rise-line'; }
    edgeMats.push(m);
    return new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), m);
  };
  // a mesh that casts and takes shadows, with its edges drawn in the white model; rise: the floor's uniform
  const solid = (geo, mat, { rise = null, line = true } = {}) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    if (rise) mesh.customDepthMaterial = riseDepth(rise);
    if (line) mesh.add(edges(geo, rise));
    return mesh;
  };

  const T = Object.fromEntries(Object.entries(TEX).map(([k, f]) => [k, f()]));
  const N = Object.fromEntries(Object.entries(NORM).map(([k, f]) => [k, f()]));
  // the finishes of the walls, once for each floor (each rises with its own uniform) and once standing still
  const makeF = rise => ({
    plaster: finish({ real: '#F4E8D4', map: T.plaster, rep: 1.6, normal: N.plaster, nscale: 1.1, rise }),
    brown: finish({ real: '#FFFFFF', map: T.walnut, rep: 1.2, normal: N.walnut, nscale: 0.8, rough: 0.45, rise }),
    boundary: finish({ real: '#EFE3CE', map: T.plaster, rep: 2, normal: N.plaster, nscale: 0.6, rise }),
    glass: finish({ real: '#2F3D45', white: '#B9C8CC', rough: 0.04, metal: 0.6, transparent: true, opacity: 0.58, envMapIntensity: 2.2, rise }),
    frame: finish({ real: '#3A2A20', white: '#E2E2DE', rough: 0.4, metal: 0.6, rise }),
    sill: finish({ real: '#F4F2EE', map: T.plaster, rep: 2, rough: 0.7, rise }),
  });
  const F = [makeF(uRise), makeF(uRise2)], F0 = makeF(null);
  // the blinds come in with the real finishes, and glow warm from the rooms behind them at dusk
  const blindMat = new THREE.MeshStandardMaterial({ map: tiled(T.blinds, 0.5), emissiveMap: tiled(T.blinds, 0.5), emissive: '#FFE0B4', emissiveIntensity: 0, roughness: 0.7, transparent: true, opacity: 0 });

  /* --- the walls of both floors, from the plan --- */
  const floorsGeo = [0, 1].map(() => ({ wall: [], paint: [], glass: [], frame: [], sill: [], blind: [] }));
  const planGeos = [], planLight = [];
  for (const w of WALLS) {
    const G = floorsGeo[w.lv];
    G.wall.push(...wallPieces(w));
    const [c0, c1] = w.c;
    // the ground floor's plan: what stands on the floor in ink, the windows in a lighter line
    if (w.lv === 0) {
      let from = w.a;
      const ink = (a, b, light) => (light ? planLight : planGeos).push({ w, a, b, c0, c1 });
      for (const [a, b, , , kind] of (w.open || []).slice().sort((p, q) => p[0] - q[0])) {
        if (a > from) ink(from, a);
        if (kind === 'w') ink(a, b, true);
        from = b;
      }
      if (w.b > from) ink(from, w.b);
    }
    for (const [a, b, sill, head, kind, panes = 1] of w.open || []) {
      const at = (p, q, y0, y1, d0, d1) => (w.ax === 'x' ? box(p, q, y0, y1, d0, d1) : box(d0, d1, y0, y1, p, q));
      const mid = (c0 + c1) / 2, f = 0.05;
      if (kind === 'w') {
        // glass in a dark frame, a mullion between panes, and a sill outside
        G.glass.push(at(a, b, sill, head, mid - 0.01, mid + 0.01));
        G.frame.push(at(a, b, sill, sill + f, c0 - 0.01, c1 + 0.01), at(a, b, head - f, head, c0 - 0.01, c1 + 0.01),
          at(a, a + f, sill, head, c0 - 0.01, c1 + 0.01), at(b - f, b, sill, head, c0 - 0.01, c1 + 0.01));
        for (let k = 1; k < panes; k++) { const x = a + (b - a) * k / panes; G.frame.push(at(x - 0.025, x + 0.025, sill, head, mid - 0.03, mid + 0.03)); }
        // wooden blinds just inside the glass of the outside windows, as in the render
        if (w.out) { const bz = mid - w.out * 0.045; G.blind.push(at(a + 0.05, b - 0.05, sill + 0.05, head - 0.05, bz - 0.004, bz + 0.004)); }
        if (w.out && sill > 0.2) { const face = w.out > 0 ? c1 : c0, d = w.paint ? 0.12 : 0.09; G.sill.push(at(a - 0.05, b + 0.05, sill - 0.06, sill, Math.min(face, face + d * w.out), Math.max(face, face + d * w.out))); }
      } else {
        // every doorway has its frame; the leaves are hung below (DOORS)
        G.frame.push(at(a, a + 0.04, 0, head, c0 - 0.01, c1 + 0.01), at(b - 0.04, b, 0, head, c0 - 0.01, c1 + 0.01), at(a, b, head - 0.04, head, c0 - 0.01, c1 + 0.01));
        // the main door gets a black casing standing proud of the brown panel, so the door reads from the street
        if (kind === 'dw' && w.out) {
          const face = w.out > 0 ? c1 : c0, o = [Math.min(face, face + 0.06 * w.out), Math.max(face, face + 0.06 * w.out)];
          G.frame.push(at(a - 0.06, a + 0.02, 0, head + 0.06, ...o), at(b - 0.02, b + 0.06, 0, head + 0.06, ...o), at(a - 0.06, b + 0.06, head - 0.02, head + 0.06, ...o));
        }
      }
    }
    // the wood bands on the outside face
    for (const [a, b, y0, y1] of w.band || []) {
      const o = w.out > 0 ? [c1, c1 + 0.035] : [c0 - 0.035, c0];
      G.paint.push(w.ax === 'x' ? box(a, b, y0, y1, ...o) : box(...o, y0, y1, a, b));
    }
  }
  for (const [x0, x1, z0, z1, h] of COLUMNS) {
    floorsGeo[0].wall.push(box(x0, x1, 0, h, z0, z1));
    planGeos.push({ w: { ax: 'x' }, a: x0, b: x1, c0: z0, c1: z1 });
  }
  const wallGroups = floorsGeo.map((G, lv) => {
    const g = new THREE.Group(), f = F[lv], rise = lv ? uRise2 : uRise;
    g.add(solid(merge(G.wall), f.plaster, { rise }));
    g.add(solid(merge(G.paint), f.brown, { rise, line: false }));
    const glass = new THREE.Mesh(merge(G.glass), f.glass);
    glass.customDepthMaterial = riseDepth(rise); glass.renderOrder = 3;
    g.add(glass);
    g.add(solid(merge(G.frame), f.frame, { rise, line: false }));
    if (G.sill.length) g.add(solid(merge(G.sill), f.sill, { rise, line: false }));
    if (G.blind.length) { const b = new THREE.Mesh(merge(G.blind), blindMat); b.renderOrder = 2; g.add(b); }
    g.position.y = lv ? FL : 0;
    scene.add(g);
    return g;
  });
  // the ground floor's plan, drawn on the paper, with the stairs' treads
  const planMesh = (list, color, y) => {
    const geos = list.map(({ w, a, b, c0, c1 }) => (w.ax === 'x' ? plane(a, b, c0, c1, 0) : plane(c0, c1, a, b, 0)));
    const m = new THREE.Mesh(merge(geos), new THREE.MeshBasicMaterial({ color, transparent: true }));
    m.position.y = y;
    scene.add(m);
    return m;
  };
  const treadLines = [];
  for (let k = 0; k <= 12; k++) { const x = RUN_X + k * TREAD; treadLines.push({ w: { ax: 'z' }, a: STAIR_Z0, b: STAIR_Z1, c0: x - 0.012, c1: x + 0.012 }); }
  treadLines.push({ w: { ax: 'x' }, a: 2.0 + EXT, b: RUN_X, c0: 1.2 - 0.012, c1: 1.2 + 0.012 }, { w: { ax: 'x' }, a: RUN_X, b: 6.98, c0: STAIR_Z1 - 0.012, c1: STAIR_Z1 + 0.012 });
  const plan = [planMesh([...planGeos], '#1F2226', 0.006), planMesh([...planLight, ...treadLines], '#8C9196', 0.005)];

  // the dimensions on the sheet, in metres, as the plan gives them: 6 m across (grid B to E) and 9 m deep, and the grid
  const dims = new THREE.Mesh(new THREE.PlaneGeometry(15, 17).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
    transparent: true, opacity: 0, depthWrite: false,
    map: canvasTexture(1500, 1700, (g) => {
      const px = x => (x + 2.5) * 100, pz = z => (z + 4.0) * 100;   // the sheet runs from x -2.5 and z -4.0
      g.strokeStyle = '#3A3E44'; g.fillStyle = '#3A3E44'; g.lineWidth = 2.5;
      const run = (pts, at, across, labels, side) => {
        // a dimension line along x (across = false) or z (across = true), with ticks at pts and a label between each
        const P = (u, v) => (across ? [px(v), pz(u)] : [px(u), pz(v)]);
        g.beginPath(); g.moveTo(...P(pts[0], at)); g.lineTo(...P(pts[pts.length - 1], at)); g.stroke();
        for (const u of pts) {
          const [x, y] = P(u, at);
          g.save(); g.translate(x, y); g.rotate(-Math.PI / 4); g.fillRect(-14, -2, 28, 4); g.restore();
          g.beginPath(); g.moveTo(...P(u, at - 0.22 * side)); g.lineTo(...P(u, at + 0.22 * side)); g.stroke();
        }
        g.font = `700 ${labels.big ? 46 : 34}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let k = 0; k < pts.length - 1; k++) {
          const [x, y] = P((pts[k] + pts[k + 1]) / 2, at - 0.32 * side);
          g.save(); g.translate(x, y); if (across) g.rotate(-Math.PI / 2);
          g.fillText(labels[k], 0, 0); g.restore();
        }
      };
      const L = (arr, big) => Object.assign(arr, { big });
      run([2, 8], -1.75, false, L(['6.00 m'], true), 1);
      run([2, 4.8, 8], -0.8, false, L(['2.80', '3.20']), 1);
      run([0, 8.9], 0.25, true, L(['8.90 m'], true), 1);
      run([0, 4.5, 7.5, 8.9], 1.2, true, L(['4.50', '3.00', '1.40']), 1);
    }, false),
  }));
  dims.position.set(5, 0.004, 4.5);
  scene.add(dims);

  /* --- the ground floor's floors, room by room, and their labels --- */
  const floorMats = { concrete: [T.concrete, 2], tiles: [T.tiles, 1.2], bath: [T.bath, 0.6], planks: [T.planks, 1.6], porch: [T.tiles, 0.8], garden: [T.grass, 1.5], pavers: [T.pavers, 0.8] };
  const floors = ROOMS.map(([, , x0, x1, z0, z1, kind]) => {
    const [map, rep] = floorMats[kind];
    const m = new THREE.Mesh(plane(x0, x1, z0, z1, 0.012), new THREE.MeshStandardMaterial({ map: tiled(map, rep), roughness: kind === 'concrete' ? 0.9 : 0.45, transparent: true, opacity: 0 }));
    m.receiveShadow = true; m.renderOrder = 1;
    scene.add(m);
    return m;
  });
  // a label painted on the floor: the room's name and its size
  const floorLabels = ROOMS.filter(r => r[0] && r[1]).map(([name, size, , , , , , lx, lz, turn, wide]) => {
    const tex = canvasTexture(1024, 300, (g, w) => {
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.fillStyle = '#16181B'; g.font = `800 92px ${FONT}`;
      g.fillText(name.toUpperCase(), w / 2, 130, w - 20);
      g.fillStyle = '#7A5A1E'; g.font = `700 78px ${FONT}`;
      g.fillText(size, w / 2, 245, w - 20);
    }, false);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, wide * 300 / 1024).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false }));
    if (turn) m.rotation.y = Math.PI / 2;
    m.position.set(lx, 0.02, lz); m.renderOrder = 2;
    scene.add(m);
    return m;
  });

  /* --- the furniture, the doors and the stairs, from the plan --- */
  const pops = [];   // { obj, a, b }
  // in its colours from the start, in the white model, so the rooms read at once
  const plainMat = ({ real, map = null, rep = 1, rough = 0.9, metal = 0 }) => new THREE.MeshStandardMaterial({ color: real, map: tiled(map, rep), roughness: rough, metalness: metal });
  const fset = {
    woodLight: plainMat({ real: '#FFFFFF', map: T.planks, rep: 1.0, rough: 0.7 }),
    woodDark: plainMat({ real: '#B07A55', map: T.wood, rep: 0.8, rough: 0.7 }),
    tread: plainMat({ real: '#D9B48C', map: T.woodH, rep: 1.0, rough: 0.6 }),
    linen: plainMat({ real: '#F6F3EC', rough: 0.95 }),
    gold: plainMat({ real: '#C9A35E', rough: 0.85 }),
    fabric: plainMat({ real: '#77726B', rough: 0.95 }),
    rug: plainMat({ real: '#CFC4B2', rough: 1 }),
    stone: plainMat({ real: '#2F2F31', rough: 0.4 }),
    white: plainMat({ real: '#FAFAF8', rough: 0.35 }),
    steel: plainMat({ real: '#B9BCBF', rough: 0.35, metal: 0.6 }),
    black: plainMat({ real: '#151517', rough: 0.3 }),
  };
  // a group of pieces that pops up between a and b; y: the floor it stands on
  const piece = (geos, mat, a, b, y = 0) => {
    const g = new THREE.Group();
    for (const geo of geos) g.add(solid(geo, mat));
    g.position.y = y;
    pops.push({ obj: g, a, b });
    scene.add(g);
    return g;
  };
  // The doors, each hung at its hinge. The inside doors stand open the way the plan swings them, so they show from
  // above; the main door (D1) stays shut, dark walnut with a long steel pull, as on the Melvin.
  // hinge [x, z]; open: the way the leaf points, in degrees (0 along +x, 90 along -z); w: its width; lv: its floor
  const DOORS = [
    { name: 'D1', lv: 0, hinge: [4.805, 6.52], w: 0.86, open: -90, main: true },
    { name: 'D2 side', lv: 0, hinge: [2.17, 2.81], w: 0.66, open: 15 },
    { name: 'D3 T&B', lv: 0, hinge: [5.97, 0.22], w: 0.62, open: -8 },
    { name: 'D2 bedroom 1', lv: 1, hinge: [4.77, 1.47], w: 0.66, open: 172 },
    { name: 'D3 T&B', lv: 1, hinge: [5.95, 2.68], w: 0.6, open: -6 },
    { name: "D2 master's bedroom", lv: 1, hinge: [4.92, 4.25], w: 0.66, open: -84 },
  ];
  const doorWood = { main: plainMat({ real: '#3A2519', map: T.wood, rep: 0.9, rough: 0.45 }), groove: plainMat({ real: '#24170F', rough: 0.7 }), inner: plainMat({ real: '#B98A63', map: T.woodH, rep: 1.2, rough: 0.6 }) };
  const handle = plainMat({ real: '#C9CCCF', rough: 0.25, metal: 0.9 });
  for (const d of DOORS) {
    const pivot = new THREE.Group(), leaf = new THREE.Group();
    leaf.add(solid(box(0.02, d.w, 0, 2.06, -0.022, 0.022), d.main ? doorWood.main : doorWood.inner));
    if (d.main) {
      for (let y = 0.35; y < 2.0; y += 0.42) leaf.add(solid(box(0.08, d.w - 0.2, y, y + 0.02, -0.025, 0.025), doorWood.groove, { line: false }));   // grooves
      leaf.add(solid(merge([box(d.w - 0.13, d.w - 0.1, 0.6, 1.6, -0.08, -0.05), box(d.w - 0.13, d.w - 0.1, 0.6, 1.6, 0.05, 0.08),
        box(d.w - 0.125, d.w - 0.105, 0.68, 0.7, -0.05, 0.05), box(d.w - 0.125, d.w - 0.105, 1.5, 1.52, -0.05, 0.05)]), handle, { line: false }));   // the long pull
    } else leaf.add(solid(merge([box(d.w - 0.1, d.w - 0.07, 0.95, 1.1, -0.06, 0.06), box(d.w - 0.22, d.w - 0.07, 1.0, 1.03, -0.07, 0.07)]), handle, { line: false }));
    pivot.add(leaf);
    pivot.position.set(d.hinge[0], d.lv ? FL : 0, d.hinge[1]);
    pivot.rotation.y = d.open * Math.PI / 180;
    scene.add(pivot);
    pops.push({ obj: pivot, a: d.lv ? 3.42 : 2.36, b: d.lv ? 3.62 : 2.56 });
  }
  // a bed: frame, mattress, cover and pillows; the head at z0 (alongX: the head at x0)
  function bed(x0, x1, z0, z1, a, y, alongX = false) {
    // in the bed's own terms: p across it, q from the head to the foot
    const B = (p0, p1, y0, y1, q0, q1) => (alongX ? box(q0, q1, y0, y1, p0, p1) : box(p0, p1, y0, y1, q0, q1));
    const [p0, p1, q0, q1] = alongX ? [z0, z1, x0, x1] : [x0, x1, z0, z1];
    piece([B(p0, p1, 0, 0.32, q0, q1), B(p0, p1, 0, 1.0, q0, q0 + 0.08)], fset.woodLight, a, a + 0.2, y);
    piece([B(p0 + 0.04, p1 - 0.04, 0.32, 0.52, q0 + 0.1, q1 - 0.04)], fset.linen, a + 0.03, a + 0.23, y);
    piece([B(p0 + 0.02, p1 - 0.02, 0.5, 0.56, q0 + (q1 - q0) * 0.45, q1 - 0.02)], fset.gold, a + 0.06, a + 0.26, y);
    const pw = (p1 - p0 - 0.3) / 2;
    piece(p1 - p0 > 1.2 ? [B(p0 + 0.1, p0 + 0.1 + pw, 0.52, 0.66, q0 + 0.14, q0 + 0.5), B(p1 - 0.1 - pw, p1 - 0.1, 0.52, 0.66, q0 + 0.14, q0 + 0.5)]
      : [B(p0 + 0.12, p1 - 0.12, 0.52, 0.66, q0 + 0.14, q0 + 0.5)], fset.white, a + 0.08, a + 0.28, y);
  }
  // the ground floor
  // the kitchen: the counter along grid B and along its front wall, the stove on it, the tall cabinet at its end
  piece([box(2.15, 2.75, 0, 0.86, 2.95, 4.38), box(2.75, 4.36, 0, 0.86, 3.78, 4.38)], fset.white, 2.62, 2.82);
  piece([box(2.15, 2.77, 0.86, 0.9, 2.93, 4.38), box(2.77, 4.36, 0.86, 0.9, 3.76, 4.38)], fset.stone, 2.66, 2.86);
  piece([box(2.85, 3.4, 0.9, 0.93, 3.85, 4.3)], fset.black, 2.68, 2.88);
  piece([box(4.36, 4.86, 0, 2.0, 2.98, 4.36)], fset.woodDark, 2.64, 2.84);
  // the dining room: a table and four chairs
  piece([box(6.1, 7.0, 0.72, 0.76, 2.15, 3.05), box(6.15, 6.2, 0, 0.72, 2.2, 2.25), box(6.9, 6.95, 0, 0.72, 2.2, 2.25), box(6.15, 6.2, 0, 0.72, 2.95, 3.0), box(6.9, 6.95, 0, 0.72, 2.95, 3.0)], fset.woodDark, 2.6, 2.8);
  piece([box(6.35, 6.75, 0, 0.45, 1.75, 2.07), box(6.35, 6.75, 0, 0.9, 1.75, 1.81), box(6.35, 6.75, 0, 0.45, 3.13, 3.45), box(6.35, 6.75, 0, 0.9, 3.39, 3.45),
    box(5.7, 6.02, 0, 0.45, 2.4, 2.8), box(5.7, 5.76, 0, 0.9, 2.4, 2.8), box(7.08, 7.4, 0, 0.45, 2.4, 2.8), box(7.34, 7.4, 0, 0.9, 2.4, 2.8)], fset.gold, 2.64, 2.84);
  // the living room: the sofa against the front wall, a rug, the coffee table, a side table, the TV on its console
  // against grid C
  piece([box(5.95, 7.3, 0, 0.42, 6.7, 7.35), box(5.95, 7.3, 0, 0.82, 7.15, 7.35), box(5.95, 6.13, 0, 0.62, 6.7, 7.35), box(7.12, 7.3, 0, 0.62, 6.7, 7.35)], fset.fabric, 2.55, 2.75);
  piece([box(5.6, 7.6, 0, 0.012, 5.4, 7.0)], fset.rug, 2.5, 2.6);
  piece([box(6.25, 7.0, 0, 0.4, 5.75, 6.25)], fset.woodDark, 2.6, 2.8);
  piece([box(4.9, 5.32, 0, 0.5, 4.95, 6.1), box(7.38, 7.85, 0, 0.6, 6.75, 7.3)], fset.woodDark, 2.6, 2.8);
  piece([box(5.0, 5.04, 0.62, 1.2, 5.05, 6.0)], fset.black, 2.62, 2.82);
  // the toilet and bath: the toilet against the back wall, the lavatory on its front wall
  piece([box(6.72, 7.08, 0, 0.8, EXT, 0.35), box(6.74, 7.06, 0, 0.42, 0.35, 0.8), box(6.1, 6.6, 0.62, 0.8, 0.75, 1.15), box(6.27, 6.43, 0, 0.62, 0.92, 1.15)], fset.white, 2.66, 2.86);
  // the stairs: step 1, the four winders fanning round the corner, then the straight run (solid down to the floor
  // until it passes over the toilet and bath), and the handrail on its open side
  {
    const steps = [], steel = [];
    const top = k => k * RISE;
    steps.push(box(2.0 + EXT, RUN_X, 0, top(1), 1.2, 1.45));
    const [px, pz] = PIVOT, X0 = 2.0 + EXT, Z0 = STAIR_Z0;
    const edge = a => { const dx = Math.cos(a), dz = Math.sin(a), t = Math.min((px - X0) / Math.max(1e-6, -dx), (pz - Z0) / Math.max(1e-6, -dz)); return [px + dx * t, pz + dz * t]; };
    const corner = Math.atan2(Z0 - pz, X0 - px) + Math.PI * 2;
    for (let k = 0; k < 4; k++) {
      const a0 = Math.PI + k * Math.PI / 8, a1 = a0 + Math.PI / 8, pts = [[px, pz], edge(a0)];
      if (corner > a0 && corner < a1) pts.push([X0, Z0]);
      pts.push(edge(a1));
      steps.push(slab(pts, [], 0, top(k + 2)));
    }
    for (let k = 6; k <= 17; k++) { const x0 = RUN_X + (k - 6) * TREAD; steps.push(box(x0, x0 + TREAD, k >= 14 ? top(k) - 0.25 : 0, top(k), STAIR_Z0, STAIR_Z1)); }
    steel.push(bar([RUN_X, top(6) + 0.9, STAIR_Z1 - 0.03], [RUN_X + 12 * TREAD, top(17) + 0.9, STAIR_Z1 - 0.03], 0.04));
    for (let k = 6; k <= 17; k += 3) { const x = RUN_X + (k - 5.5) * TREAD; steel.push(box(x - 0.02, x + 0.02, top(k), top(k) + 0.9, STAIR_Z1 - 0.05, STAIR_Z1 - 0.01)); }
    piece(steps, fset.tread, 2.3, 2.55);
    piece(steel, fset.black, 2.45, 2.65);
  }
  // the second floor
  bed(2.2, 3.05, 1.75, 3.45, 3.5, FL);                     // bedroom 1: a single bed along grid B
  piece([box(3.2, 4.0, 0, 0.75, 1.33, 1.62)], fset.woodDark, 3.55, 3.75, FL);   // its desk
  bed(6.4, 7.8, 4.3, 6.3, 3.48, FL);                       // the master's bedroom
  piece([box(5.95, 6.32, 0, 0.55, 4.3, 4.68)], fset.woodDark, 3.56, 3.76, FL);
  piece([box(4.88, 5.3, 0, 2.0, 5.05, 6.65)], fset.woodDark, 3.6, 3.82, FL);   // the wardrobe
  piece([box(6.6, 6.96, 0, 0.8, 3.8, 4.15), box(6.62, 6.94, 0, 0.42, 3.35, 3.8), box(6.0, 6.45, 0.62, 0.8, 3.75, 4.15), box(6.16, 6.3, 0, 0.62, 3.95, 4.15)], fset.white, 3.6, 3.8, FL);
  // the rail along the stairs' opening, on the hall
  piece([box(4.87, 6.98, 0.9, 0.95, 1.2, 1.24), box(4.87, 4.91, 0, 0.95, 1.2, 1.24), box(5.9, 5.94, 0, 0.95, 1.2, 1.24), box(6.94, 6.98, 0, 0.95, 1.2, 1.24)], fset.black, 3.6, 3.8, FL);

  /* --- the second floor's deck, the roofs, the balcony, the gate and the fence --- */
  const outside = new THREE.Group();
  scene.add(outside);
  const R = {
    deck: finish({ real: '#F4ECDF', map: T.plaster, rep: 2, normal: N.plaster, nscale: 0.5 }),
    roof: finish({ real: '#9A6C4E', map: T.ribs, rep: 1, normal: N.ribs, nscale: 1, rough: 0.42, metal: 0.35 }),   // pre-painted brown sheets
    fascia: finish({ real: '#F6EDDD', map: T.plaster, rep: 2, normal: N.plaster, nscale: 0.5, rough: 0.8 }),
    cap: finish({ real: '#4A3122', white: '#E4E4E0', rough: 0.55, metal: 0.1 }),
    soffit: finish({ real: '#FBF6EC', map: T.plaster, rep: 2, rough: 0.85 }),
    brown: F0.brown,
    choco: finish({ real: '#5A3B29', map: T.plaster, rep: 2, normal: N.plaster, nscale: 0.6, rough: 0.6 }),
    post: finish({ real: '#5E3E2B', map: T.plaster, rep: 1.5, normal: N.plaster, nscale: 0.7, rough: 0.55 }),
    cream: finish({ real: '#EEE2C8', white: '#E8E8E4', rough: 0.35, metal: 0.25 }),
    panel: finish({ real: '#F0E5CD', white: '#E8E8E4', rough: 0.42, metal: 0.12 }),
    wall: F0.boundary,
  };
  const drops = [];   // { obj, a, b, base }
  const drop = (obj, a, b, parent = outside) => { drops.push({ obj, a, b, base: obj.position.y }); parent.add(obj); return obj; };
  const grows = [];   // { obj, a, b, axis }
  const grow = (obj, axis, a, b) => { grows.push({ obj, a, b, axis }); outside.add(obj); return obj; };
  // moves a group's origin to (x, y, z) without moving what it shows, so it grows from there
  const anchor = (g, x, y, z) => { const d = new THREE.Vector3(x, y, z); for (const c of g.children) c.position.sub(d); g.position.add(d); return g; };

  // the second floor's deck: the slab over the whole house, the carpark and the garden, with the stairs' opening; the
  // floors of the rooms above, and the dark brown edge of the balcony, as in the render
  const deck = new THREE.Group();
  deck.add(solid(slab([[2.0, 0], [8.0, 0], [8.0, 8.9], [2.0, 8.9]], [[[2.0 + EXT, EXT], [6.98, EXT], [6.98, 1.2], [2.0 + EXT, 1.2]]], H, FL), R.deck));
  for (const [x0, x1, z0, z1, kind] of ROOMS2) {
    const [map, rep] = floorMats[kind];
    const m = new THREE.Mesh(plane(x0, x1, z0, z1, FL + 0.012), new THREE.MeshStandardMaterial({ map: tiled(map, rep), roughness: kind === 'planks' ? 0.8 : 0.45 }));
    m.receiveShadow = true;
    deck.add(m);
  }
  deck.add(solid(merge([
    box(1.94, 8.06, H - 0.1, FL + 0.06, 8.9, 8.96),
    box(1.94, 2.0, H - 0.1, FL + 0.06, 5.47, 8.96), box(8.0, 8.06, H - 0.1, FL + 0.06, 7.55, 8.96),
  ]), R.choco, { line: false }));
  drop(deck, 3.0, 3.28, scene);

  // The roofs, from the roof plan: long-span sheets on a low slope down to a gutter at the back (grid 1), as the plan's
  // arrow shows. The main roof covers the house and runs out over the master's balcony and part of bedroom 1's; over
  // the rest of bedroom 1 a lower roof, a step down, as in the render. Each is a thin roof on a cream fascia: the brown
  // sheets show as a dark line along its top, and its underside, out past the walls, carries the downlights.
  const top = H + FL;
  const roof = new THREE.Group();
  // a block over [x0, x1] by [z0, z1], from yb up to a top that slopes as sy(z); thick: a sheet that thick on the slope
  const sloped = (x0, x1, z0, z1, yb, sy, thick = 0) => {
    const g = box(x0, x1, 0, 1, z0, z1), q = g.attributes.position;
    for (let i = 0; i < q.count; i++) { const up = q.getY(i) > 0.5, y = sy(q.getZ(i)); q.setY(i, thick ? y + (up ? thick : 0) : (up ? y : yb)); }
    g.computeVertexNormals();
    return worldUV(g);
  };
  // [x0, x1, z0, z1, the top at the back, the top at the front]
  for (const [x0, x1, z0, z1, yB, yF] of [[3.88, 8.12, -0.12, 8.4, top + 0.15, top + 0.55], [1.88, 3.88, -0.12, 5.95, top + 0.04, top + 0.22]]) {
    const sy = z => yB + (yF - yB) * (z - z0) / (z1 - z0);
    roof.add(solid(sloped(x0, x1, z0, z1, top - 0.12, sy), R.fascia));
    roof.add(solid(sloped(x0 - 0.05, x1 + 0.05, z0 - 0.03, z1 + 0.06, 0, sy, 0.05), R.roof, { line: false }));
    roof.add(solid(box(x0 - 0.05, x1 + 0.05, yB - 0.2, yB - 0.03, z0 - 0.22, z0 - 0.05), R.cap, { line: false }));   // the gutter
  }
  roof.add(solid(merge([bar([8.02, top + 0.0, -0.2], [8.02, 0.05, -0.2], 0.08), bar([1.94, top - 0.1, -0.2], [1.94, 0.05, -0.2], 0.08)]), R.cap, { line: false }));   // the downpipes
  drop(roof, 4.25, 4.6);
  // the downlights, as in the render: in the eaves over the balcony and over bedroom 1's glass, under the balcony
  // before the living room's window, and in the carpark's ceiling.
  // [x, y, z, reach, lean]: lean moves the spot's aim towards the wall behind it (negative z), so it washes the wall
  const lights = [[5.45, top - 0.125, 8.0, 4.2, -0.4], [6.5, top - 0.125, 8.0, 4.2, -0.4], [7.55, top - 0.125, 8.0, 4.2, -0.4], [4.3, top - 0.125, 6.6, 4.2, -0.2],
    [2.9, top - 0.125, 5.68, 4.0, -0.3], [5.6, H - 0.045, 7.85, 3.6, -0.3], [6.95, H - 0.045, 7.85, 3.6, -0.3], [3.4, H - 0.045, 5.9, 3.6, 0], [3.4, H - 0.045, 8.1, 3.6, 0]];

  // the balcony's railing: posts, a top rail and horizontal bars, painted cream as in the render
  const rail = new THREE.Group();
  {
    const g = [];
    const run = (p, q) => {   // a run from p to q, [x, z]
      const [x0, z0] = p, [x1, z1] = q, len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 1.1));
      for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; g.push(box(x - 0.03, x + 0.03, FL, FL + 1.05, z - 0.03, z + 0.03)); }
      g.push(bar([x0, FL + 1.05, z0], [x1, FL + 1.05, z1], 0.06));
      for (let y = FL + 0.2; y < FL + 1.0; y += 0.16) g.push(bar([x0, y, z0], [x1, y, z1], 0.02));
    };
    run([2.06, 5.52], [2.06, 8.84]); run([2.06, 8.84], [7.94, 8.84]); run([7.94, 8.84], [7.94, 7.6]);
    rail.add(solid(merge(g), R.cream, { line: false }));
  }
  grow(anchor(rail, 2.06, FL, 8.84), 'y', 4.4, 4.6);

  // the fence on grid 4, as in the render: dark brown posts with caps, the carpark's double gate in cream with the
  // diamonds, and low cream walls with a dark coping and a cream railing of upright bars
  const FZ = 8.98;   // the gate's line
  const gateLeaf = (x0, x1) => {
    const fr = [], pn = [];
    const v = (x, y0, y1) => fr.push(box(x - 0.025, x + 0.025, y0, y1, FZ - 0.025, FZ + 0.025));
    const hz = (y, t = 0.045) => fr.push(box(x0, x1, y - t / 2, y + t / 2, FZ - 0.025, FZ + 0.025));
    v(x0 + 0.025, 0.05, 1.86); v(x1 - 0.025, 0.05, 1.86);
    for (const y of [0.07, 0.27, 1.17, 1.24, 1.84]) hz(y);
    for (let x = x0 + 0.1; x < x1 - 0.06; x += 0.1) fr.push(box(x - 0.01, x + 0.01, 0.09, 0.25, FZ - 0.01, FZ + 0.01));   // the grille at the foot
    pn.push(box(x0 + 0.04, x1 - 0.04, 0.29, 1.15, FZ - 0.014, FZ + 0.014));                                                 // the sheet
    for (const y of [1.36, 1.72]) hz(y, 0.02);
    const cx = (x0 + x1) / 2, cy = 1.54, r = 0.16;
    for (const dx of [-0.32, 0, 0.32]) {
      const pts = [[cx + dx - r, cy], [cx + dx, cy + r], [cx + dx + r, cy], [cx + dx, cy - r]];
      for (let k = 0; k < 4; k++) { const [a, b] = [pts[k], pts[(k + 1) % 4]]; fr.push(bar([a[0], a[1], FZ], [b[0], b[1], FZ], 0.018)); }
    }
    const g = new THREE.Group();
    g.add(solid(merge(fr), R.cream, { line: false }), solid(merge(pn), R.panel));
    return g;
  };
  [[2.25, 3.49], [3.49, 4.73]].forEach(([x0, x1], i) => grow(anchor(gateLeaf(x0, x1), x0, 0, FZ), 'x', 4.55 + i * 0.03, 4.75 + i * 0.03));
  const posts = new THREE.Group();
  for (const [a, b] of [[-0.05, 0.3], [1.9, 2.25], [4.73, 5.08], [6.22, 6.52], [7.65, 8.0]]) {
    posts.add(solid(box(a, b, 0, 1.9, FZ - 0.17, FZ + 0.17), R.post));
    posts.add(solid(box(a - 0.03, b + 0.03, 1.9, 1.98, FZ - 0.2, FZ + 0.2), R.cap, { line: false }));
  }
  grow(posts, 'y', 4.48, 4.66);
  const fence = new THREE.Group(), lowWalls = [[0.3, 1.9], [5.08, 6.22], [6.52, 7.65]];
  fence.add(solid(merge(lowWalls.map(([a, b]) => box(a, b, 0, 1.0, FZ - 0.09, FZ + 0.09))), R.wall));
  fence.add(solid(merge(lowWalls.map(([a, b]) => box(a, b, 1.0, 1.05, FZ - 0.11, FZ + 0.11))), R.choco, { line: false }));
  {
    const g = [];
    for (const [a, b] of lowWalls) {
      g.push(bar([a, 1.62, FZ], [b, 1.62, FZ], 0.045), bar([a, 1.14, FZ], [b, 1.14, FZ], 0.03));
      for (let x = a + 0.09; x < b - 0.04; x += 0.11) g.push(box(x - 0.012, x + 0.012, 1.05, 1.62, FZ - 0.012, FZ + 0.012));
    }
    fence.add(solid(merge(g), R.cream, { line: false }));
  }
  grow(anchor(fence, 0.3, 0, FZ), 'x', 4.52, 4.7);
  // the garden lights, low among the planting, as in the render
  const postLamps = [[1.5, 0.08, 8.6], [5.4, 0.08, 8.6], [7.4, 0.08, 8.6], [0.1, 0.08, 9.35], [8.4, 0.08, 9.35]];

  // the lamps: the downlights' discs and the lanterns on the posts, and the light they give in the last chapter
  const lampMat = new THREE.MeshBasicMaterial({ color: '#E9E7E1' });
  const LAMP_OFF = new THREE.Color('#E9E7E1'), LAMP_ON = new THREE.Color('#FFE2A8');
  const lampGeos = lights.map(([x, y, z]) => new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16).translate(x, y, z));
  for (const [x, y, z] of postLamps) lampGeos.push(box(x - 0.07, x + 0.07, y - 0.07, y + 0.08, z - 0.07, z + 0.07));
  const lamps = new THREE.Mesh(merge(lampGeos), lampMat);
  outside.add(lamps);
  // The downlights are spot lights pointing down, with their own shadows when they are on, so they light the walls,
  // the balcony and the carpark below them and nothing behind a wall. The lanterns get a small glow.
  const spots = lights.map(([x, y, z, reach, lean]) => {
    const l = new THREE.SpotLight('#FFC27E', 0, reach, 0.95, 0.75, 2);
    l.position.set(x, y - 0.03, z); l.target.position.set(x, y - 3, z + lean);
    l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.0008; l.shadow.camera.near = 0.1;
    scene.add(l, l.target);
    return l;
  });
  const glowTex = canvasTexture(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,220,160,.9)'); gr.addColorStop(0.3, 'rgba(255,200,130,.3)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, false);
  const glows = postLamps.map(([x, y, z]) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.set(x, y + 0.05, z); s.scale.set(0.7, 0.7, 1); s.renderOrder = 5;
    scene.add(s);
    return s;
  });
  // and the light the lanterns throw on their posts, the gates and the pavement
  const lanterns = postLamps.map(([x, y, z]) => {
    const l = new THREE.PointLight('#FFBE78', 0, 2.2, 2);
    l.position.set(x, y + 0.12, z); scene.add(l);
    return l;
  });

  /* --- the site: the street, the open strip and the neighbouring lawns, the trees and the planting --- */
  const site = [], siteMeshes = [];
  const fade = (map, rep, opts = {}) => {
    const m = new THREE.MeshStandardMaterial({ map: tiled(map, rep), transparent: true, opacity: 0, roughness: 0.95, ...opts });
    site.push(m);
    return m;
  };
  const surface = (x0, x1, z0, z1, mat, y, order) => {
    const m = new THREE.Mesh(plane(x0, x1, z0, z1, y), mat);
    m.receiveShadow = true; m.renderOrder = order;
    scene.add(m); siteMeshes.push(m);
    return m;
  };
  const lawn = fade(T.grass, 1.5);
  surface(-7, 2.0, -5, 9.7, lawn, 0.004, 0);
  surface(8.0, 15, -5, 9.7, lawn, 0.004, 0);
  surface(2.0, 8.0, -5, 0, lawn, 0.004, 0);
  surface(4.73, 8.0, 8.9, 9.7, lawn, 0.004, 0);
  const walkMat = fade(T.concrete, 1.6, { color: '#E7E4DD' }), roadMat = fade(T.asphalt, 3), curbMat = fade(T.concrete, 1, { color: '#C9C6BE' });
  surface(-7, 15, 9.7, 11.2, walkMat, 0.006, 0);                                          // the sidewalk
  surface(2.0, 4.73, 8.9, 9.7, fade(T.pavers, 0.8, { normalMap: tiled(N.pavers, 0.8) }), 0.009, 1);
  surface(2.0, 4.73, 9.7, 11.2, fade(T.concrete, 2, { color: '#D8D4CC' }), 0.009, 1);                          // the driveway
  surface(-12, 20, 11.2, 32, roadMat, 0.005, 0);                                          // the road
  const wet = [roadMat, walkMat];   // they shine at dusk, as after rain in the render
  const curb = new THREE.Mesh(box(-7, 15, 0, 0.12, 11.1, 11.25), curbMat);
  curb.castShadow = curb.receiveShadow = true; curb.renderOrder = 1; scene.add(curb); siteMeshes.push(curb);
  for (let x = -6; x < 15; x += 4) surface(x, x + 2, 15.2, 15.32, fade(null, 1, { color: '#F1F0EA' }), 0.009, 1);

  // Beyond the lot, in the last chapter only: the lawns, the sidewalk and the road run on to the horizon, under the sky
  const far = [], farMeshes = [];
  const farFade = (map, rep, opts = {}) => { const m = new THREE.MeshStandardMaterial({ map: tiled(map, rep), transparent: true, opacity: 0, roughness: 0.95, ...opts }); far.push(m); return m; };
  const farSurface = (x0, x1, z0, z1, mat, y) => { const m = new THREE.Mesh(plane(x0, x1, z0, z1, y), mat); m.receiveShadow = true; scene.add(m); farMeshes.push(m); };
  const farLawn = farFade(T.grass, 1.5), farWalk = farFade(T.concrete, 1.6, { color: '#E7E4DD' }), farRoad = farFade(T.asphalt, 3);
  wet.push(farRoad);
  farSurface(-250, -7, -250, 9.7, farLawn, 0.004); farSurface(15, 250, -250, 9.7, farLawn, 0.004); farSurface(-7, 15, -250, -5, farLawn, 0.004);
  farSurface(-250, -7, 9.7, 11.2, farWalk, 0.006); farSurface(15, 250, 9.7, 11.2, farWalk, 0.006);
  farSurface(-250, -12, 11.2, 32, farRoad, 0.005); farSurface(20, 250, 11.2, 32, farRoad, 0.005);
  farSurface(-250, 250, 32, 34, farWalk, 0.006); farSurface(-250, 250, 34, 250, farLawn, 0.004);

  // trees: a trunk and branches, and a crown of leaf cards in clumps
  const leafMat = new THREE.MeshStandardMaterial({ map: T.leaves, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8, vertexColors: true });
  const leafDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: T.leaves, alphaTest: 0.5, side: THREE.DoubleSide });
  const bark = finish({ real: '#6A5444', map: T.dark, rep: 0.6, normal: N.plaster, nscale: 1.5, rough: 0.95 });
  // leaf cards scattered in clumps [x, y, z, radius]; each card's normal points out of the crown from `centre`, and the
  // cards deep inside are darker, so the crown shades like a mass of leaves
  function cards(r, clumps, per, size, centre, reach) {
    const pos = [], nor = [], uv = [], col = [];
    const q = new THREE.Quaternion(), e = new THREE.Euler(), up = new THREE.Vector3(0, 1, 0);
    for (const [cx, cy, cz, cr] of clumps) for (let k = 0; k < per; k++) {
      const u = r() * Math.PI * 2, w = Math.acos(2 * r() - 1), d = Math.cbrt(r()) * cr;
      const p = new THREE.Vector3(cx + d * Math.sin(w) * Math.cos(u), cy + d * Math.cos(w) * 0.8, cz + d * Math.sin(w) * Math.sin(u));
      e.set(r() * Math.PI * 2, r() * Math.PI * 2, r() * Math.PI * 2); q.setFromEuler(e);
      const s = size * (0.7 + r() * 0.6) / 2;
      const corner = ([a, b]) => new THREE.Vector3(a * s, b * s, 0).applyQuaternion(q).add(p);
      const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(corner), us = [[0, 0], [1, 0], [1, 1], [0, 1]];
      const n = p.clone().sub(centre).normalize().multiplyScalar(0.85).addScaledVector(up, 0.35).normalize();
      const depth = clamp01(p.distanceTo(centre) / reach), v = (0.5 + 0.5 * depth) * (0.85 + r() * 0.3);
      const tint = [v * (0.95 + r() * 0.1), v, v * (0.85 + r() * 0.15)];
      for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(cs[i].x, cs[i].y, cs[i].z); nor.push(n.x, n.y, n.z); uv.push(...us[i]); col.push(...tint); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
  }
  const leafy = geo => { const m = new THREE.Mesh(geo, leafMat); m.customDepthMaterial = leafDepth; m.castShadow = m.receiveShadow = true; return m; };
  const trees = [];
  const tree = (x, z, s, a) => {
    const g = new THREE.Group(), r = rng(Math.round(x * 100 + z * 7) + 3);
    const trunkH = 2.5 * s, parts = [new THREE.CylinderGeometry(0.09 * s, 0.18 * s, trunkH, 12).translate(0, trunkH / 2, 0)];
    const clumps = [[0, 4.3 * s, 0, 1.25 * s]];
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2 + r() * 0.8, rr = (0.9 + r() * 0.8) * s, cy = (3.1 + r() * 1.5) * s;
      const cx = Math.cos(ang) * rr, cz = Math.sin(ang) * rr;
      clumps.push([cx, cy, cz, (0.85 + r() * 0.5) * s]);
      parts.push(bar([0, trunkH * 0.82, 0], [cx * 0.75, cy - 0.35 * s, cz * 0.75], 0.07 * s));
    }
    const wood = new THREE.Mesh(merge(parts), bark);
    wood.castShadow = wood.receiveShadow = true;
    g.add(wood, leafy(cards(r, clumps, 150, 0.8 * s, new THREE.Vector3(0, 3.9 * s, 0), 2.4 * s)));
    g.position.set(x, 0, z);
    trees.push({ obj: g, a, b: a + 0.25 });
    scene.add(g);
  };
  tree(-2.2, 1.0, 1.25, 4.6); tree(10.6, 0.4, 1.3, 4.64); tree(11.0, 6.0, 1.0, 4.68); tree(-3.4, 3.4, 0.95, 4.66); tree(0.9, -2.6, 1.15, 4.62);
  tree(4.6, -3.4, 1.4, 4.63); tree(8.4, -2.9, 1.25, 4.65); tree(-4.6, -1.8, 1.3, 4.61); tree(13.2, 3.0, 1.15, 4.67);
  for (const [x, z, sc] of [[-6.5, -4.5, 1.4], [-2.5, -6.2, 1.5], [1.8, -7.4, 1.35], [6.0, -7.0, 1.55], [10.2, -6.4, 1.4], [14.2, -4.0, 1.5], [-7.6, 1.5, 1.3],
    [-7.0, 6.2, 1.2], [15.6, 1.5, 1.35], [15.2, 6.6, 1.2], [-1.0, -10.8, 1.6], [4.0, -11.4, 1.7], [9.0, -10.8, 1.6], [-5.5, -9.5, 1.5], [13.5, -9.0, 1.5], [18.0, 3.0, 1.45], [17.6, -2.2, 1.5], [19.0, 8.2, 1.3], [-9.2, -3.0, 1.4], [-10.0, 4.0, 1.3], [21.0, -6.0, 1.6], [-12.0, -7.0, 1.6]]) tree(x, z, sc, 4.98 + ((x + 20) % 7) * 0.012);   // after the outside panel, so its words stay clear
  const frondTex = canvasTexture(128, 512, (g, w, h) => {
    const r = rng(41);
    for (let y = 10; y < h - 6; y += 6) {   // the leaflets, longest in the middle of the frond
      const t = y / h, len = (w / 2 - 6) * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.05)), 0.6);
      for (const sg of [-1, 1]) {
        const c = [[62, 98, 40], [74, 112, 46], [54, 88, 36], [88, 124, 54]][Math.floor(r() * 4)];
        g.strokeStyle = `rgb(${c})`; g.lineWidth = 2.5 + r() * 1.5;
        g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + sg * len * 0.5, y - len * 0.25, w / 2 + sg * len, y - len * 0.6 + r() * 6); g.stroke();
      }
    }
    g.strokeStyle = '#6E7A3A'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 4); g.stroke();   // the rib
  }, false);
  const frondMat = new THREE.MeshStandardMaterial({ map: frondTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75 });
  const frondDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: frondTex, alphaTest: 0.5, side: THREE.DoubleSide });
  // a coconut palm: a leaning trunk and a crown of arching fronds
  const palm = (x, z, sc, a) => {
    const g = new THREE.Group(), r = rng(Math.round(x * 31 + z * 17) + 5);
    const hgt = (5.5 + r() * 1.5) * sc, lx = (r() - 0.5) * 1.2 * sc, lz = (r() - 0.5) * 1.2 * sc;
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lx * 0.25, hgt * 0.45, lz * 0.25), new THREE.Vector3(lx, hgt, lz)]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.13 * sc, 8), bark);
    trunk.castShadow = trunk.receiveShadow = true;
    const fronds = [], n = 14;
    for (let k = 0; k < n; k++) {
      const L = (2.3 + r() * 0.9) * sc, W = 0.85 * sc, lift = 0.35 + r() * 0.7, droop = 0.5 + r() * 0.4;
      const pg = new THREE.PlaneGeometry(W, L, 2, 10).translate(0, L / 2, 0), q = pg.attributes.position;
      for (let i = 0; i < q.count; i++) { const px = q.getX(i), t = q.getY(i) / L; q.setXYZ(i, px, L * (t * Math.sin(lift) - droop * t * t) + Math.abs(px) * 0.3, L * t * Math.cos(lift)); }
      pg.computeVertexNormals();
      pg.rotateY((k / n) * Math.PI * 2 + r() * 0.4).translate(lx, hgt, lz);
      fronds.push(pg);
    }
    const crown = new THREE.Mesh(merge(fronds), frondMat);
    crown.customDepthMaterial = frondDepth; crown.castShadow = crown.receiveShadow = true;
    g.add(trunk, crown); g.position.set(x, 0, z);
    trees.push({ obj: g, a, b: a + 0.25 });
    scene.add(g);
  };
  for (const [x, z, sc] of [[-1.6, 2.2, 1.0], [12.2, -1.2, 1.1], [-4.8, -2.5, 1.15], [3.0, -4.6, 1.05], [9.4, -4.2, 1.0], [-5.2, 7.5, 0.95]]) palm(x, z, sc, 4.99 + x * 0.002);
  // shrubs along the fence and in the open strip: low domes of leaf cards
  for (const [x, z, s] of [[0.2, 9.35, 0.42], [1.3, 9.4, 0.36], [-0.7, 9.4, 0.45], [5.6, 9.35, 0.32], [7.0, 9.35, 0.36], [8.5, 9.35, 0.42], [5.3, 8.5, 0.3], [7.6, 8.5, 0.3], [1.6, 8.3, 0.4], [1.0, 3.2, 0.5], [1.2, 6.5, 0.45]]) {
    const g = new THREE.Group(), r = rng(Math.round(x * 1000 + z * 10));
    const m = leafy(cards(r, [[0, s * 0.7, 0, s], [s * 0.4, s * 0.55, s * 0.2, s * 0.7], [-s * 0.4, s * 0.5, -s * 0.1, s * 0.7]], 60, s * 0.7, new THREE.Vector3(0, s * 0.4, 0), s * 1.2));
    m.scale.y = 0.85;
    g.add(m); g.position.set(x, 0, z);
    trees.push({ obj: g, a: 4.62 + x * 0.01, b: 4.8 + x * 0.01 });
    scene.add(g);
  }
  // grass: blades over the lawns and the open strip, which grow with the street and the planting
  const grass = (() => {
    const blade = new THREE.BufferGeometry();
    blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.014, 0, 0, 0.014, 0, 0, 0, 1, 0], 3));
    blade.setAttribute('normal', new THREE.Float32BufferAttribute([0.2, 0.95, 0.2, -0.2, 0.95, 0.2, 0, 1, 0], 3));
    const areas = [[-7, 1.95, -5, 9.6], [8.05, 15, -5, 9.6], [2.0, 8.0, -5, -0.05], [5.1, 8.0, 9.08, 9.6], [4.95, 7.95, 7.6, 8.85]], per = 320, r = rng(21);
    const count = areas.reduce((n, [x0, x1, z0, z1]) => n + Math.round((x1 - x0) * (z1 - z0) * per), 0);
    const m = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85 }), count);
    const o = new THREE.Object3D(), c = new THREE.Color();
    let i = 0;
    for (const [x0, x1, z0, z1] of areas) for (let k = Math.round((x1 - x0) * (z1 - z0) * per); k > 0; k--) {
      o.position.set(x0 + r() * (x1 - x0), 0, z0 + r() * (z1 - z0));
      o.rotation.set((r() - 0.5) * 0.5, r() * Math.PI * 2, (r() - 0.5) * 0.5);
      o.scale.set(0.8 + r() * 0.6, 0.07 + r() * 0.11, 1);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      c.setRGB(0.16 + r() * 0.1, 0.3 + r() * 0.14, 0.09 + r() * 0.06); m.setColorAt(i, c);
      i++;
    }
    m.receiveShadow = true;
    scene.add(m);
    return m;
  })();
  // warm light in the rooms, seen through the windows in the last chapter. These lights cast no shadow, so they shine
  // through walls: each one's reach stops short of the outside faces that look towards it. [x, y, z, reach]
  const inside = [[6.4, 2.3, 5.9, 2.5], [6.4, 2.3, 2.8, 2.4], [3.4, 2.3, 3.0, 1.8], [6.4, FL + 2.3, 5.8, 2.3], [3.4, FL + 2.3, 3.6, 1.9]].map(([x, y, z, reach]) => {
    const l = new THREE.PointLight('#FFC68A', 0, reach, 2);
    l.position.set(x, y, z); scene.add(l);
    return l;
  });

  /* --- the labels that float over the rooms, chapter by chapter --- */
  const tag = (name, size, x, y, z) => {
    const tex = canvasTexture(640, 236, (g, w) => {
      const r = 44, bh = 176;
      g.fillStyle = 'rgba(16,17,19,.22)';
      g.beginPath(); g.roundRect(8, 12, w - 16, bh, r); g.fill();
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.roundRect(4, 4, w - 8, bh, r); g.fill();
      g.beginPath(); g.moveTo(w / 2 - 22, bh + 2); g.lineTo(w / 2, bh + 30); g.lineTo(w / 2 + 22, bh + 2); g.fill();   // the pointer
      g.fillStyle = '#C9A35E'; g.fillRect(36, 40, 8, bh - 72);   // the gold bar
      g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      g.fillStyle = '#121315'; g.font = `800 62px ${FONT}`; g.fillText(name, 66, 92, w - 96);
      g.fillStyle = '#7A5A1E'; g.font = `700 50px ${FONT}`; g.fillText(size, 66, 152, w - 96);
    }, false);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
    s.center.set(0.5, 0);
    s.position.set(x, y, z);
    s.renderOrder = 10;
    scene.add(s);
    return s;
  };
  const TAGS = {
    ground: [tag('Living room', '3.2 × 3.0 m', 6.4, 2.2, 6.0), tag('Dining room', '3.2 × 3.3 m', 6.5, 2.2, 2.9), tag('Kitchen', '2.8 × 3.3 m', 3.4, 2.2, 3.0), tag('T&B', '2.1 × 1.2 m', 7.3, 2.2, 0.6)],
    upstairs: [tag("Master's bedroom", '3.2 × 3.3 m', 6.4, FL + 2.2, 5.9), tag('Bedroom 1', '2.8 × 4.1 m', 3.4, FL + 2.2, 3.4), tag('T&B', '2.0 × 1.6 m', 6.9, FL + 2.2, 3.4)],
    outside: [tag('Carpark', '2.8 × 4.4 m', 3.4, 1.6, 7.6), tag('Balcony', '2.8 × 3.5 m', 3.4, FL + 1.3, 7.0), tag('Garden area', '3.2 × 1.4 m', 6.4, 1.4, 8.3)],
  };
  // a tag's size in the picture: the same share of the frame's height wherever the camera is
  const TAG_H = { desktop: 0.082, mobile: 0.052 };

  /* ---------- one frame ---------- */
  let keys = null, W = 1600, Hh = 900, layout = 'desktop', starts = [0, 0.17, 0.34, 0.51, 0.68, 0.85];
  function setup(l, w, h, chapterStarts) {
    layout = l; W = w; Hh = h; keys = track(CAMERA[l]); starts = chapterStarts;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
  }
  // scroll progress p (0 to 1) to story time (0 to 6): each chapter's range maps onto one unit
  function storyTime(p) {
    const b = [...starts, 1];
    let k = 0;
    while (k < 5 && p >= b[k + 1]) k++;
    return Math.min(6, k + (p - b[k]) / (b[k + 1] - b[k]));
  }

  function pose(s) {
    // the ground floor's plan is there, whole and with its dimensions, from the first frame; then the sheet becomes
    // the ground
    for (const m of plan) { m.visible = s < 2.7; m.material.opacity = 1 - smooth(seg(s, 2.2, 2.6)); }
    dims.material.opacity = 1 - smooth(seg(s, 1.0, 1.25));
    dims.visible = dims.material.opacity > 0;
    const pk = smooth(seg(s, 1.0, 1.7));
    outMat.uniforms.bg.value.copy(PAPER).lerp(BG_SRGB, pk);
    // the ground floor's floors, room by room, each with its label
    floors.forEach((m, i) => { const k = smooth(seg(s, 1.05 + i * 0.06, 1.3 + i * 0.06)); m.material.opacity = k; m.visible = k > 0; });
    floorLabels.forEach((m, i) => { const k = window4(s, 1.2 + i * 0.06, 1.42 + i * 0.06, 2.0, 2.2); m.material.opacity = k; m.visible = k > 0; });
    // the ground floor's walls rise, as a white model, and its furniture and stairs follow; then the second floor's
    // deck comes down on them, its walls rise, and its furniture follows
    uRise.value = seg(s, 2.05, 2.55);
    wallGroups[0].visible = uRise.value > 0;
    uRise2.value = seg(s, 3.2, 3.6);
    wallGroups[1].visible = uRise2.value > 0;
    for (const p of pops) { const k = easeOut(seg(s, p.a, p.b)); p.obj.visible = k > 0; p.obj.scale.y = Math.max(k, 1e-4); }
    // the labels over the rooms
    const tagOn = { ground: window4(s, 2.55, 2.7, 2.94, 3.02), upstairs: window4(s, 3.62, 3.76, 3.96, 4.06), outside: window4(s, 4.66, 4.8, 4.98, 5.08) };
    for (const [k, list] of Object.entries(TAGS)) list.forEach((t, i) => {
      const o = tagOn[k] * clamp01(tagOn[k] * 3 - i * 0.4);
      t.material.opacity = clamp01(o); t.visible = o > 0;
    });
    // the real finishes, the roofs, the railing, the gates and the fence, the street and the planting
    const ck = smooth(seg(s, 4.1, 4.6));
    uReal.value = ck;
    for (const m of edgeMats) { m.opacity = 0.5 * (1 - ck); m.visible = ck < 1; }
    for (const d of drops) { const k = easeOut(seg(s, d.a, d.b)); d.obj.visible = k > 0; d.obj.position.y = d.base + (1 - k) * 3; }
    for (const g of grows) { const k = easeOut(seg(s, g.a, g.b)); g.obj.visible = k > 0; g.obj.scale[g.axis] = Math.max(k, 1e-4); }
    lamps.visible = s > 4.78;   // the garden lights, once the planting is in
    const sk = smooth(seg(s, 4.3, 4.75));
    for (const m of site) m.opacity = sk;
    for (const m of siteMeshes) m.visible = sk > 0;
    grass.visible = sk > 0; grass.scale.y = Math.max(sk, 1e-4);
    for (const t of trees) { const k = easeOut(seg(s, t.a, t.b)); t.obj.visible = k > 0; t.obj.scale.setScalar(Math.max(k, 1e-4)); }
    // the blinds come down behind the glass with the real finishes
    blindMat.opacity = ck; blindMat.visible = ck > 0;
    // the last chapter: dusk, as in the developer's render. The sun goes down behind the house, the sky turns, and the
    // lights come on: the downlights wash the wood, the blinds glow, the lanterns light the posts, the street shines
    const gk = smooth(seg(s, 5.1, 5.8));
    outMat.uniforms.dusk.value = gk;
    sun.color.lerpColors(SUN_DAY, SUN_GOLD, gk);
    sun.intensity = 2.6 - 1.3 * gk;
    sunAt.lerpVectors(SUN_AT, SUN_LOW, gk);
    hemi.color.lerpColors(HEMI_DAY, HEMI_DUSK, gk);
    hemi.intensity = 0.55 + 0.3 * gk;
    sky.color.lerpColors(SKY_DAY, SKY_DUSK, gk);
    sky.intensity = 1.5 - 0.45 * gk;
    scene.environmentIntensity = 0.45 - 0.15 * gk;
    for (const l of inside) l.intensity = gk * 5;
    for (const l of spots) { l.intensity = gk * 11; l.visible = l.castShadow = gk > 0; }
    for (const l of lanterns) { l.intensity = gk * 3; l.visible = gk > 0; }
    for (const g of glows) { g.material.opacity = gk * 0.9; g.visible = gk > 0; }
    blindMat.emissiveIntensity = gk * 0.62;
    for (const f of F) f.glass.opacity = 0.5;
    for (const m of wet) m.roughness = 0.95 - 0.22 * gk;
    // and the ground and the street run on to the horizon, under the sky
    const hk = smooth(seg(s, 4.95, 5.55));
    outMat.uniforms.skyK.value = hk;
    for (const m of far) m.opacity = hk;
    for (const m of farMeshes) m.visible = hk > 0;
    scene.fog.color.lerpColors(FOG_BG, HORIZON, hk);
    scene.fog.color.lerp(FOG_DUSK, gk);
    scene.fog.near = 55 - 15 * hk; scene.fog.far = 140 + 120 * hk;
    lampMat.color.lerpColors(LAMP_OFF, LAMP_ON, gk);
  }

  function frame(i, n, at, passes = 24) {
    const p = n > 1 ? i / (n - 1) : 0, s = at ?? storyTime(p);
    pose(s);
    const c = keys(s), az = c.az * Math.PI / 180, el = Math.min(c.el, 89.6) * Math.PI / 180;
    camera.fov = c.fov;
    camera.position.set(c.tx + c.dist * Math.cos(el) * Math.sin(az), c.ty + c.dist * Math.sin(el), c.tz + c.dist * Math.cos(el) * Math.cos(az));
    camera.up.set(0, 1, 0);
    camera.lookAt(c.tx, c.ty, c.tz);
    camera.setViewOffset(W, Hh, -c.sx * W, c.sy * Hh, W, Hh);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // the clouds turn with the camera
    const hfov = 2 * Math.atan(Math.tan(c.fov * Math.PI / 360) * W / Hh) * 180 / Math.PI;
    outMat.uniforms.skyOff.value = -c.az / hfov; outMat.uniforms.aspect.value = W / Hh;
    // keep each floating label the same size in the picture
    const th = TAG_H[layout], k = 2 * Math.tan(camera.fov * Math.PI / 360);
    for (const list of Object.values(TAGS)) for (const t of list) {
      const d = camera.position.distanceTo(t.position), hgt = th * d * k;
      t.scale.set(hgt * 640 / 236, hgt, 1);
    }
    // the passes, summed in rtSum, then mapped to the screen over the background
    if (!rtOne || rtOne.width !== W || rtOne.height !== Hh) {
      rtOne?.dispose(); rtSum?.dispose();
      rtOne = new THREE.WebGLRenderTarget(W, Hh, { type: THREE.HalfFloatType, samples: 4 });
      rtSum = new THREE.WebGLRenderTarget(W, Hh, { type: THREE.FloatType });
    }
    const NP = Math.max(1, passes);
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(rtSum); renderer.clear();
    for (let k = 0; k < NP; k++) {
      const jx = NP > 1 ? halton(k + 1, 2) - 0.5 : 0, jy = NP > 1 ? halton(k + 1, 3) - 0.5 : 0;
      camera.setViewOffset(W, Hh, -c.sx * W + jx, c.sy * Hh + jy, W, Hh);
      camera.updateProjectionMatrix();
      // the sun moved across its disc, for soft shadows
      const a = halton(k + 1, 5) * Math.PI * 2, d = Math.sqrt(halton(k + 1, 7)) * (NP > 1 ? 0.9 : 0);
      sun.position.copy(CENTRE).add(sunAt).add(new THREE.Vector3(Math.cos(a) * d, 0, Math.sin(a) * d));
      // the sky's light from a point of the sky, more often high than low
      const u = NP > 1 ? halton(k + 1, 11) : 0.5, v = NP > 1 ? halton(k + 1, 13) : 0.6, r = Math.sqrt(v);
      sky.position.set(CENTRE.x + 30 * r * Math.cos(u * Math.PI * 2), 30 * Math.sqrt(1 - v) + 2, CENTRE.z + 30 * r * Math.sin(u * Math.PI * 2));
      renderer.setRenderTarget(rtOne); renderer.clear(); renderer.render(scene, camera);
      addMat.uniforms.tex.value = rtOne.texture; addMat.uniforms.weight.value = 1 / NP;
      renderer.setRenderTarget(rtSum); renderer.render(addScene, quadCam);
    }
    outMat.uniforms.tex.value = rtSum.texture;
    renderer.setRenderTarget(null); renderer.clear(); renderer.render(outScene, quadCam);
    return { s: +s.toFixed(3) };
  }
  return { setup, frame };
}
