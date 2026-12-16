// The Hera house model, from its floor plan to the finished house, for the scroll story on its page.
// Runs in a browser (index.html), driven frame by frame by render.mjs, which saves the frames the page scrubs through.
// See docs/hera-story.md. Made the same way as the Athena's (_build/athena/scene.js, docs/athena-story.md), with its own
// plan, its curved walls and arch, and the Hera's finishes.
//
// Units are metres. The plan is the architect's sheet A2 (HERA MODEL HOUSE FLOORPLAN.pdf): grid A to D across, grid 1
// (the back) to grid 6 (the gate). The lot is 8 by 15 metres. The house stands on the left boundary (grid A) and runs to
// grid C, leaving a side yard of 1.175 m on the right; the garage beside the living area runs on to the gate.
// x runs from grid A (the left, seen from the street) to grid D: B 3.475, C 6.825, D 8.0. z from grid 1 to grid 6
// (2 1.15, 3 4.275, 4 9.25, 5 12.15, 6 15.0), and on past it to the sidewalk and the road; y is up. The second floor
// stands at 3.0, the roof deck at 6.0.
// The walls, openings, stairs and furniture are traced by hand from the plan; the sizes in the labels are measured on
// it, wall centre to wall centre, rounded to 10 cm.
// The finishes follow the developer's render: white textured walls; a white block over the balcony with an arch lined
// in brick, a grey planter before it and a grey pier at its side; the master's corner curved and clad in brick, with
// two slim arched windows and a white curved parapet before it; a tall grey frame round the stairs' window and the
// roof; a black gate of slats with bands of oak, a white pier with the house number, and a car in the garage.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const BG = '#E4E4DF';
const H = 2.8;            // wall height
const FL2 = 6.0;         // the roof deck's level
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
      const x = r() * w, y = r() * h, rad = 30 + r() * 90, c = r() > 0.5 ? '150,140,125' : '255,255,250', a = 0.004 + r() * 0.008;
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
    speckle(g, w, h, r, 22000, 0.05, 1.2);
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
    g.fillStyle = '#4C6A38'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {   // patches of darker and lighter grass, drawn again across the edges so it tiles
      const x = r() * w, y = r() * h, rad = 40 + r() * 100, c = r() > 0.5 ? '58,84,42' : '98,118,70', a = 0.18 + r() * 0.2;
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
    for (let i = 0; i < 16000; i++) {   // blades
      const c = [[72, 98, 52], [88, 112, 62], [62, 86, 44], [104, 122, 72], [54, 76, 40]][Math.floor(r() * 5)];
      const x = r() * w, y = r() * h, l = 3 + r() * 6, an = (r() - 0.5) * 0.9;
      g.strokeStyle = `rgba(${c},.75)`; g.lineWidth = 0.8 + r();
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(an) * l, y - Math.cos(an) * l); g.stroke();
    }
  }),
  // asphalt: 3 m a tile
  asphalt: () => canvasTexture(512, 512, (g, w, h) => {
    const r = rng(8);
    g.fillStyle = '#48494C'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {   // patches, darker where the tyres run
      const x = r() * w, y = r() * h, rad = 50 + r() * 120, c = r() > 0.6 ? '40,40,40' : '120,118,112', a = 0.05 + r() * 0.08;
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
    for (let i = 0; i < 26000; i++) { const v = 50 + Math.floor(r() * 110); g.fillStyle = `rgba(${v},${v - 2},${v - 6},${0.25 + r() * 0.4})`; g.fillRect(r() * w, r() * h, 1 + r() * 2.2, 1 + r() * 2.2); }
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
      const c = [[40, 62, 34], [52, 78, 40], [66, 92, 48], [34, 54, 30], [78, 100, 54], [58, 74, 38], [46, 70, 46]][Math.floor(r() * 7)];
      g.save(); g.translate(x, y); g.rotate(r() * Math.PI * 2);
      g.fillStyle = `rgb(${c})`;
      g.beginPath(); g.ellipse(0, 0, s, s * 0.45, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(160,190,120,.12)'; g.lineWidth = 1;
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
  for (let x = 0; x < w; x++) { const v = Math.round(236 + 14 * Math.sin(x / w * Math.PI * 2 * 6)); g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.fillRect(x, 0, 1, h); }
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
// The Karla's own finishes, from its render.
// white marble slabs, 0.6 by 1.2 m, with grey veins that wander across them and a thin joint: 2.4 m a tile
TEX.marble = () => canvasTexture(1024, 1024, (g, w, h) => {
  const r = rng(51);
  g.fillStyle = '#F2F1EE'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) {   // soft clouds of grey and warm white
    const x = r() * w, y = r() * h, rad = 40 + r() * 140, c = r() > 0.5 ? '150,150,155' : '255,252,246', a = 0.05 + r() * 0.08;
    for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    }
  }
  // the veins: long wandering lines, each with fainter ones beside it, drawn again across the edges so it tiles
  for (let v = 0; v < 14; v++) {
    let x = r() * w, y = r() * h, a = (r() - 0.5) * 1.2 + (r() > 0.5 ? 0.6 : -0.6);
    const pts = [[x, y]];
    for (let k = 0; k < 60; k++) { a += (r() - 0.5) * 0.5; x += Math.cos(a) * 14; y += Math.sin(a) * 14; pts.push([x, y]); }
    const width = 0.6 + r() * 2.2, dark = 70 + r() * 60;
    for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h], [w, h], [-w, -h], [w, -h], [-w, h]]) {
      for (const [dw, al] of [[width * 3, 0.06], [width, 0.35 + r() * 0.25]]) {
        g.strokeStyle = `rgba(${dark},${dark},${dark + 6},${al})`; g.lineWidth = dw;
        g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px + ox, py + oy) : g.moveTo(px + ox, py + oy))); g.stroke();
      }
    }
  }
  speckle(g, w, h, r, 4000, 0.03, 1.5);
  g.fillStyle = 'rgba(150,148,144,.7)';   // the joints: 4 slabs across, 2 down
  for (let k = 0; k <= 4; k++) g.fillRect(k * w / 4 - 1, 0, 2, h);
  for (let k = 0; k <= 2; k++) g.fillRect(0, k * h / 2 - 1, w, 2);
}, true);
NORM.marble = () => normalTexture(512, 512, (g, w, h) => {
  g.fillStyle = '#303030';
  for (let k = 0; k <= 4; k++) g.fillRect(k * w / 4 - 1.5, 0, 3, h);
  for (let k = 0; k <= 2; k++) g.fillRect(0, k * h / 2 - 1.5, w, 3);
}, 3);
// mocha panels on the master's bedroom, 0.8 m square, each its own shade, with a dark groove between: 1.6 m a tile
TEX.mocha = () => canvasTexture(512, 512, (g, w, h) => {
  const r = rng(52);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const v = [[112, 88, 70], [106, 83, 66], [118, 93, 74], [109, 86, 68]][Math.floor(r() * 4)];
    const gr = g.createLinearGradient(0, j * h / 2, 0, (j + 1) * h / 2);
    gr.addColorStop(0, `rgb(${v.map(c => c + 4)})`); gr.addColorStop(1, `rgb(${v.map(c => c - 4)})`);
    g.fillStyle = gr; g.fillRect(i * w / 2, j * h / 2, w / 2, h / 2);
  }
  speckle(g, w, h, r, 9000, 0.05, 1.5);
  g.fillStyle = 'rgba(40,28,20,.85)';
  for (let k = 0; k <= 2; k++) { g.fillRect(k * w / 2 - 2, 0, 4, h); g.fillRect(0, k * h / 2 - 2, w, 4); }
});
NORM.mocha = () => normalTexture(512, 512, (g, w, h) => {
  bumps(g, w, h, 53, 2500, 1.2, 0.15);
  g.fillStyle = '#202020';
  for (let k = 0; k <= 2; k++) { g.fillRect(k * w / 2 - 3, 0, 6, h); g.fillRect(0, k * h / 2 - 3, w, 6); }
}, 3);

// grey stacked stone for the wall beside the main gate: long thin stones in rows: 1.2 m a tile
const stoneRows = (g, w, h, stone, gap) => {
  const r = rng(61);
  g.fillStyle = gap; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h;) {
    const rh = Math.min(h - y, 14 + Math.floor(r() * 22));
    for (let x = -r() * 80; x < w;) { const len = 40 + r() * 140; g.fillStyle = stone(r); g.fillRect(x + 1.5, y + 1.5, len - 3, rh - 3); x += len; }
    y += rh;
  }
};
TEX.stone = () => canvasTexture(512, 512, (g, w, h) => {
  stoneRows(g, w, h, r => { const v = 92 + Math.floor(r() * 70); return `rgb(${v},${v - 2},${v - 6})`; }, '#3A3937');
  speckle(g, w, h, rng(62), 8000, 0.08, 1.5);
});
NORM.stone = () => normalTexture(512, 512, (g, w, h) => stoneRows(g, w, h, r => { const v = 150 + Math.floor(r() * 30); return `rgb(${v},${v},${v})`; }, '#303030'), 3);

// Finishes first made for the Athena: fluted oak, large grey tiles, the sidewalk's pavers.
// fluted oak, light and warm: boards 0.15 m wide, each its own shade, each with six rounded flutes of 2.5 cm, a dark
// groove between them and long grain: 0.6 m a tile
TEX.fluted = () => canvasTexture(1024, 1024, (g, w, h) => {
  const r = rng(71), boards = 4, bw = w / boards, flutes = 6, fw = bw / flutes;
  for (let i = 0; i < boards; i++) {
    const base = [[196, 152, 106], [184, 140, 96], [204, 162, 114], [190, 146, 100]][Math.floor(r() * 4)];
    g.fillStyle = `rgb(${base})`; g.fillRect(i * bw, 0, bw, h);
    for (let k = 0; k < 8; k++) {   // broad streaks
      g.fillStyle = `rgba(${r() > 0.5 ? '226,186,136' : '140,96,58'},${0.06 + r() * 0.08})`;
      g.fillRect(i * bw + r() * bw, 0, 4 + r() * 14, h);
    }
    for (let k = 0; k < 46; k++) {   // grain
      const x = i * bw + r() * bw, d = (r() - 0.5) * 10;
      g.strokeStyle = `rgba(110,70,36,${0.06 + r() * 0.12})`; g.lineWidth = 0.6 + r() * 1.4;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + d, h * 0.33, x - d, h * 0.66, x + d * 0.4, h); g.stroke();
    }
    for (let f = 0; f < flutes; f++) {   // each flute: lit in the middle, shaded to its edges, a dark groove at its side
      const x = i * bw + f * fw, gr = g.createLinearGradient(x, 0, x + fw, 0);
      gr.addColorStop(0, 'rgba(60,34,14,.30)'); gr.addColorStop(0.3, 'rgba(255,236,200,.10)'); gr.addColorStop(0.55, 'rgba(255,236,200,.16)'); gr.addColorStop(1, 'rgba(60,34,14,.26)');
      g.fillStyle = gr; g.fillRect(x, 0, fw, h);
      g.fillStyle = 'rgba(52,28,12,.55)'; g.fillRect(x, 0, 2.5, h);
    }
    g.fillStyle = 'rgba(40,20,8,.7)'; g.fillRect(i * bw, 0, 4, h);   // the board's joint
  }
});
NORM.fluted = () => normalTexture(512, 512, (g, w, h) => {
  const n = 24, fw = w / n;
  for (let f = 0; f < n; f++) {
    const gr = g.createLinearGradient(f * fw, 0, (f + 1) * fw, 0);
    gr.addColorStop(0, '#303030'); gr.addColorStop(0.18, '#B0B0B0'); gr.addColorStop(0.5, '#E8E8E8'); gr.addColorStop(0.82, '#B0B0B0'); gr.addColorStop(1, '#303030');
    g.fillStyle = gr; g.fillRect(f * fw, 0, fw, h);
  }
}, 4);
// large-format grey porcelain, 0.6 by 1.2 m, with soft clouds and faint veins, for the walls either side of the gates:
// 2.4 m a tile (four across, two up)
TEX.slab = () => canvasTexture(1024, 1024, (g, w, h) => {
  const r = rng(72);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const v = 156 + Math.floor(r() * 18);
    g.fillStyle = `rgb(${v},${v},${v + 2})`; g.fillRect(i * w / 4, j * h / 2, w / 4, h / 2);
  }
  for (let i = 0; i < 60; i++) {
    const x = r() * w, y = r() * h, rad = 30 + r() * 110, c = r() > 0.5 ? '70,70,74' : '190,190,192', a = 0.04 + r() * 0.07;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let v = 0; v < 10; v++) {   // faint veins
    let x = r() * w, y = r() * h, a = r() * Math.PI * 2;
    g.strokeStyle = `rgba(${r() > 0.5 ? '205,205,208' : '60,60,64'},${0.1 + r() * 0.12})`; g.lineWidth = 0.6 + r() * 1.2;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 40; k++) { a += (r() - 0.5) * 0.6; x += Math.cos(a) * 12; y += Math.sin(a) * 12; g.lineTo(x, y); }
    g.stroke();
  }
  speckle(g, w, h, r, 9000, 0.05, 1.5);
  g.fillStyle = 'rgba(40,40,42,.8)';
  for (let k = 0; k <= 4; k++) g.fillRect(k * w / 4 - 1.5, 0, 3, h);
  for (let k = 0; k <= 2; k++) g.fillRect(0, k * h / 2 - 1.5, w, 3);
});
NORM.slab = () => normalTexture(512, 512, (g, w, h) => {
  bumps(g, w, h, 73, 1500, 1.2, 0.1);
  g.fillStyle = '#303030';
  for (let k = 0; k <= 4; k++) g.fillRect(k * w / 4 - 1.5, 0, 3, h);
  for (let k = 0; k <= 2; k++) g.fillRect(0, k * h / 2 - 1.5, w, 3);
}, 3);
// the sidewalk's grey concrete pavers, 0.4 by 0.4 m, each its own shade: 1.2 m a tile
TEX.walk = () => canvasTexture(512, 512, (g, w, h) => {
  const r = rng(74), n = 3, u = w / n;
  g.fillStyle = '#4A4845'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = 150 + Math.floor(r() * 26);
    g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; g.fillRect(i * u + 2, j * u + 2, u - 4, u - 4);
  }
  speckle(g, w, h, r, 12000, 0.08, 2);
});
NORM.walk = () => normalTexture(512, 512, (g, w, h) => {
  const u = w / 3; bumps(g, w, h, 75, 2500, 1.2, 0.15); g.fillStyle = '#303030';
  for (let k = 0; k <= 3; k++) { g.fillRect(k * u - 2, 0, 4, h); g.fillRect(0, k * u - 2, w, 4); }
}, 3);

// The Hera's own finishes, from its render.
// terracotta brick, 0.24 by 0.075 m, each its own shade, in stretcher bond with pale mortar: 1.2 m a tile
const brickRows = (g, w, h, colour, mortar) => {
  const r = rng(81), rows = 16, bh = h / rows, per = 5, bw = w / per;
  g.fillStyle = mortar; g.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) for (let i = -1; i <= per; i++) {
    const x = i * bw + (j % 2) * bw / 2;
    g.fillStyle = colour(r); g.fillRect(x + 3, j * bh + 3, bw - 6, bh - 6);
  }
};
TEX.brick = () => canvasTexture(1024, 1024, (g, w, h) => {
  brickRows(g, w, h, r => { const c = [[176, 92, 62], [164, 84, 56], [186, 104, 70], [150, 78, 52], [196, 114, 80], [140, 70, 48], [172, 98, 66]][Math.floor(r() * 7)]; return `rgb(${c})`; }, '#B3A89C');
  const r = rng(82);
  for (let i = 0; i < 40; i++) {   // soft patches of darker and lighter fired clay
    const x = r() * w, y = r() * h, rad = 30 + r() * 90, c = r() > 0.5 ? '90,40,20' : '230,170,120', a = 0.05 + r() * 0.07;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  speckle(g, w, h, r, 30000, 0.1, 2);
});
NORM.brick = () => normalTexture(512, 512, (g, w, h) => {
  brickRows(g, w, h, r => { const v = 170 + Math.floor(r() * 30); return `rgb(${v},${v},${v})`; }, '#303030');
  bumps(g, w, h, 83, 3000, 1.2, 0.2);
}, 3);
// grey stucco, rough and mottled, for the pier, the planter and the frame round the stairs' window: 2 m a tile
TEX.stucco = () => canvasTexture(512, 512, (g, w, h) => {
  const r = rng(84);
  g.fillStyle = '#958C86'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    const x = r() * w, y = r() * h, rad = 20 + r() * 80, c = r() > 0.5 ? '96,88,82' : '176,168,162', a = 0.025 + r() * 0.04;
    for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    }
  }
  speckle(g, w, h, r, 40000, 0.12, 1.1);
});
NORM.stucco = () => normalTexture(512, 512, (g, w, h) => bumps(g, w, h, 85, 9000, 1.5, 0.35), 3);

/* ---------- materials ---------- */
// Each piece of the house has its colour in the white model and its real finish. uReal (0 to 1) mixes from the one
// to the other. Walls also rise out of their plan, each a little after the ones behind it: the ground floor's with
// uRise, the second floor's with uRise2 (each floor's walls are drawn from their own floor, y 0 to H).
const uReal = { value: 0 };
const uRise = { value: 0 };
const uRise2 = { value: 0 };
const uRise3 = { value: 0 };   // the roof deck's walls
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
      float d = clamp(wp.z / 13.0, 0.0, 1.0) * 0.4;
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
// a curved wall: a ring round (cx, cz) from radius r0 to r1, from angle a0 to a1 (0 along +x, PI/2 along +z)
function arcWall(cx, cz, r0, r1, a0, a1, y0, y1, n = 16) {
  const pts = [];
  for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; pts.push([cx + r1 * Math.cos(a), cz + r1 * Math.sin(a)]); }
  for (let k = n; k >= 0; k--) { const a = a0 + (a1 - a0) * k / n; pts.push([cx + r0 * Math.cos(a), cz + r0 * Math.sin(a)]); }
  return slab(pts, [], y0, y1);
}
// a rectangle in plan with its corners rounded: radii [back left, back right, front right, front left]
function rrect(x0, x1, z0, z1, [bl, br, fr, fl], n = 10) {
  const pts = [];
  const corner = (cx, cz, r, a0, px, pz) => {
    if (!r) { pts.push([px, pz]); return; }
    for (let k = 0; k <= n; k++) { const a = a0 + (Math.PI / 2) * k / n; pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
  };
  corner(x0 + bl, z0 + bl, bl, Math.PI, x0, z0);
  corner(x1 - br, z0 + br, br, Math.PI * 1.5, x1, z0);
  corner(x1 - fr, z1 - fr, fr, 0, x1, z1);
  corner(x0 + fl, z1 - fl, fl, Math.PI / 2, x0, z1);
  return pts;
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
// second, 2 the roof deck). Openings: [from, to, sill, head, kind, panes]: kind 'w' a window or glass doors (panes: how
// many, side by side), 'd' a door (its leaf is hung from DOORS). out: which side is outside (-1 or 1), for the sills.
// h: a wall lower than the storey (a parapet). band: brick on the outside face, [[from, to, y0, y1]], round the openings.
// arched: the windows have a round head. arc: a curved wall, [cx, cz, r0, r1, a0, a1] (see arcWall).
const OUTER = 'outer', INNER = 'inner';
const WALLS = [
  // the ground floor
  // grid A, the left wall, on the boundary
  { lv: 0, ax: 'z', a: 1.075, b: 12.25, c: [0, 0.15], kind: OUTER, out: -1 },
  // grid 2, the back wall: the back door (D3) and the T&B's window (W5)
  { lv: 0, ax: 'x', a: 0, b: 6.9, c: [1.075, 1.225], kind: OUTER, out: -1, open: [[0.3, 1.1, 0, 2.1, 'd'], [2.05, 2.65, 1.6, 2.1, 'w', 1]] },
  // the T&B: its side on the back passage with its door (D4), its front on the kitchen
  { lv: 0, ax: 'z', a: 1.225, b: 2.95, c: [1.2, 1.3], kind: INNER, open: [[2.05, 2.65, 0, 2.06, 'd']] },
  { lv: 0, ax: 'x', a: 1.2, b: 3.4, c: [2.85, 2.95], kind: INNER },
  // grid B between the kitchen and bedroom 1, and bedroom 1's front on grid 3 with its door (D3)
  { lv: 0, ax: 'z', a: 1.225, b: 4.35, c: [3.4, 3.55], kind: INNER },
  { lv: 0, ax: 'x', a: 3.4, b: 6.75, c: [4.2, 4.35], kind: INNER, open: [[3.62, 4.37, 0, 2.1, 'd']] },
  // grid C, the right wall on the side yard: bedroom 1's window (W4)
  { lv: 0, ax: 'z', a: 1.075, b: 9.3, c: [6.75, 6.9], kind: OUTER, out: 1, open: [[1.9, 3.4, 0.9, 2.1, 'w', 2]] },
  // the powder room under the stairs: its front with its door (D4), its side on the first flight, its back
  { lv: 0, ax: 'x', a: 5.73, b: 6.75, c: [7.95, 8.05], kind: INNER, open: [[5.9, 6.6, 0, 2.06, 'd']] },
  { lv: 0, ax: 'z', a: 5.93, b: 7.95, c: [5.67, 5.73], kind: INNER, h: 2.2 },
  { lv: 0, ax: 'x', a: 5.73, b: 6.75, c: [5.85, 5.93], kind: INNER, h: 1.4 },
  // grid 4 on the garage, with window W1 and brick over it, as in the render
  { lv: 0, ax: 'x', a: 4.75, b: 6.9, c: [9.2, 9.3], kind: OUTER, out: 1, open: [[5.2, 5.8, 1.2, 2.1, 'w', 1]], band: [[4.9, 6.75, 2.2, H]] },
  // the living area's wall on the garage, and its front on grid 5: the sliding doors (D1) to the porch
  { lv: 0, ax: 'z', a: 9.3, b: 12.25, c: [4.75, 4.9], kind: OUTER, out: 1 },
  { lv: 0, ax: 'x', a: 0.15, b: 4.75, c: [12.1, 12.25], kind: OUTER, out: 1, open: [[0.66, 4.14, 0, 2.4, 'w', 4]] },
  // the second floor
  { lv: 1, ax: 'z', a: 1.075, b: 12.25, c: [0, 0.15], kind: OUTER, out: -1 },
  // grid 2: the windows of bedrooms 2 and 3
  { lv: 1, ax: 'x', a: 0, b: 6.9, c: [1.075, 1.225], kind: OUTER, out: -1, open: [[0.9, 2.3, 0.9, 2.1, 'w', 2], [4.6, 6.0, 0.9, 2.1, 'w', 2]] },
  // grid B between bedrooms 2 and 3 (their wardrobes back to back), and their fronts on grid 3 with their doors (D3)
  { lv: 1, ax: 'z', a: 1.225, b: 4.2, c: [3.4, 3.55], kind: INNER },
  { lv: 1, ax: 'x', a: 0.15, b: 6.75, c: [4.2, 4.35], kind: INNER, open: [[2.55, 3.3, 0, 2.1, 'd'], [3.7, 4.45, 0, 2.1, 'd']] },
  // grid C: bedroom 3's window and the stairs' window
  { lv: 1, ax: 'z', a: 1.075, b: 9.3, c: [6.75, 6.9], kind: OUTER, out: 1, open: [[1.9, 3.5, 0.9, 2.1, 'w', 2], [5.9, 7.5, 0.9, 2.4, 'w', 2]] },
  // the two T&B on the left: the hall's wall with the common T&B's door (D4), the wall between them
  { lv: 1, ax: 'z', a: 4.35, b: 9.2, c: [2.35, 2.45], kind: INNER, open: [[6.2, 6.8, 0, 2.06, 'd']] },
  { lv: 1, ax: 'x', a: 0.15, b: 2.35, c: [6.82, 6.9], kind: INNER },
  // the stairs' wall on the hall
  { lv: 1, ax: 'z', a: 4.35, b: 7.95, c: [4.55, 4.65], kind: INNER },
  // grid 4: the master's T&B's door (D4) and the master's door (D3); then the stairs' tall window (W3), in brick
  { lv: 1, ax: 'x', a: 0.15, b: 5.65, c: [9.2, 9.3], kind: INNER, open: [[0.32, 0.95, 0, 2.06, 'd'], [4.75, 5.45, 0, 2.1, 'd']] },
  { lv: 1, ax: 'x', a: 5.65, b: 6.9, c: [9.2, 9.3], kind: OUTER, out: 1, open: [[5.85, 6.55, 0.3, 2.6, 'w', 1]], band: [[5.65, 6.9, 0, H]] },
  // the master's corner, curved and clad in brick: its side with the two slim arched windows (W2), the curve, and the
  // front, with the sliding doors (D2) to the balcony and a window behind the curved parapet
  { lv: 1, ax: 'z', a: 9.3, b: 11.725, c: [5.5, 5.65], kind: OUTER, out: 1, arched: true, open: [[10.45, 10.9, 0.5, 2.1, 'w', 1], [11.1, 11.55, 0.5, 2.1, 'w', 1]], band: [[9.3, 11.725, 0, H]] },
  { lv: 1, arc: [5.125, 11.725, 0.375, 0.525, 0, Math.PI / 2], band: true },
  { lv: 1, ax: 'x', a: 0.15, b: 5.125, c: [12.1, 12.25], kind: OUTER, out: 1, open: [[1.0, 3.4, 0, 2.4, 'w', 4], [4.2, 4.9, 0.9, 2.3, 'w', 1]], band: [[3.95, 5.125, 0, H]] },
  // the roof deck: parapets round the open deck, the stairs' housing under the roof, and the brick corner run on up
  { lv: 2, ax: 'z', a: 1.075, b: 12.25, c: [0, 0.15], kind: OUTER, h: 1.1 },
  { lv: 2, ax: 'x', a: 0, b: 6.9, c: [1.075, 1.225], kind: OUTER, h: 1.1 },
  { lv: 2, ax: 'z', a: 1.075, b: 3.35, c: [6.75, 6.9], kind: OUTER, h: 1.1 },
  { lv: 2, ax: 'z', a: 3.35, b: 9.3, c: [6.75, 6.9], kind: OUTER, out: 1 },
  { lv: 2, ax: 'z', a: 4.2, b: 7.95, c: [4.55, 4.65], kind: OUTER, out: -1 },
  { lv: 2, ax: 'x', a: 4.65, b: 6.75, c: [4.2, 4.3], kind: OUTER, out: -1 },
  { lv: 2, ax: 'x', a: 4.55, b: 5.7, c: [7.95, 8.05], kind: OUTER, out: 1, open: [[4.8, 5.5, 0.9, 2.2, 'w', 1]] },
  { lv: 2, ax: 'x', a: 5.65, b: 6.75, c: [9.2, 9.3], kind: OUTER, h: 1.0 },
  { lv: 2, ax: 'z', a: 9.3, b: 11.725, c: [5.5, 5.65], kind: OUTER, out: 1, h: 1.2, band: [[9.3, 11.725, 0, 1.2]] },
  { lv: 2, arc: [5.125, 11.725, 0.375, 0.525, 0, Math.PI / 2], h: 1.2, band: true },
  { lv: 2, ax: 'x', a: 3.95, b: 5.125, c: [12.1, 12.25], kind: OUTER, out: 1, h: 1.2, band: [[3.95, 5.125, 0, 1.2]] },
];
const COLUMNS = [];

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
// a band of brick on a wall's outside face, from a to b and y0 to y1, round the wall's openings
function bandPieces(w, a0, b0, y0, y1) {
  const [c0, c1] = w.c, out = [], o = w.out > 0 ? [c1, c1 + 0.035] : [c0 - 0.035, c0];
  const at = (a, b, ya, yb) => { if (b - a > 0.001 && yb - ya > 0.001) out.push(w.ax === 'x' ? box(a, b, ya, yb, ...o) : box(...o, ya, yb, a, b)); };
  let from = a0;
  for (const [a, b, sill, head] of (w.open || []).slice().sort((p, q) => p[0] - q[0])) {
    if (b <= a0 || a >= b0 || head <= y0 || sill >= y1) continue;
    at(from, Math.max(from, a), y0, y1);
    at(Math.max(a, a0), Math.min(b, b0), y0, Math.min(sill, y1));
    at(Math.max(a, a0), Math.min(b, b0), Math.max(head, y0), y1);
    from = Math.min(b, b0);
  }
  at(from, b0, y0, y1);
  return out;
}

// the rooms of the ground floor, for their floors and their labels:
// [name, size, x0, x1, z0, z1, floor, label x, label z, label turned, label width]
const ROOMS = [
  ['Living area', '4.8 × 2.9 m', 0.15, 4.75, 9.3, 12.1, 'tiles', 2.45, 10.75, false, 2.6],
  ['Dining area', '4.7 × 4.2 m', 0.15, 4.65, 5.05, 9.2, 'tiles', 2.3, 7.2, false, 2.6],
  ['Kitchen', '3.4 × 2.1 m', 0.15, 3.4, 2.95, 5.05, 'tiles', 1.75, 4.05, false, 2.2],
  ['Bedroom 1', '3.4 × 3.1 m', 3.55, 6.75, 1.225, 4.2, 'planks', 5.15, 2.75, false, 2.6],
  ['T&B', '2.1 × 1.7 m', 1.3, 3.4, 1.225, 2.85, 'bath', 2.35, 2.05, false, 1.8],
  ['Powder room', '0.9 × 1.8 m', 5.73, 6.75, 5.93, 7.95, 'bath', 6.24, 6.95, true, 1.8],
  ['Garage', '3.2 × 5.8 m', 4.9, 7.88, 9.3, 14.84, 'pavers', 6.4, 12.2, true, 2.6],
  ['', '', 0.15, 1.2, 1.225, 2.95, 'tiles'],     // the back passage
  ['', '', 3.4, 4.65, 4.35, 5.05, 'tiles'],
  ['', '', 4.65, 6.75, 4.35, 5.85, 'tiles'],     // under the stairs' landing
  ['', '', 4.65, 5.67, 5.85, 7.95, 'tiles'],     // under the first flight
  ['', '', 4.65, 6.75, 7.95, 9.2, 'tiles'],      // before the powder room
  ['', '', 0.15, 4.75, 12.25, 13.6, 'porch'],    // the porch
  ['', '', 0.45, 2.45, 13.6, 14.84, 'pavers'],   // the walk from the gate
];
// the second floor's rooms, for their floors (no labels: the tags name them): [x0, x1, z0, z1, floor]
const ROOMS2 = [
  [0.15, 3.4, 1.225, 4.2, 'planks'],     // bedroom 2
  [3.55, 6.75, 1.225, 4.2, 'planks'],    // bedroom 3
  [0.15, 2.35, 4.35, 6.82, 'bath'],      // the common T&B
  [0.15, 2.35, 6.9, 9.2, 'bath'],        // the master's T&B
  [2.45, 4.55, 4.35, 9.2, 'tiles'],      // the hall
  [4.65, 6.75, 7.95, 9.2, 'tiles'],      // the top of the stairs
  [0.15, 5.5, 9.3, 12.1, 'planks'],      // the master's bedroom
];
// the roof deck's floors
const ROOMS3 = [
  [0.15, 4.55, 1.225, 12.1, 'porch'], [4.55, 6.75, 1.225, 4.2, 'porch'], [4.65, 6.75, 8.05, 9.2, 'porch'], [4.55, 5.5, 9.3, 12.1, 'porch'],
];
// The stairs, a U beside the dining area: from the front, eight steps up towards the back on the left, a landing
// across the back, then eight more towards the front on the right, over the powder room, to the floor above. The same
// stairs again from the second floor to the roof deck. 18 rises of 1/6 m, treads of 0.29.
const RISE = FL / 18, TREAD = 0.29, SX0 = 4.65, SX1 = 6.75, LANE = 5.7, SZ1 = 7.95, LAND1 = SZ1 - 8 * TREAD, LAND0 = 4.35;
// the opening the stairs leave in each floor above
const HOLE = [[SX0, LAND0], [SX1, LAND0], [SX1, SZ1], [SX0, SZ1]];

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
    { s: 0, tx: 4.2, ty: 0, tz: 7.4, az: 0, el: 89.5, dist: 42, fov: 30, sx: 0.21, sy: 0 },
    { s: 1, tx: 4.2, ty: 0, tz: 7.6, az: 6, el: 78, dist: 41, fov: 30, sx: 0.19, sy: -0.02 },
    { s: 2, tx: 4.2, ty: 0.4, tz: 7.6, az: 11, el: 66, dist: 35, fov: 30, sx: 0.17, sy: -0.04 },
    { s: 3, tx: 4.2, ty: 1.8, tz: 7.6, az: 16, el: 57, dist: 36, fov: 30, sx: 0.17, sy: -0.04 },
    { s: 4, tx: 4.2, ty: 3.4, tz: 7.8, az: 21, el: 43, dist: 40, fov: 30, sx: 0.17, sy: -0.05 },
    { s: 5, tx: 4.1, ty: 4.4, tz: 8.6, az: 23, el: 20, dist: 40, fov: 30, sx: 0.12, sy: 0.02 },
    { s: 6, tx: 4.3, ty: 1.6, tz: 11.4, az: 21, el: 0, dist: 19.5, fov: 40, sx: 0, sy: -0.13 },
  ],
  // phone panels: at the top in every chapter but the last, which stands at the bottom
  mobile: [
    { s: 0, tx: 4.0, ty: 0, tz: 7.5, az: 0, el: 89.5, dist: 29, fov: 62, sx: 0, sy: -0.2 },
    { s: 1, tx: 4.0, ty: 0, tz: 7.6, az: 6, el: 78, dist: 29, fov: 62, sx: 0, sy: -0.2 },
    { s: 2, tx: 4.1, ty: 0.4, tz: 7.6, az: 11, el: 66, dist: 30, fov: 62, sx: 0, sy: -0.2 },
    { s: 3, tx: 4.1, ty: 1.8, tz: 7.6, az: 16, el: 57, dist: 32, fov: 62, sx: 0, sy: -0.2 },
    { s: 4, tx: 4.0, ty: 3.4, tz: 7.8, az: 21, el: 43, dist: 34, fov: 62, sx: 0, sy: -0.2 },
    { s: 5, tx: 4.0, ty: 4.4, tz: 8.6, az: 23, el: 20, dist: 35, fov: 62, sx: 0, sy: -0.1 },
    { s: 6, tx: 4.2, ty: 1.6, tz: 11.4, az: 19, el: 0, dist: 21, fov: 58, sx: 0, sy: -0.05 },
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
  const CENTRE = new THREE.Vector3(4, 0, 7.6);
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
  const HEMI_DAY = new THREE.Color('#FFFFFF'), HEMI_DUSK = new THREE.Color('#C9CAD2'), FOG_DUSK = new THREE.Color('#98A2B6');
  const SKY_DAY = new THREE.Color('#EEF3FA'), SKY_DUSK = new THREE.Color('#BCC6D8');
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
      duskTop: { value: new THREE.Color('#41598E') }, duskMid: { value: new THREE.Color('#9896C2') }, duskHor: { value: new THREE.Color('#E2B7AC') },
      dusk: { value: 0 }, skyOff: { value: 0 }, aspect: { value: 16 / 9 },
      bloom1: { value: null }, bloom2: { value: null }, bloomK: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tex, bloom1, bloom2; uniform vec3 bg, skyTop, skyHor, duskTop, duskMid, duskHor; uniform float skyK, exposure, dusk, skyOff, aspect, bloomK;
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
        dk += vec3(0.22, 0.12, 0.06) * exp(-pow((x - 0.78) * 2.2, 2.0)) * smoothstep(0.95, 0.35, y);
        vec3 c = mix(day, dk, dusk);
        vec2 q = vec2(x * aspect * 1.4, y * 7.5);
        float n = fbm(q + vec2(fbm(q * 0.45) * 1.8, 0.0));
        float cov = mix(0.6, 0.47, dusk);
        float cl = smoothstep(cov, cov + 0.16, n) * smoothstep(0.3, 0.6, y);
        float thick = smoothstep(cov, cov + 0.35, n);
        vec3 lit = mix(vec3(0.98, 0.97, 0.95), vec3(0.98, 0.76, 0.68), dusk);
        vec3 shade = mix(vec3(0.82, 0.84, 0.88), vec3(0.48, 0.44, 0.58), dusk);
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
        vec3 o = mix(back, c, clamp(s.a, 0.0, 1.0));
        // the glow round the lights at dusk, laid over like light on a lens
        vec3 bl = (texture2D(bloom1, vUv).rgb * 0.45 + texture2D(bloom2, vUv).rgb * 0.35) * bloomK * exposure;
        o = 1.0 - (1.0 - o) * (1.0 - srgb(neutral(bl)));
        // a slight vignette under the sky
        vec2 d = (vUv - 0.5) * vec2(aspect, 1.0) / max(aspect, 1.0);
        o *= mix(1.0, 1.0 - 0.32 * smoothstep(0.25, 0.85, length(d) * 1.4), skyK);
        gl_FragColor = vec4(o, 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  // bg, skyTop and skyHor are used as they are written (sRGB), not converted
  for (const k of ['bg', 'skyTop', 'skyHor', 'duskTop', 'duskMid', 'duskHor']) outMat.uniforms[k].value.convertLinearToSRGB();
  const outScene = quad(outMat);
  const brightMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, texel: { value: new THREE.Vector2() } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tex; uniform vec2 texel; varying vec2 vUv;
      vec3 b(vec2 o) { vec3 c = texture2D(tex, vUv + o * texel).rgb; float l = max(c.r, max(c.g, c.b)); return c * smoothstep(0.85, 2.2, l); }
      void main() { gl_FragColor = vec4((b(vec2(-0.5)) + b(vec2(0.5)) + b(vec2(-0.5, 0.5)) + b(vec2(0.5, -0.5))) * 0.25, 1.0); }`,
    depthTest: false, depthWrite: false,
  });
  const blurMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv;
      void main() {
        vec3 c = texture2D(tex, vUv).rgb * 0.1964825501511404;
        c += (texture2D(tex, vUv + dir * 1.411764705882353).rgb + texture2D(tex, vUv - dir * 1.411764705882353).rgb) * 0.2969069646728344;
        c += (texture2D(tex, vUv + dir * 3.2941176470588234).rgb + texture2D(tex, vUv - dir * 3.2941176470588234).rgb) * 0.09447039785044732;
        c += (texture2D(tex, vUv + dir * 5.176470588235294).rgb + texture2D(tex, vUv - dir * 5.176470588235294).rgb) * 0.010381362401148057;
        gl_FragColor = vec4(c, 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  const fxScene = quad(blurMat), fxMesh = fxScene.children[0];
  const fx = (mat, target) => { fxMesh.material = mat; renderer.setRenderTarget(target); renderer.clear(); renderer.render(fxScene, quadCam); };
  let rtBloom = null;
  function bloom(src, w, h) {
    if (!rtBloom || rtBloom.w !== w || rtBloom.h !== h) {
      rtBloom?.list.forEach(t => t.dispose());
      const mk = d => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w / d)), Math.max(1, Math.round(h / d)), { type: THREE.HalfFloatType });
      const list = [mk(2), mk(4), mk(4), mk(8), mk(8)];
      rtBloom = { w, h, list, half: list[0], a: list[1], b: list[2], c: list[3], d: list[4] };
    }
    const { half, a, b, c, d } = rtBloom;
    brightMat.uniforms.tex.value = src; brightMat.uniforms.texel.value.set(1 / w, 1 / h);
    fx(brightMat, half);
    const blur = (from, to, dx, dy) => { blurMat.uniforms.tex.value = from.texture; blurMat.uniforms.dir.value.set(dx / from.width, dy / from.height); fx(blurMat, to); };
    blur(half, a, 1, 0); blur(a, b, 0, 1); blur(b, a, 1.6, 0); blur(a, b, 0, 1.6);
    blur(b, c, 1, 0); blur(c, d, 0, 1); blur(d, c, 2, 0); blur(c, d, 0, 2);
    return [b.texture, d.texture];
  }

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
    plaster: finish({ real: '#F6F4EF', map: T.plaster, rep: 1.6, normal: N.plaster, nscale: 1.1, rise }),
    brown: finish({ real: '#FFFFFF', map: T.brick, rep: 1.2, normal: N.brick, nscale: 1.0, rough: 0.85, rise }),   // the brick
    boundary: finish({ real: '#F1EFEA', map: T.plaster, rep: 2, normal: N.plaster, nscale: 0.6, rise }),
    glass: finish({ real: '#2F3D45', white: '#B9C8CC', rough: 0.04, metal: 0.6, transparent: true, opacity: 0.58, envMapIntensity: 2.2, rise }),
    frame: finish({ real: '#1D1E20', white: '#E2E2DE', rough: 0.4, metal: 0.5, rise }),
    sill: finish({ real: '#F4F2EE', map: T.plaster, rep: 2, rough: 0.7, rise }),
  });
  const F = [makeF(uRise), makeF(uRise2), makeF(uRise3)], F0 = makeF(null);
  // the blinds come in with the real finishes, and glow warm from the rooms behind them at dusk
  const blindMat = new THREE.MeshStandardMaterial({ map: tiled(T.blinds, 0.6), emissiveMap: tiled(T.blinds, 0.6), emissive: '#FFDDAA', emissiveIntensity: 0, roughness: 0.7, transparent: true, opacity: 0 });

  /* --- the walls of both floors, from the plan --- */
  const floorsGeo = [0, 1, 2].map(() => ({ wall: [], paint: [], glass: [], frame: [], sill: [], blind: [] }));
  const planGeos = [], planLight = [];
  for (const w of WALLS) {
    const G = floorsGeo[w.lv];
    if (w.arc) {   // a curved wall, with its brick
      const [cx, cz, r0, r1, a0, a1] = w.arc, h = w.h || H;
      G.wall.push(arcWall(cx, cz, r0, r1, a0, a1, 0, h));
      if (w.band) G.paint.push(arcWall(cx, cz, r1, r1 + 0.035, a0, a1, 0, h));
      continue;
    }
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
        // a round head over the slim windows: a half disc of dark glass in its frame
        if (w.arched && w.out) {
          const r = (b - a) / 2, face = (w.out > 0 ? c1 : c0) + w.out * (w.band ? 0.04 : 0.006), disc = new THREE.CircleGeometry(r, 20, 0, Math.PI);
          if (w.ax === 'z') disc.rotateY(w.out > 0 ? Math.PI / 2 : -Math.PI / 2).translate(face, head, (a + b) / 2);
          else { if (w.out < 0) disc.rotateY(Math.PI); disc.translate((a + b) / 2, head, face); }
          G.frame.push(worldUV(disc));
        }
        if (w.out && sill > 0.2 && !w.surround) { const face = w.out > 0 ? c1 : c0, d = w.band ? 0.12 : 0.09; G.sill.push(at(a - 0.05, b + 0.05, sill - 0.06, sill, Math.min(face, face + d * w.out), Math.max(face, face + d * w.out))); }
        // the white surround, 12 cm wide, standing 10 cm out of the mocha panels
        if (w.surround) {
          const face = w.out > 0 ? c1 : c0, o = [Math.min(face, face + 0.1 * w.out), Math.max(face, face + 0.1 * w.out)], t = 0.12;
          G.sill.push(at(a - t, a, sill - t, head + t, ...o), at(b, b + t, sill - t, head + t, ...o), at(a, b, sill - t, sill, ...o), at(a, b, head, head + t, ...o));
        }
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
    // the brick on the outside face
    for (const [a, b, y0, y1] of w.band || []) G.paint.push(...bandPieces(w, a, b, y0, y1));
  }
  for (const [x0, x1, z0, z1, h] of COLUMNS) {
    floorsGeo[0].wall.push(box(x0, x1, 0, h, z0, z1));
    planGeos.push({ w: { ax: 'x' }, a: x0, b: x1, c0: z0, c1: z1 });
  }
  const wallGroups = floorsGeo.map((G, lv) => {
    const g = new THREE.Group(), f = F[lv], rise = [uRise, uRise2, uRise3][lv];
    g.add(solid(merge(G.wall), f.plaster, { rise }));
    if (G.paint.length) g.add(solid(merge(G.paint), f.brown, { rise, line: false }));
    const glass = new THREE.Mesh(merge(G.glass), f.glass);
    glass.customDepthMaterial = riseDepth(rise); glass.renderOrder = 3;
    g.add(glass);
    g.add(solid(merge(G.frame), f.frame, { rise, line: false }));
    if (G.sill.length) g.add(solid(merge(G.sill), f.sill, { rise, line: false }));
    if (G.blind.length) { const b = new THREE.Mesh(merge(G.blind), blindMat); b.renderOrder = 2; g.add(b); }
    g.position.y = lv * FL;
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
  for (let k = 0; k <= 8; k++) { const z = SZ1 - k * TREAD; treadLines.push({ w: { ax: 'x' }, a: SX0, b: LANE, c0: z - 0.012, c1: z + 0.012 }); }
  for (let k = 0; k <= 8; k++) { const z = LAND1 + k * TREAD; treadLines.push({ w: { ax: 'x' }, a: LANE, b: SX1, c0: z - 0.012, c1: z + 0.012 }); }
  treadLines.push({ w: { ax: 'z' }, a: LAND1, b: SZ1, c0: LANE - 0.02, c1: LANE + 0.02 });
  const plan = [planMesh([...planGeos], '#1F2226', 0.006), planMesh([...planLight, ...treadLines], '#8C9196', 0.005)];

  // the dimensions on the sheet, in metres, as the plan gives them: 8 m across (grid A to D) and 15 m deep, and the grid
  const dims = new THREE.Mesh(new THREE.PlaneGeometry(15, 21).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
    transparent: true, opacity: 0, depthWrite: false,
    map: canvasTexture(1500, 2100, (g) => {
      const px = x => (x + 3.5) * 100, pz = z => (z + 3.0) * 100;   // the sheet runs from x -3.5 and z -3.0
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
      run([0, 8], -1.75, false, L(['8.00 m'], true), 1);
      run([0, 3.475, 6.825, 8], -0.8, false, L(['3.475', '3.35', '1.175']), 1);
      run([0, 15], -1.75, true, L(['15.00 m'], true), 1);
      run([0, 1.15, 4.275, 9.25, 12.15, 15], -0.8, true, L(['1.15', '3.125', '4.975', '2.90', '2.85']), 1);
    }, false),
  }));
  dims.position.set(4, 0.004, 7.5);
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
  // above. (The Hera's way in is the sliding doors from the porch.)
  // hinge [x, z]; open: the way the leaf points, in degrees (0 along +x, 90 along -z); w: its width; lv: its floor
  const DOORS = [
    { name: 'D3 back door', lv: 0, hinge: [0.32, 1.15], w: 0.76, open: -90 },
    { name: 'D4 T&B', lv: 0, hinge: [1.25, 2.65], w: 0.58, open: 0 },
    { name: 'D3 bedroom 1', lv: 0, hinge: [3.62, 4.275], w: 0.74, open: 90 },
    { name: 'D4 powder room', lv: 0, hinge: [6.6, 8.0], w: 0.68, open: 90 },
    { name: 'D3 bedroom 2', lv: 1, hinge: [2.55, 4.275], w: 0.74, open: 90 },
    { name: 'D3 bedroom 3', lv: 1, hinge: [4.45, 4.275], w: 0.74, open: 90 },
    { name: 'D4 common T&B', lv: 1, hinge: [2.4, 6.8], w: 0.58, open: 180 },
    { name: "D4 master's T&B", lv: 1, hinge: [0.32, 9.25], w: 0.62, open: 90 },
    { name: "D3 master's bedroom", lv: 1, hinge: [5.45, 9.25], w: 0.7, open: -90 },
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
    pivot.position.set(d.hinge[0], d.lv * FL, d.hinge[1]);
    pivot.rotation.y = d.open * Math.PI / 180;
    scene.add(pivot);
    pops.push({ obj: pivot, a: [2.36, 3.42, 4.25][d.lv], b: [2.56, 3.62, 4.45][d.lv] });
  }
  // a bed: frame, mattress, cover and pillows; the head at z0 (alongX: the head at x0; flip: at the other end)
  function bed(x0, x1, z0, z1, a, y, alongX = false, flip = false) {
    // in the bed's own terms: p across it, q from the head to the foot
    const [p0, p1, q0, q1] = alongX ? [z0, z1, x0, x1] : [x0, x1, z0, z1];
    const B = (pa, pb, y0, y1, u0, u1) => {
      const [s0, s1] = flip ? [q0 + q1 - u1, q0 + q1 - u0] : [u0, u1];
      return alongX ? box(s0, s1, y0, y1, pa, pb) : box(pa, pb, y0, y1, s0, s1);
    };
    piece([B(p0, p1, 0, 0.32, q0, q1), B(p0, p1, 0, 1.0, q0, q0 + 0.08)], fset.woodLight, a, a + 0.2, y);
    piece([B(p0 + 0.04, p1 - 0.04, 0.32, 0.52, q0 + 0.1, q1 - 0.04)], fset.linen, a + 0.03, a + 0.23, y);
    piece([B(p0 + 0.02, p1 - 0.02, 0.5, 0.56, q0 + (q1 - q0) * 0.45, q1 - 0.02)], fset.gold, a + 0.06, a + 0.26, y);
    const pw = (p1 - p0 - 0.3) / 2;
    piece(p1 - p0 > 1.2 ? [B(p0 + 0.1, p0 + 0.1 + pw, 0.52, 0.66, q0 + 0.14, q0 + 0.5), B(p1 - 0.1 - pw, p1 - 0.1, 0.52, 0.66, q0 + 0.14, q0 + 0.5)]
      : [B(p0 + 0.12, p1 - 0.12, 0.52, 0.66, q0 + 0.14, q0 + 0.5)], fset.white, a + 0.08, a + 0.28, y);
  }
  // a toilet: its tank against the wall at (x, z), facing along dir ('x+', 'x-', 'z+' or 'z-')
  const toilet = (x, z, dir, a, y = 0) => {
    const [ax, sg] = [dir[0], dir[1] === '+' ? 1 : -1];
    const tank = ax === 'x' ? box(Math.min(x, x + 0.2 * sg), Math.max(x, x + 0.2 * sg), 0, 0.8, z - 0.19, z + 0.19) : box(x - 0.19, x + 0.19, 0, 0.8, Math.min(z, z + 0.2 * sg), Math.max(z, z + 0.2 * sg));
    const bowl = ax === 'x' ? box(Math.min(x + 0.2 * sg, x + 0.65 * sg), Math.max(x + 0.2 * sg, x + 0.65 * sg), 0, 0.42, z - 0.17, z + 0.17) : box(x - 0.17, x + 0.17, 0, 0.42, Math.min(z + 0.2 * sg, z + 0.65 * sg), Math.max(z + 0.2 * sg, z + 0.65 * sg));
    piece([tank, bowl], fset.white, a, a + 0.2, y);
  };
  // the ground floor
  // the kitchen: the sink's counter on the T&B's wall, the stove's along grid B, and an island with two stools
  piece([box(1.1, 2.75, 0, 0.86, 2.95, 3.55), box(2.75, 3.4, 0, 0.86, 2.95, 3.95)], fset.white, 2.62, 2.82);
  piece([box(1.1, 2.77, 0.86, 0.9, 2.95, 3.57), box(2.73, 3.4, 0.86, 0.9, 2.95, 3.97)], fset.stone, 2.66, 2.86);
  piece([box(1.35, 2.15, 0.88, 0.905, 3.05, 3.45)], fset.steel, 2.68, 2.88);
  piece([box(2.85, 3.32, 0.9, 0.93, 3.1, 3.8)], fset.black, 2.68, 2.88);
  piece([box(1.55, 3.25, 0, 0.88, 4.4, 5.0)], fset.white, 2.64, 2.84);
  piece([box(1.53, 3.27, 0.88, 0.92, 4.38, 5.02)], fset.stone, 2.68, 2.88);
  piece([box(1.75, 2.1, 0, 0.65, 5.15, 5.5), box(2.6, 2.95, 0, 0.65, 5.15, 5.5)], fset.gold, 2.7, 2.9);
  // the dining area: a table and four chairs
  piece([box(1.9, 2.8, 0.72, 0.76, 6.35, 7.45), box(1.95, 2.0, 0, 0.72, 6.4, 6.45), box(2.7, 2.75, 0, 0.72, 6.4, 6.45), box(1.95, 2.0, 0, 0.72, 7.35, 7.4), box(2.7, 2.75, 0, 0.72, 7.35, 7.4)], fset.woodDark, 2.6, 2.8);
  piece([box(2.15, 2.55, 0, 0.45, 5.95, 6.25), box(2.15, 2.55, 0, 0.9, 5.95, 6.01), box(2.15, 2.55, 0, 0.45, 7.55, 7.85), box(2.15, 2.55, 0, 0.9, 7.79, 7.85),
    box(1.5, 1.8, 0, 0.45, 6.7, 7.1), box(1.5, 1.56, 0, 0.9, 6.7, 7.1), box(2.9, 3.2, 0, 0.45, 6.7, 7.1), box(3.14, 3.2, 0, 0.9, 6.7, 7.1)], fset.gold, 2.64, 2.84);
  // the living area: an L of sofa along the back and the garage's wall, a rug, the coffee table, the TV on grid A
  piece([box(1.3, 2.75, 0, 0.42, 9.35, 9.95), box(1.3, 2.75, 0, 0.82, 9.35, 9.55), box(2.75, 3.35, 0, 0.42, 9.35, 11.5), box(3.15, 3.35, 0, 0.82, 9.35, 11.5),
    box(2.75, 3.35, 0, 0.62, 11.3, 11.5)], fset.fabric, 2.55, 2.75);
  piece([box(0.9, 2.95, 0, 0.012, 9.9, 11.65)], fset.rug, 2.5, 2.6);
  piece([box(1.45, 2.35, 0, 0.4, 10.4, 11.15), box(0.15, 0.55, 0, 0.5, 9.95, 11.35)], fset.woodDark, 2.6, 2.8);
  piece([box(0.15, 0.19, 0.62, 1.25, 10.05, 11.25)], fset.black, 2.62, 2.82);
  // the T&B: the lavatory and the toilet on the back wall; the powder room: its lavatory and toilet
  toilet(2.55, 1.225, 'z+', 2.66);
  piece([box(1.45, 1.95, 0.62, 0.8, 1.225, 1.65), box(1.64, 1.76, 0, 0.62, 1.225, 1.45)], fset.white, 2.66, 2.86);
  toilet(6.25, 7.95, 'z-', 2.68);
  piece([box(6.0, 6.5, 0.62, 0.8, 5.95, 6.35)], fset.white, 2.68, 2.88);
  // bedroom 1: the bed, its head on grid 3; the wardrobe on grid B
  bed(5.1, 6.6, 2.1, 4.15, 2.58, 0, false, true);
  piece([box(3.55, 4.2, 0, 2.0, 1.25, 2.85)], fset.woodDark, 2.62, 2.84);
  // The stairs: the U from the ground floor, and the same from the second floor to the roof deck. On the ground floor
  // the first flight and the landing are solid; the second flight is a slab under each tread, over the powder room.
  // A steel rail runs along the middle.
  const stairs = (y0, lower) => {
    const steps = [], steel = [];
    const top = k => y0 + k * RISE;
    for (let k = 1; k <= 8; k++) { const z1 = SZ1 - (k - 1) * TREAD; steps.push(box(SX0, LANE - 0.03, lower || k <= 2 ? y0 : top(k) - 0.22, top(k), z1 - TREAD, z1)); }
    steps.push(box(SX0, SX1, lower ? y0 : top(9) - 0.22, top(9), LAND0, LAND1));
    for (let j = 1; j <= 8; j++) { const z0 = LAND1 + (j - 1) * TREAD; steps.push(box(LANE + 0.03, SX1, top(9 + j) - 0.22, top(9 + j), z0, z0 + TREAD)); }
    if (!lower) steps.push(box(LANE - 0.03, LANE + 0.03, y0, top(9), LAND1, SZ1));   // the wall between the flights
    steel.push(bar([LANE - 0.06, top(1) + 0.9, SZ1], [LANE - 0.06, top(8) + 0.9, LAND1], 0.04), bar([LANE + 0.06, top(10) + 0.9, LAND1], [LANE + 0.06, top(17) + 0.9, SZ1], 0.04));
    return { steps, steel };
  };
  {
    const lo = stairs(0, true), hi = stairs(FL, false);
    piece(lo.steps, fset.tread, 2.3, 2.55); piece(lo.steel, fset.black, 2.45, 2.65);
    piece(hi.steps, fset.tread, 4.12, 4.32); piece(hi.steel, fset.black, 4.2, 4.38);
  }
  // the second floor
  bed(0.46, 1.94, 2.05, 4.15, 3.5, FL, false, true);              // bedroom 2: its head on grid 3
  piece([box(2.65, 3.4, 0, 2.0, 1.25, 2.8)], fset.woodDark, 3.55, 3.75, FL);    // its wardrobe
  bed(5.0, 6.47, 2.05, 4.15, 3.52, FL, false, true);              // bedroom 3
  piece([box(3.55, 4.3, 0, 2.0, 1.25, 2.8)], fset.woodDark, 3.56, 3.76, FL);    // its wardrobe
  bed(1.97, 3.47, 9.3, 11.4, 3.48, FL);                            // the master's bedroom: its head on grid 4
  piece([box(1.45, 1.9, 0, 0.55, 9.32, 9.7), box(3.55, 4.0, 0, 0.55, 9.32, 9.7)], fset.woodDark, 3.55, 3.75, FL);   // the night tables
  piece([box(0.15, 0.75, 0, 2.0, 10.2, 12.0)], fset.woodDark, 3.6, 3.82, FL);   // its wardrobe on grid A
  toilet(0.15, 5.4, 'x+', 3.6, FL);                                // the common T&B
  piece([box(0.15, 0.6, 0.62, 0.8, 6.0, 6.5)], fset.white, 3.6, 3.8, FL);
  toilet(1.3, 6.9, 'z+', 3.62, FL);                                // the master's T&B
  piece([box(0.3, 0.85, 0.62, 0.8, 6.9, 7.35)], fset.white, 3.62, 3.82, FL);
  // the roof deck: a table and chairs under the roof
  piece([box(3.0, 4.0, 0.72, 0.76, 7.4, 8.4), box(3.45, 3.55, 0, 0.72, 7.85, 7.95)], fset.woodDark, 4.45, 4.62, FL2);
  piece([box(2.5, 2.9, 0, 0.45, 7.7, 8.1), box(2.5, 2.56, 0, 0.85, 7.7, 8.1), box(4.1, 4.5, 0, 0.45, 7.7, 8.1), box(4.44, 4.5, 0, 0.85, 7.7, 8.1)], fset.fabric, 4.48, 4.65, FL2);

  /* --- the decks, the arch, the curved parapet, the grey frame and the roof, the gates and the fence --- */
  const outside = new THREE.Group();
  scene.add(outside);
  const R = {
    deck: finish({ real: '#F6F4EF', map: T.plaster, rep: 2, normal: N.plaster, nscale: 0.5 }),
    roof: finish({ real: '#4A4D52', map: T.ribs, rep: 1, normal: N.ribs, nscale: 1, rough: 0.45, metal: 0.4 }),   // charcoal long-span sheets
    fascia: finish({ real: '#2E3033', white: '#E4E4E0', rough: 0.45, metal: 0.35 }),                              // the thin charcoal edges
    soffit: finish({ real: '#FAF8F4', map: T.plaster, rep: 2, rough: 0.85 }),
    ceiling: finish({ real: '#E8C9A4', map: T.woodH, rep: 1.2, rough: 0.6 }),                                     // the pergola's wood ceiling
    black: finish({ real: '#1C1D1F', white: '#E4E4E0', rough: 0.4, metal: 0.5 }),
    steel: finish({ real: '#FFFFFF', white: '#E8E8E4', map: T.brushed, rep: 1, rough: 0.25, metal: 0.9 }),
    glass: finish({ real: '#A9C4C8', white: '#DCE6E8', rough: 0.04, metal: 0.1, transparent: true, opacity: 0.3, envMapIntensity: 2.4, depthWrite: false }),
    stone: finish({ real: '#FFFFFF', white: '#E4E4E0', map: T.stone, rep: 1.2, normal: N.stone, nscale: 1, rough: 0.8 }),
    grey: finish({ real: '#A4A19B', white: '#E8E8E4', map: T.concrete, rep: 2, normal: N.concrete, nscale: 0.6, rough: 0.85 }),
    planter: finish({ real: '#77746F', white: '#E8E8E4', map: T.concrete, rep: 1.5, normal: N.concrete, nscale: 0.6, rough: 0.8 }),
    wood: finish({ real: '#FFFFFF', map: T.fluted, rep: 0.6, normal: N.fluted, nscale: 1.1, rough: 0.6 }),   // the gates' bands
    brick: F0.brown,
    stucco: finish({ real: '#FFFFFF', white: '#E6E6E2', map: T.stucco, rep: 2, normal: N.stucco, nscale: 1.2, rough: 0.92 }),   // the grey
    dark: finish({ real: '#2B2C2E', white: '#E8E8E4', rough: 0.75 }),                                                         // the roof's soffit
    white: finish({ real: '#F6F5F1', map: T.plaster, rep: 1.6, normal: N.plaster, nscale: 1.1 }),
    slab: finish({ real: '#A4A4A8', white: '#E4E4E0', map: T.slab, rep: 2.4, normal: N.slab, nscale: 0.8, rough: 0.35 }),       // the grey tiles
    slabLight: finish({ real: '#F2F2F0', white: '#E4E4E0', map: T.slab, rep: 2.4, normal: N.slab, nscale: 0.8, rough: 0.4 }),
    paint: finish({ real: '#5E6368', white: '#E8E8E4', rough: 0.28, metal: 0.8, envMapIntensity: 1.8 }),                     // the car
    tyre: finish({ real: '#151516', white: '#E4E4E0', rough: 0.85 }),
    rim: finish({ real: '#9DA2A6', white: '#E8E8E4', rough: 0.3, metal: 0.9 }),
    carGlass: finish({ real: '#262D34', white: '#D8DEE0', rough: 0.05, metal: 0.4, envMapIntensity: 2 }),
  };
  const drops = [];   // { obj, a, b, base }
  const drop = (obj, a, b, parent = outside) => { drops.push({ obj, a, b, base: obj.position.y }); parent.add(obj); return obj; };
  const grows = [];   // { obj, a, b, axis }
  const grow = (obj, axis, a, b) => { grows.push({ obj, a, b, axis }); outside.add(obj); return obj; };
  // moves a group's origin to (x, y, z) without moving what it shows, so it grows from there
  const anchor = (g, x, y, z) => { const d = new THREE.Vector3(x, y, z); for (const c of g.children) c.position.sub(d); g.position.add(d); return g; };
  const floorsOf = (list, y, g) => {
    for (const [x0, x1, z0, z1, kind] of list) {
      const [map, rep] = floorMats[kind];
      const m = new THREE.Mesh(plane(x0, x1, z0, z1, y + 0.012), new THREE.MeshStandardMaterial({ map: tiled(map, rep), roughness: kind === 'planks' ? 0.8 : 0.45 }));
      m.receiveShadow = true;
      g.add(m);
    }
  };
  // the outline of both upper floors: the house, without the corner over the garage that the master's curve leaves open
  const OUTLINE = [[0, 1.075], [6.9, 1.075], [6.9, 9.3], [5.65, 9.3], ...Array.from({ length: 9 }, (_, k) => [5.125 + 0.525 * Math.cos(k * Math.PI / 16), 11.725 + 0.525 * Math.sin(k * Math.PI / 16)]), [0, 12.25]];

  // the second floor's deck, with the stairs' opening and the floors of the rooms above
  const deck = new THREE.Group();
  deck.add(solid(slab(OUTLINE, [HOLE], H, FL), R.deck));
  floorsOf(ROOMS2, FL, deck);
  drop(deck, 3.0, 3.28, scene);

  // the roof deck's floor
  const rdeck = new THREE.Group();
  rdeck.add(solid(slab(OUTLINE, [HOLE], FL + H, FL2), R.deck));
  floorsOf(ROOMS3, FL2, rdeck);
  drop(rdeck, 3.98, 4.22, scene);

  // The front, as in the render. Over the balcony a white block, two storeys high, with its top corner rounded; an arch
  // through it, lined in brick, frames the sliding doors of the master's bedroom. A grey planter runs before it, a grey
  // pier stands at its side, and the deck under it is the porch's ceiling.
  const ARCH = { x0: 1.05, x1: 3.25, spring: FL + 1.95 }, TOPW = FL2 + 1.5;
  const archPath = (inset, P) => {
    const p = new P(), r = (ARCH.x1 - ARCH.x0) / 2 - inset, cx = (ARCH.x0 + ARCH.x1) / 2;
    p.moveTo(ARCH.x0 + inset, FL + inset); p.lineTo(ARCH.x1 - inset, FL + inset); p.lineTo(ARCH.x1 - inset, ARCH.spring);
    p.absarc(cx, ARCH.spring, r, 0, Math.PI, false); p.lineTo(ARCH.x0 + inset, FL + inset);
    return p;
  };
  const front = new THREE.Group();
  {
    const blockShape = new THREE.Shape();
    blockShape.moveTo(0.3, 2.55); blockShape.lineTo(3.95, 2.55); blockShape.lineTo(3.95, TOPW - 0.7);
    blockShape.absarc(3.25, TOPW - 0.7, 0.7, 0, Math.PI / 2, false); blockShape.lineTo(0.3, TOPW); blockShape.lineTo(0.3, 2.55);
    blockShape.holes.push(archPath(0, THREE.Path));
    const block = worldUV(new THREE.ExtrudeGeometry(blockShape, { depth: 0.85, bevelEnabled: false, curveSegments: 28 }).translate(0, 0, 12.25));
    front.add(solid(block, R.white));
    const liningShape = archPath(0.004, THREE.Shape);
    liningShape.holes.push(archPath(0.05, THREE.Path));
    front.add(solid(worldUV(new THREE.ExtrudeGeometry(liningShape, { depth: 0.85, bevelEnabled: false, curveSegments: 28 }).translate(0, 0, 12.25)), R.brick, { line: false }));
  }
  grow(anchor(front, 0, 2.55, 12.7), 'y', 4.3, 4.5);
  const planter = new THREE.Group();
  planter.add(solid(slab(rrect(0.3, 3.95, 13.1, 13.65, [0, 0, 0.22, 0]), [], 2.45, 3.5), R.stucco));
  planter.add(solid(box(0, 0.3, 2.45, TOPW + 0.3, 9.6, 13.15), R.stucco));   // the grey pier on grid A
  grow(anchor(planter, 0, 2.45, 13.0), 'y', 4.34, 4.52);
  // Before the master's brick corner, a small terrace in a white parapet with rounded corners, thick under its floor
  // over the porch and the garage
  const TUB = rrect(3.95, 5.65, 12.1, 13.35, [0, 0, 0.42, 0.15]), TUB_IN = rrect(4.1, 5.5, 12.15, 13.2, [0, 0, 0.28, 0.05]);
  const tub = new THREE.Group();
  tub.add(solid(slab(TUB, [], 2.55, FL), R.white), solid(slab(TUB, [TUB_IN], FL, FL + 1.05), R.white));
  floorsOf([[4.1, 5.5, 12.25, 13.15, 'porch']], FL, tub);
  grow(anchor(tub, 4.8, 2.55, 12.7), 'y', 4.3, 4.46);

  // The tall grey frame, as in the render: a leg on grid C from the ground to the top, round the stairs' window, and
  // a deep beam across the front of the roof over the stairs and the covered part of the roof deck (4.4 by 6.1 m on
  // the roof plan). Under the roof a dark soffit; on it charcoal sheets, behind the beam.
  const top = FL2 + H;
  const roof = new THREE.Group();
  const leg = new THREE.Group();
  leg.add(solid(box(6.6, 7.2, 0, top - 0.3, 9.1, 9.7), R.stucco));
  grow(anchor(leg, 6.9, 0, 9.4), 'y', 4.26, 4.5);
  roof.add(solid(box(2.45, 7.2, top - 0.3, top + 1.1, 9.1, 9.7), R.stucco));
  roof.add(solid(box(2.45, 6.9, top - 0.05, top, 3.35, 9.1), R.dark, { line: false }));
  roof.add(solid(box(2.45, 6.9, top, top + 0.2, 3.35, 9.1), R.deck));
  roof.add(solid(box(2.5, 6.85, top + 0.2, top + 0.24, 3.4, 9.05), R.roof, { line: false }));
  drop(roof, 4.28, 4.6);
  // the downlights, as in the render: under the block and the terrace over the porch, in the garage, in the arch, and
  // under the roof over the roof deck. [x, y, z, reach, lean]: lean moves the spot's aim along z
  const lights = [[1.25, 2.52, 12.7, 3.2, 0], [2.95, 2.52, 12.7, 3.2, 0], [4.55, 2.52, 12.8, 3.2, 0], [5.2, 2.52, 12.85, 3.2, 0],
    [5.3, H - 0.045, 10.8, 3.4, 0], [2.15, FL + 2.85, 12.7, 3.0, 0],
    [3.4, top - 0.07, 8.85, 3.6, 0], [4.8, top - 0.07, 8.85, 3.6, 0], [6.1, top - 0.07, 8.85, 3.6, 0]];

  // the fence on grid 6, as in the render: a white pier, the gate before the porch, a white pier with the house's number
  // and a planter at its foot, the garage's gate, a white pier, and white walls round the rest of the lot. The gates are
  // black frames of slats with a band of oak across.
  const FZ = 14.92;   // the gates' line
  const stripMat = new THREE.MeshStandardMaterial({ color: '#F3F1EC', emissive: '#FFE6BC', emissiveIntensity: 0, roughness: 0.4 });
  const fence = new THREE.Group();
  fence.add(solid(merge([box(0, 0.45, 0, 2.6, FZ - 0.15, FZ + 0.1), box(0.45, 2.45, 2.25, 2.6, FZ - 0.15, FZ + 0.1),
    box(2.45, 2.75, 0, 2.6, FZ - 0.25, FZ + 0.1), box(4.3, 4.6, 0, 2.6, FZ - 0.25, FZ + 0.1), box(2.75, 4.3, 2.3, 2.6, FZ - 0.25, FZ + 0.1),
    box(2.75, 4.3, 0, 0.45, FZ - 0.05, FZ + 0.1), box(7.75, 8.0, 0, 2.4, FZ - 0.15, FZ + 0.1)]), R.white));
  fence.add(solid(box(2.75, 4.3, 0, 2.3, FZ - 0.25, FZ - 0.12), R.stucco));   // the recess behind the number
  {
    const tex = canvasTexture(512, 128, (g, w, h) => {
      g.fillStyle = '#26282B'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#F2F0EA'; g.font = `700 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('28', w * 0.3, h * 0.54);
    }, false);
    fence.add(solid(box(2.8, 4.25, 1.5, 1.86, FZ - 0.12, FZ - 0.092), new THREE.MeshStandardMaterial({ color: '#26282B', roughness: 0.5 }), { line: false }));
    const number = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.36), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
    number.position.set(3.525, 1.68, FZ - 0.089);
    fence.add(number);
  }
  fence.add(new THREE.Mesh(box(2.8, 4.25, 0.45, 0.47, FZ - 0.11, FZ - 0.05), stripMat));   // a light along the planter's lip
  grow(fence, 'y', 4.48, 4.66);
  // a gate's leaf: a black frame, black slats across with light between them, and a band of oak
  const leaf = (x0, x1) => {
    const fr = [], wd = [], mid = (x0 + x1) / 2;
    fr.push(box(x0, x0 + 0.06, 0.05, 2.2, FZ - 0.035, FZ + 0.035), box(x1 - 0.06, x1, 0.05, 2.2, FZ - 0.035, FZ + 0.035), box(x0, x1, 0.05, 0.12, FZ - 0.035, FZ + 0.035), box(x0, x1, 2.13, 2.2, FZ - 0.035, FZ + 0.035));
    fr.push(box(mid - 0.03, mid + 0.03, 0.05, 2.2, FZ - 0.03, FZ + 0.03));
    for (let y = 0.2; y < 2.1; y += 0.085) fr.push(box(x0 + 0.06, x1 - 0.06, y, y + 0.05, FZ - 0.015, FZ + 0.015));
    wd.push(box(x0 + 0.06, x1 - 0.06, 0.78, 1.06, FZ + 0.02, FZ + 0.06));
    const g = new THREE.Group();
    g.add(solid(merge(fr), R.black, { line: false }), solid(merge(wd), R.wood, { line: false }));
    return g;
  };
  [[0.45, 1.45], [1.45, 2.45], [4.6, 6.175], [6.175, 7.75]].forEach(([x0, x1], i) => grow(anchor(leaf(x0, x1), x0, 0, FZ), 'x', 4.55 + i * 0.03, 4.75 + i * 0.03));
  const sides = new THREE.Group();
  sides.add(solid(merge([box(0, 0.12, 0, 2.2, 0, 1.075), box(0, 0.12, 0, 2.2, 12.25, FZ - 0.15), box(7.88, 8.0, 0, 2.2, 0, FZ - 0.15), box(0.12, 7.88, 0, 2.0, 0, 0.12)]), R.white));
  grow(sides, 'y', 4.5, 4.7);
  // the lamps on the piers and on the block, one under the brick by the garage, and lights along the side wall and in
  // the front garden
  const postLamps = [[0.22, 1.75, FZ + 0.16], [2.6, 1.75, FZ + 0.16], [4.45, 1.75, FZ + 0.16], [7.88, 1.75, FZ + 0.16], [0.6, FL + 1.95, 13.16], [6.2, 2.0, 9.36],
    [7.7, 0.08, 13.8], [7.7, 0.08, 10.4], [7.7, 0.08, 6.6], [3.2, 0.08, 14.5]];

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
    s.position.set(x, y + 0.05, z); s.scale.set(0.42, 0.42, 1); s.renderOrder = 5;
    scene.add(s);
    return s;
  });
  // and the light the lanterns throw on their posts, the gates and the pavement
  const lanterns = postLamps.map(([x, y, z]) => {
    const l = new THREE.PointLight('#FFBE78', 0, 2.2, 2);
    l.position.set(x, y + 0.12, z); scene.add(l);
    return l;
  });

  /* --- the site: the street, the garden and the neighbouring lawns, the trees and the planting --- */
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
  const lawn = fade(T.grass, 1.5, { color: '#B4B9AA' });
  surface(-7, 0, -5, 15.4, lawn, 0.004, 0);
  surface(8.0, 15, -5, 15.4, lawn, 0.004, 0);
  surface(0, 8.0, -5, 0, lawn, 0.004, 0);
  // inside the lot: the back yard, the side yard and the front garden
  surface(0.12, 7.88, 0.12, 1.075, lawn, 0.004, 0);
  surface(6.9, 7.88, 1.075, 9.3, lawn, 0.004, 0);
  surface(2.45, 4.75, 13.6, FZ - 0.15, lawn, 0.004, 0);
  surface(0, 8.0, FZ + 0.1, 15.4, lawn, 0.004, 0);
  const walkMat = fade(T.walk, 1.2, { normalMap: tiled(N.walk, 1.2) }), roadMat = fade(T.asphalt, 3), curbMat = fade(T.concrete, 1, { color: '#C9C6BE' });
  const apronMat = fade(T.concrete, 2, { color: '#D8D4CC' });
  surface(-7, 15, 15.4, 16.9, walkMat, 0.006, 0);                    // the sidewalk
  surface(4.6, 7.75, FZ + 0.1, 15.4, apronMat, 0.009, 1);            // the driveway
  surface(0.45, 2.45, FZ + 0.1, 15.4, apronMat, 0.009, 1);           // the walk from the gate
  surface(-12, 20, 16.9, 37, roadMat, 0.005, 0);                     // the road
  const wet = [roadMat, walkMat, apronMat];   // they shine at dusk, as after rain in the render
  const curb = new THREE.Mesh(box(-7, 15, 0, 0.12, 16.8, 16.95), curbMat);
  curb.castShadow = curb.receiveShadow = true; curb.renderOrder = 1; scene.add(curb); siteMeshes.push(curb);
  for (let x = -6; x < 15; x += 4) surface(x, x + 2, 21.0, 21.12, fade(null, 1, { color: '#F1F0EA' }), 0.009, 1);

  // Beyond the lot, in the last chapter only: the lawns, the sidewalk and the road run on to the horizon, under the sky
  const far = [], farMeshes = [];
  const farFade = (map, rep, opts = {}) => { const m = new THREE.MeshStandardMaterial({ map: tiled(map, rep), transparent: true, opacity: 0, roughness: 0.95, ...opts }); far.push(m); return m; };
  const farSurface = (x0, x1, z0, z1, mat, y) => { const m = new THREE.Mesh(plane(x0, x1, z0, z1, y), mat); m.receiveShadow = true; scene.add(m); farMeshes.push(m); };
  const farLawn = farFade(T.grass, 1.5, { color: '#B4B9AA' }), farWalk = farFade(T.walk, 1.2), farRoad = farFade(T.asphalt, 3);
  wet.push(farRoad);
  farSurface(-250, -7, -250, 15.4, farLawn, 0.004); farSurface(15, 250, -250, 15.4, farLawn, 0.004); farSurface(-7, 15, -250, -5, farLawn, 0.004);
  farSurface(-250, -7, 15.4, 16.9, farWalk, 0.006); farSurface(15, 250, 15.4, 16.9, farWalk, 0.006);
  farSurface(-250, -12, 16.9, 37, farRoad, 0.005); farSurface(20, 250, 16.9, 37, farRoad, 0.005);
  farSurface(-250, 250, 37, 39, farWalk, 0.006); farSurface(-250, 250, 39, 250, farLawn, 0.004);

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
  const trees = [], nbWins = [];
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
  // big trees on either side and behind, as in the render
  tree(-3.0, 1.2, 1.45, 4.99); tree(11.0, 0.2, 1.4, 4.64); tree(0.5, -3.0, 1.2, 4.62);
  tree(4.0, -3.6, 1.45, 4.63); tree(7.6, -3.0, 1.3, 4.65); tree(-5.8, -1.6, 1.35, 5.01);
  for (const [x, z, sc] of [[-5.0, -5.5, 1.8], [14.0, -6.0, 1.7], [-12.5, -4.0, 1.6], [21.0, -3.0, 1.7], [-14.0, 14.0, 1.25], [23.5, 13.6, 1.3], [-5.2, 12.9, 1.15], [13.6, 12.7, 1.2], [17.5, 13.2, 1.05]]) tree(x, z, sc, 4.98 + ((x + 20) % 7) * 0.012);   // after the outside panel, so its words stay clear
  // the neighbours: plain two-storey houses, a little darker than the Hera, each behind its own white wall, with a light
  // or two on inside at dusk. [x0, x1, z0, z1, height, roof colour]
  const nbWall = finish({ real: '#B3AEA6', map: T.plaster, rep: 2, normal: N.plaster, nscale: 0.8 });
  const nbRoof = finish({ real: '#3A3B3E', map: T.ribs, rep: 1, normal: N.ribs, nscale: 1, rough: 0.5, metal: 0.3 });
  const nbWin = new THREE.MeshStandardMaterial({ color: '#2A2F34', emissive: '#FFC98E', emissiveIntensity: 0, roughness: 0.2, metalness: 0.3 });
  nbWins.push(nbWin);
  for (const [x0, x1, z0, z1, hh, lit] of [[-10.5, -2.0, 2.4, 10.4, 5.8, [1]], [10.6, 18.5, 2.0, 10.0, 5.6, [0, 2]], [-18.5, -11.0, 3.0, 12.2, 3.2, [0]], [19.5, 27.0, 2.0, 11.8, 6.4, [1]], [-3.0, 12.0, -15.0, -7.8, 6.4, [0, 1]]]) {
    const g = new THREE.Group(), cx = (x0 + x1) / 2;
    g.add(solid(box(x0, x1, 0, hh, z0, z1), nbWall, { line: false }));
    g.add(solid(box(x0 - 0.5, x1 + 0.5, hh, hh + 0.18, z0 - 0.5, z1 + 0.6), nbRoof, { line: false }));
    // a hipped roof, low, over the slab
    const rg = new THREE.ConeGeometry(Math.hypot(x1 - x0, z1 - z0) * 0.5, 1.4, 4, 1).rotateY(Math.PI / 4);
    rg.scale((x1 - x0 + 1) / Math.hypot(x1 - x0, z1 - z0) / 0.7071, 1, (z1 - z0 + 1.1) / Math.hypot(x1 - x0, z1 - z0) / 0.7071).translate(cx, hh + 0.88, (z0 + z1) / 2 + 0.05);
    g.add(solid(rg, nbRoof, { line: false }));
    // the windows on the street side, a light on in some
    const wins = [];
    for (let k = 0; k < 3; k++) {
      const wx = x0 + (x1 - x0) * (k + 0.5) / 3;
      for (const [y0, y1] of hh > 4 ? [[0.9, 2.3], [hh - 2.2, hh - 0.8]] : [[0.9, 2.3]]) wins.push([wx, y0, y1, lit.includes(k) && y0 > 1]);
    }
    const on = [], off = [];
    for (const [wx, y0, y1, l] of wins) (l ? on : off).push(box(wx - 0.6, wx + 0.6, y0, y1, z1, z1 + 0.03));
    if (off.length) g.add(new THREE.Mesh(merge(off), R.carGlass));
    if (on.length) g.add(new THREE.Mesh(merge(on), nbWin));
    // the white wall along the street, with a dark gate
    if (z1 > 9) {
      g.add(solid(box(x0 - 0.6, x1 + 0.6, 0, 1.9, FZ - 0.1, FZ + 0.1), nbWall, { line: false }));
      g.add(solid(box(cx - 1.6, cx + 1.6, 0.05, 1.75, FZ + 0.1, FZ + 0.14), R.black, { line: false }));
    }
    scene.add(g);
    trees.push({ obj: g, a: 4.96, b: 5.2 });
  }
  // shrubs in the front garden, along the side wall and along the street; greenery in the planter before the arch, on the
  // terrace (a small tree in its corner, as in the render) and in the number's planter: low domes of leaf cards.
  // [x, z, size, the height they stand on]
  for (const [x, z, s, y] of [[3.0, 14.2, 0.36, 0], [3.7, 14.35, 0.4, 0], [4.35, 14.1, 0.32, 0], [7.5, 13.2, 0.4, 0], [7.55, 11.3, 0.36, 0], [7.5, 8.6, 0.4, 0], [7.55, 5.6, 0.36, 0],
    [-0.7, 15.2, 0.42, 0], [8.7, 15.2, 0.42, 0],
    ...[0.55, 0.95, 1.35, 1.75, 2.15, 2.55, 2.95, 3.35, 3.7].map((x, k) => [x, 13.36 + (k % 2) * 0.08, 0.3 + (k % 3) * 0.05, 3.5]),
    [4.3, 12.45, 0.55, FL], [4.9, 12.95, 0.32, FL], [5.25, 12.6, 0.3, FL],
    [2.95, FZ - 0.09, 0.2, 0.45], [3.45, FZ - 0.09, 0.22, 0.45], [3.95, FZ - 0.09, 0.2, 0.45]]) {
    const g = new THREE.Group(), r = rng(Math.round(x * 1000 + z * 10 + y * 7));
    const m = leafy(cards(r, [[0, s * 0.7, 0, s], [s * 0.4, s * 0.55, s * 0.2, s * 0.7], [-s * 0.4, s * 0.5, -s * 0.1, s * 0.7], [0, s * 0.2, s * 0.45, s * 0.6]], 70, s * 0.7, new THREE.Vector3(0, s * 0.4, 0), s * 1.2));
    if (s > 0.5) m.scale.set(0.8, 2.2, 0.8);   // the little tree on the terrace stands tall
    if (s <= 0.5) m.scale.y = 0.85;
    g.add(m); g.position.set(x, y, z);
    trees.push({ obj: g, a: 4.62 + x * 0.01, b: 4.8 + x * 0.01 });
    scene.add(g);
  }
  // a car in the garage, as in the render: a dark saloon, nose to the gate, its headlights on at dusk
  const headMat = new THREE.MeshStandardMaterial({ color: '#E8ECEE', emissive: '#FFF2DC', emissiveIntensity: 0, roughness: 0.2 });
  const tailMat = new THREE.MeshStandardMaterial({ color: '#5A0E10', emissive: '#FF2A1A', emissiveIntensity: 0, roughness: 0.3 });
  {
    const g = new THREE.Group(), L = 4.7, Wd = 1.84;
    // the body: a box rounded at its corners, lower at the nose and the tail
    const body = new THREE.BoxGeometry(Wd, 0.62, L, 8, 4, 24), p = body.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const t = Math.abs(z) / (L / 2), top = y > 0;
      if (top) y -= 0.16 * Math.max(0, t - 0.55) / 0.45 * (z > 0 ? 1.2 : 0.7);   // the bonnet and the boot slope down
      const pinch = 1 - 0.07 * Math.max(0, t - 0.7) / 0.3;                       // narrower at the ends
      x *= pinch * (top ? 0.97 : 1);
      if (!top) y += 0.04 * Math.max(0, t - 0.8) / 0.2;
      const ny = (p.getY(i) + 0.31) / 0.62, nx = Math.abs(p.getX(i)) / (Wd / 2);
      x *= 1 - 0.07 * ny ** 3;
      y -= 0.08 * nx ** 6 * ny ** 2;
      p.setXYZ(i, x, y, z);
    }
    body.computeVertexNormals(); body.translate(0, 0.53, 0);
    // the cabin: glass all round under a roof, set back from the nose
    const cab = new THREE.BoxGeometry(Wd * 0.86, 0.5, 2.5, 4, 2, 8), q = cab.attributes.position;
    for (let i = 0; i < q.count; i++) {
      let x = q.getX(i), y = q.getY(i), z = q.getZ(i);
      if (y > 0) { z = z > 0 ? z - 0.62 : z + 0.42; x *= 0.82; }
      q.setXYZ(i, x, y, z);
    }
    cab.computeVertexNormals(); cab.translate(0, 0.84 + 0.25, -0.25);
    const roofG = new THREE.BoxGeometry(Wd * 0.68, 0.035, 1.4).translate(0, 1.355, -0.35);
    g.add(solid(body, R.paint, { line: false }), solid(cab, R.carGlass, { line: false }), solid(roofG, R.paint, { line: false }));
    const tyres = [], rims = [];
    for (const [x, z] of [[-0.8, 1.45], [0.8, 1.45], [-0.8, -1.4], [0.8, -1.4]]) {
      tyres.push(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 24).rotateZ(Math.PI / 2).translate(x, 0.34, z));
      rims.push(new THREE.CylinderGeometry(0.22, 0.22, 0.25, 16).rotateZ(Math.PI / 2).translate(x, 0.34, z));
    }
    g.add(solid(merge(tyres), R.tyre, { line: false }), solid(merge(rims), R.rim, { line: false }));
    g.add(new THREE.Mesh(merge([box(-0.82, -0.46, 0.66, 0.74, L / 2 - 0.06, L / 2 + 0.005), box(0.46, 0.82, 0.66, 0.74, L / 2 - 0.06, L / 2 + 0.005)]), headMat));
    g.add(new THREE.Mesh(merge([box(-0.84, -0.4, 0.78, 0.84, -L / 2 - 0.005, -L / 2 + 0.06), box(0.4, 0.84, 0.78, 0.84, -L / 2 - 0.005, -L / 2 + 0.06)]), tailMat));
    g.position.set(6.35, 0, 12.2);
    trees.push({ obj: g, a: 4.6, b: 4.78 });
    scene.add(g);
  }
  // grass: blades over the lawns and the strip before the fence, which grow with the street and the planting
  const grass = (() => {
    const blade = new THREE.BufferGeometry();
    blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.014, 0, 0, 0.014, 0, 0, 0, 1, 0], 3));
    blade.setAttribute('normal', new THREE.Float32BufferAttribute([0.2, 0.95, 0.2, -0.2, 0.95, 0.2, 0, 1, 0], 3));
    const areas = [[-7, -0.05, -5, 15.3], [8.05, 15, -5, 15.3], [0, 8, -5, -0.05], [0.15, 7.85, 0.15, 1.0], [6.95, 7.85, 1.1, 9.2], [2.5, 4.7, 13.65, 14.75], [0.05, 7.95, 15.05, 15.35]], per = 320, r = rng(21);
    const count = areas.reduce((n, [x0, x1, z0, z1]) => n + Math.round((x1 - x0) * (z1 - z0) * per), 0);
    const m = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85 }), count);
    const o = new THREE.Object3D(), c = new THREE.Color();
    let i = 0;
    for (const [x0, x1, z0, z1] of areas) for (let k = Math.round((x1 - x0) * (z1 - z0) * per); k > 0; k--) {
      o.position.set(x0 + r() * (x1 - x0), 0, z0 + r() * (z1 - z0));
      o.rotation.set((r() - 0.5) * 0.5, r() * Math.PI * 2, (r() - 0.5) * 0.5);
      o.scale.set(0.8 + r() * 0.6, 0.07 + r() * 0.11, 1);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      c.setRGB(0.1 + r() * 0.06, 0.16 + r() * 0.08, 0.07 + r() * 0.04); m.setColorAt(i, c);
      i++;
    }
    m.receiveShadow = true;
    scene.add(m);
    return m;
  })();
  // warm light in the rooms, seen through the windows in the last chapter. These lights cast no shadow, so they shine
  // through walls: each one's reach stops short of the outside faces that look towards it. [x, y, z, reach]
  const inside = [[2.4, 2.3, 10.7, 2.4], [2.4, 2.3, 7.0, 2.3], [5.1, 2.3, 2.8, 1.9], [2.8, FL + 2.3, 10.7, 2.3], [6.2, FL + 2.0, 8.6, 1.4], [5.2, FL2 + 2.2, 6.0, 2.0], [5.1, FL + 2.3, 2.8, 1.9]].map(([x, y, z, reach]) => {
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
    ground: [tag('Living area', '4.8 × 2.9 m', 2.45, 2.2, 10.7), tag('Dining area', '4.7 × 4.2 m', 2.3, 2.2, 7.0), tag('Kitchen', '3.4 × 2.1 m', 1.4, 2.2, 3.9), tag('Bedroom 1', '3.4 × 3.1 m', 5.15, 2.2, 2.7)],
    upstairs: [tag("Master's bedroom", '5.6 × 2.9 m', 2.8, FL + 2.2, 10.7), tag('Bedroom 2', '3.5 × 3.1 m', 1.7, FL + 2.2, 2.7), tag('Bedroom 3', '3.4 × 3.1 m', 5.15, FL + 2.2, 2.7), tag('T&B', '2.4 × 2.6 m', 1.2, FL + 2.0, 5.6)],
    outside: [tag('Garage', '3.2 × 5.8 m', 6.4, 1.6, 12.4), tag('Balcony', '0.85 m deep', 2.15, FL + 1.4, 12.7), tag('Roof deck', '6.8 × 11.0 m', 2.0, FL2 + 1.3, 5.5)],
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
    uRise3.value = seg(s, 4.02, 4.32);
    wallGroups[2].visible = uRise3.value > 0;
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
    hemi.intensity = 0.55 + 0.05 * gk;
    sky.color.lerpColors(SKY_DAY, SKY_DUSK, gk);
    sky.intensity = 1.5 - 0.45 * gk;
    scene.environmentIntensity = 0.45 - 0.15 * gk;
    for (const l of inside) l.intensity = gk * 7;
    headMat.emissiveIntensity = gk * 1.4; tailMat.emissiveIntensity = gk * 1.2;
    for (const m of nbWins) m.emissiveIntensity = gk * 0.9;
    for (const l of spots) { l.intensity = gk * 14; l.visible = l.castShadow = gk > 0; }
    for (const l of lanterns) { l.intensity = gk * 3; l.visible = gk > 0; }
    for (const g of glows) { g.material.opacity = gk * 0.6; g.visible = gk > 0; }
    blindMat.emissiveIntensity = gk * 0.8;
    stripMat.emissiveIntensity = gk * 2.4;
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
    lampMat.color.lerpColors(LAMP_OFF, LAMP_ON, gk).multiplyScalar(1 + 5 * gk);
    outMat.uniforms.bloomK.value = gk;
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
    if (outMat.uniforms.bloomK.value > 0) [outMat.uniforms.bloom1.value, outMat.uniforms.bloom2.value] = bloom(rtSum.texture, W, Hh);
    else outMat.uniforms.bloom1.value = outMat.uniforms.bloom2.value = null;
    renderer.setRenderTarget(null); renderer.clear(); renderer.render(outScene, quadCam);
    return { s: +s.toFixed(3) };
  }
  return { setup, frame };
}
