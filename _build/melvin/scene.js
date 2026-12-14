// The Melvin house model, from its floor plan to the finished house, for the scroll story on its page.
// Runs in a browser (index.html), driven frame by frame by render.mjs, which saves the frames the page scrubs through.
// See docs/melvin-story.md.
//
// Units are metres. The plan is the architect's ground floor plan (MELVIN MODEL HOUSE SABATAN FLOORPLAN.pdf): 8 by
// 10 metres, grid A to D across, grid 1 (the back) to grid 4 (the street). x runs from grid A (the left, seen from the
// street) to grid D; z from grid 1 to grid 4, and on past it to the sidewalk and the road; y is up.
// The walls, openings and furniture are traced by hand from the plan (the plan is simple and has one floor); the
// sizes in the labels are measured on it, wall centre to wall centre, rounded to 10 cm.
// The finishes (wood cladding, the white fascia, the steel carport, the slatted fence) follow the developer's render.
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
    g.fillStyle = '#F3F0EA'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, rng(1), 9000, 0.05, 3);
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
    g.fillStyle = '#6E9A4A'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 7000; i++) {
      const c = [[100, 140, 66], [116, 154, 76], [92, 130, 60], [124, 160, 82]][Math.floor(r() * 4)];
      g.fillStyle = `rgba(${c},.6)`; g.fillRect(r() * w, r() * h, 3, 5);
    }
  }),
  // asphalt: 3 m a tile
  asphalt: () => canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#7C7B78'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, rng(8), 9000, 0.06, 3);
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

/* ---------- materials ---------- */
// Each piece of the house has its colour in the white model and its real finish. uReal (0 to 1) mixes from the one
// to the other; walls also rise out of their plan (uRise, 0 to 1), each a little after the ones behind it.
const uReal = { value: 0 };
const uRise = { value: 0 };
const mixed = [];
const tiled = (t, rep) => { if (!t) return null; t = t.clone(); t.needsUpdate = true; t.repeat.set(1 / rep, 1 / rep); return t; };
function finish({ real = '#FFFFFF', white = '#F4F4F1', map = null, rep = 1, normal = null, nscale = 1, rough = 0.9, metal = 0, rise = false, ...opts }) {
  const m = new THREE.MeshStandardMaterial({ color: real, map: tiled(map, rep), roughness: rough, metalness: metal, ...opts });
  if (normal) { m.normalMap = tiled(normal, rep); m.normalScale.set(nscale, nscale); }
  const uWhite = { value: new THREE.Color(white) };
  m.onBeforeCompile = sh => {
    sh.uniforms.uReal = uReal; sh.uniforms.uWhite = uWhite;
    sh.fragmentShader = 'uniform float uReal;\nuniform vec3 uWhite;\n' +
      sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb = mix(uWhite, diffuseColor.rgb, uReal);');
    if (rise) riseShader(sh);
  };
  m.customProgramCacheKey = () => (rise ? 'rise-real' : 'real');
  mixed.push(m);
  return m;
}
// the walls come up as a wave from the back of the plan to the street
function riseShader(sh) {
  sh.uniforms.uRise = uRise;
  sh.vertexShader = 'uniform float uRise;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec4 wp = modelMatrix * vec4(position, 1.0);
      float d = clamp(wp.z / 10.0, 0.0, 1.0) * 0.4;
      float k = clamp(uRise * 1.4 - d, 0.0, 1.0);
      k = k * k * (3.0 - 2.0 * k);
      transformed.y *= max(k, 0.0004); }`);
}
function riseDepth() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = riseShader;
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

/* ---------- the plan: walls with their openings ---------- */
// A wall runs along x ('x') or z ('z') from a to b, and across from c0 to c1. Openings: [from, to, sill, head, kind],
// kind 'w' a window, 'd' a door (a doorway when it has no leaf), 'dw' the main door, with a wood leaf.
const OUTER = 'outer', INNER = 'inner';
const WALLS = [
  // the back wall, grid 1
  { ax: 'x', a: 1.275, b: 8.0, c: [0, EXT], kind: OUTER },
  // the kitchen's wall on the service area: the back door (D2) and the window over the sink (W4)
  { ax: 'z', a: EXT, b: 4.32, c: [1.275, 1.275 + EXT], kind: OUTER, out: -1, open: [[0.25, 0.95, 0, 2.1, 'd'], [2.55, 3.5, 1.1, 2.1, 'w']] },
  // the kitchen's front wall, on the carport: window W4
  { ax: 'x', a: 1.275, b: 2.875 + EXT, c: [4.17, 4.32], kind: OUTER, out: 1, open: [[1.55, 2.75, 1.1, 2.1, 'w']] },
  // bedroom 1's wall on the carport: the main door (D1) and window W3
  { ax: 'z', a: 4.17, b: 8.425, c: [2.875, 2.875 + EXT], kind: OUTER, clad: -1, out: -1, open: [[4.5, 5.4, 0, 2.1, 'dw'], [6.5, 7.8, 0.9, 2.1, 'w']] },
  // bedroom 1's front wall, grid 3: windows W2 and W1
  { ax: 'x', a: 2.875, b: 8.0, c: [8.425 - EXT, 8.425], kind: OUTER, clad: 1, out: 1, open: [[3.6, 5.1, 0.9, 2.1, 'w'], [6.85, 7.35, 1.5, 2.1, 'w']] },
  // the right wall, grid D
  { ax: 'z', a: 0, b: 8.425, c: [8.0 - EXT, 8.0], kind: OUTER },
  // inside: the kitchen's wall on the living room
  { ax: 'z', a: 1.8, b: 4.17, c: [2.875, 2.875 + INT], kind: INNER },
  // the toilet and bath: its wall on the dining area, with its door (D3), and its wall on bedroom 2
  { ax: 'z', a: EXT, b: 1.42, c: [5.55, 5.55 + INT], kind: INNER, open: [[0.7, 1.32, 0, 2.1, 'd']] },
  { ax: 'x', a: 5.37, b: 8.0 - EXT, c: [1.42, 1.42 + INT], kind: INNER },
  // bedroom 2: its wall on the living room, and its wall on the hall with its door (D2)
  { ax: 'z', a: 1.42, b: 4.6, c: [5.37, 5.37 + INT], kind: INNER },
  { ax: 'x', a: 5.37, b: 6.6, c: [4.5, 4.6], kind: INNER, open: [[5.72, 6.42, 0, 2.1, 'd']] },
  // the hall's wall, and the wall between the two bedrooms
  { ax: 'z', a: 4.5, b: 5.67, c: [6.5, 6.6], kind: INNER },
  { ax: 'x', a: 6.6, b: 8.0 - EXT, c: [5.06, 5.16], kind: INNER },
  // bedroom 1's wall on the living room and the hall, with its door (D2)
  { ax: 'x', a: 2.875, b: 6.6, c: [5.57, 5.67], kind: INNER, open: [[5.75, 6.45, 0, 2.1, 'd']] },
];
// the boundary walls of the lot, round the service area and the carport, lower than the house
const BOUNDARY = [
  { ax: 'z', a: 0, b: 9.9, c: [0, EXT], h: 2.0 },
  { ax: 'x', a: EXT, b: 1.275, c: [0, EXT], h: 2.0 },
];

// the pieces of one wall: solid between the openings, under each window and over each opening
function wallPieces(w, h = H) {
  const [c0, c1] = w.c, out = [], open = (w.open || []).slice().sort((p, q) => p[0] - q[0]);
  const at = (a, b, y0, y1) => out.push(w.ax === 'x' ? box(a, b, y0, y1, c0, c1) : box(c0, c1, y0, y1, a, b));
  let from = w.a;
  for (const [a, b, sill, head] of open) {
    if (a > from) at(from, a, 0, h);
    if (sill > 0) at(a, b, 0, sill);
    if (head < h) at(a, b, head, h);
    from = b;
  }
  if (w.b > from) at(from, w.b, 0, h);
  return out;
}

// the rooms, for their floors and their labels: [name, size, x0, x1, z0, z1, floor, label x, label z]
const ROOMS = [
  ['Service area', '1.3 × 4.2 m', EXT, 1.275, EXT, 4.17, 'concrete', 0.7, 2.3, true],
  ['Kitchen', '1.6 × 4.2 m', 1.275 + EXT, 2.875, EXT, 4.17, 'tiles', 2.15, 2.6],
  ['Living and dining', '2.5 × 5.5 m', 2.875 + INT, 5.37, EXT, 5.57, 'tiles', 4.15, 2.9],
  ['Toilet and bath', '2.3 × 1.4 m', 5.55 + INT, 8.0 - EXT, EXT, 1.42, 'bath', 6.8, 0.8],
  ['Bedroom 2', '2.5 × 3.1 m', 5.37 + INT, 8.0 - EXT, 1.42 + INT, 4.5, 'planks', 6.75, 3.0],
  ['', '', 6.6, 8.0 - EXT, 4.5, 5.06, 'planks'],
  ['Hall', '', 5.47, 6.5, 4.6, 5.57, 'tiles'],
  ['Bedroom 1', '5.0 × 2.8 m', 2.875 + EXT, 8.0 - EXT, 5.67, 8.425 - EXT, 'planks', 5.4, 7.0],
  ['', '', 6.6, 8.0 - EXT, 5.16, 5.67, 'planks'],
  ['Carport', '2.9 × 5.7 m', EXT, 2.875, 4.32, 9.9, 'concrete', 1.5, 7.1, true],
  ['Front yard', '5.0 × 1.6 m', 2.875 + EXT, 8.0, 8.425, 9.9, 'grass', 5.4, 9.17],
];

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

// Camera keys in story time: 0 to 6, one unit per chapter (intro, rooms, bedrooms, living, outside, visit).
// az: degrees round the house, 0 straight from the street, negative from the left. el: degrees above the ground.
// sx, sy: how far the picture is shifted (a share of the frame) to keep the house clear of that chapter's panel.
// The camera moves all the time and always the same way: it turns slowly round to the left, from straight above to the
// front-left, and comes down, one key a chapter, so it never swings back. On desktop the panels all stand on the left
// and the house stays on the right until the last chapter, where it comes to the middle.
const CAMERA = {
  desktop: [
    { s: 0, tx: 4.0, ty: 0, tz: 4.6, az: 0, el: 89.5, dist: 28.5, fov: 30, sx: 0.21, sy: 0 },
    { s: 1, tx: 4.0, ty: 0, tz: 4.8, az: -6, el: 78, dist: 27.5, fov: 30, sx: 0.19, sy: -0.02 },
    { s: 2, tx: 4.2, ty: 0.3, tz: 5.0, az: -11, el: 67, dist: 26, fov: 30, sx: 0.17, sy: -0.04 },
    { s: 3, tx: 4.2, ty: 0.5, tz: 4.9, az: -17, el: 59, dist: 25, fov: 30, sx: 0.17, sy: -0.04 },
    { s: 4, tx: 4.1, ty: 0.8, tz: 5.2, az: -22, el: 49, dist: 25, fov: 30, sx: 0.17, sy: -0.05 },
    { s: 5, tx: 4.1, ty: 1.3, tz: 5.8, az: -24, el: 21, dist: 24, fov: 30, sx: 0.12, sy: 0.02 },
    { s: 6, tx: 4.2, ty: 1.5, tz: 6.0, az: -26, el: 5, dist: 17.5, fov: 30, sx: 0, sy: 0.08 },
  ],
  // phone panels: at the top in every chapter but the last, which stands at the bottom
  mobile: [
    { s: 0, tx: 4.0, ty: 0, tz: 4.8, az: 0, el: 89.5, dist: 19.5, fov: 62, sx: 0, sy: -0.2 },
    { s: 1, tx: 4.0, ty: 0, tz: 4.9, az: -6, el: 78, dist: 19.5, fov: 62, sx: 0, sy: -0.2 },
    { s: 2, tx: 4.2, ty: 0.3, tz: 5.0, az: -11, el: 67, dist: 21, fov: 62, sx: 0, sy: -0.2 },
    { s: 3, tx: 4.2, ty: 0.5, tz: 4.9, az: -17, el: 59, dist: 21.5, fov: 62, sx: 0, sy: -0.2 },
    { s: 4, tx: 4.1, ty: 0.8, tz: 5.2, az: -22, el: 49, dist: 22, fov: 62, sx: 0, sy: -0.2 },
    { s: 5, tx: 4.1, ty: 1.3, tz: 5.8, az: -24, el: 21, dist: 23, fov: 62, sx: 0, sy: -0.1 },
    { s: 6, tx: 4.2, ty: 1.6, tz: 6.0, az: -26, el: 6, dist: 20, fov: 62, sx: 0, sy: 0.12 },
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
  // moved a little across its disc, and one more light from a different point of the sky, with its shadows. Averaged,
  // they give smooth edges, soft shadows, and the soft darkening of corners and contact that the sky's light makes
  // (ambient occlusion). The scene is drawn without a background into a float target; the composite below maps its
  // light to the screen (Khronos PBR Neutral, which keeps white white) and lays it over the background colour, or over
  // the sky in the last chapter.
  const scene = new THREE.Scene();
  scene.background = null;
  const FOG_BG = new THREE.Color(BG), HORIZON = new THREE.Color('#DCCBB4');
  scene.fog = new THREE.Fog(BG, 55, 140);
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.5, 600);

  const hemi = new THREE.HemisphereLight('#FFFFFF', '#CFC8BA', 0.55);
  scene.add(hemi);
  const SUN_AT = new THREE.Vector3(-10, 22, 16), SUN_LOW = new THREE.Vector3(-17, 11, 14);
  const sun = new THREE.DirectionalLight('#FFFFFF', 2.6);
  sun.target.position.set(4, 0, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 90 });
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 2;
  scene.add(sun, sun.target);
  const SUN_DAY = new THREE.Color('#FFFFFF'), SUN_GOLD = new THREE.Color('#FFD2A0');
  // the sky's light, from a different direction each pass
  const sky = new THREE.DirectionalLight('#EEF3FA', 1.5);
  sky.target.position.set(4, 0, 5);
  sky.castShadow = true;
  sky.shadow.mapSize.set(2048, 2048);
  Object.assign(sky.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 });
  sky.shadow.bias = -0.0005;
  sky.shadow.normalBias = 0.03;
  sky.shadow.radius = 3;
  scene.add(sky, sky.target);

  // reflections: a soft sky, warm at the horizon, for the glass and the metal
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
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tex; uniform vec3 bg, skyTop, skyHor; uniform float skyK, exposure; varying vec2 vUv;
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
        vec3 back = mix(bg, mix(skyHor, skyTop, smoothstep(0.35, 1.0, vUv.y)), skyK);
        gl_FragColor = vec4(mix(back, c, clamp(s.a, 0.0, 1.0)), 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  // bg, skyTop and skyHor are used as they are written (sRGB), not converted
  for (const k of ['bg', 'skyTop', 'skyHor']) outMat.uniforms[k].value.convertLinearToSRGB();
  const outScene = quad(outMat);

  // the ground: only the shadows show on it, over the background colour
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#3A3830', opacity: 0.32 }));
  ground.position.y = 0.001; ground.receiveShadow = true; ground.renderOrder = -2;
  scene.add(ground);

  // the sheet the plan is drawn on, with its dimensions
  // (the sheet is the composite's background colour: PAPER, turning into BG in the second chapter)
  const PAPER = new THREE.Color('#F1F0EB').convertLinearToSRGB(), BG_SRGB = new THREE.Color(BG).convertLinearToSRGB();
  const sunAt = SUN_AT.clone();

  const edgeMats = [];
  const edges = (geo, rise) => {
    const m = new THREE.LineBasicMaterial({ color: '#7E7E79', transparent: true, opacity: 0.5 });
    if (rise) { m.onBeforeCompile = riseShader; m.customProgramCacheKey = () => 'rise-line'; }
    edgeMats.push(m);
    return new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), m);
  };
  const solid = (geo, mat, { rise = false, line = true } = {}) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    if (rise) mesh.customDepthMaterial = riseDepth();
    if (line) mesh.add(edges(geo, rise));
    return mesh;
  };

  const T = Object.fromEntries(Object.entries(TEX).map(([k, f]) => [k, f()]));
  const N = Object.fromEntries(Object.entries(NORM).map(([k, f]) => [k, f()]));
  const F = {
    plaster: finish({ real: '#FFFFFF', map: T.plaster, rep: 2, normal: N.plaster, nscale: 0.5, rise: true }),
    wood: finish({ real: '#F2EAE4', map: T.wood, rep: 1.2, normal: N.wood, nscale: 1.2, rough: 0.62, rise: true }),
    boundary: finish({ real: '#E9E6DF', map: T.plaster, rep: 2, normal: N.plaster, nscale: 0.6, rise: true }),
    glass: finish({ real: '#2F3D45', white: '#B9C8CC', rough: 0.04, metal: 0.6, transparent: true, opacity: 0.58, envMapIntensity: 2.2, rise: true }),
    frame: finish({ real: '#232321', white: '#E2E2DE', rough: 0.4, metal: 0.6, rise: true }),
    sill: finish({ real: '#F4F2EE', map: T.plaster, rep: 2, rough: 0.7, rise: true }),
  };

  /* --- the walls, from the plan --- */
  const wallGeos = [], cladGeos = [], glassGeos = [], frameGeos = [], sillGeos = [];
  const planGeos = [], planLight = [];
  for (const w of WALLS) {
    const pieces = wallPieces(w);
    wallGeos.push(...pieces);
    // the plan: what stands on the floor, in ink; the windows in a lighter line
    const [c0, c1] = w.c;
    let from = w.a;
    const ink = (a, b, light) => (light ? planLight : planGeos).push({ w, a, b, c0, c1 });
    for (const [a, b, sill, , kind] of (w.open || []).slice().sort((p, q) => p[0] - q[0])) {
      if (a > from) ink(from, a);
      if (kind === 'w') ink(a, b, true);
      from = b;
    }
    if (w.b > from) ink(from, w.b);
    // windows: glass in a dark frame; the main door: a wood leaf
    for (const [a, b, sill, head, kind] of w.open || []) {
      const at = (p, q, y0, y1, d0, d1) => (w.ax === 'x' ? box(p, q, y0, y1, d0, d1) : box(d0, d1, y0, y1, p, q));
      const mid = (c0 + c1) / 2;
      if (kind === 'w') {
        glassGeos.push(at(a, b, sill, head, mid - 0.01, mid + 0.01));
        const f = 0.05;
        frameGeos.push(at(a, b, sill, sill + f, c0 - 0.01, c1 + 0.01), at(a, b, head - f, head, c0 - 0.01, c1 + 0.01),
          at(a, a + f, sill, head, c0 - 0.01, c1 + 0.01), at(b - f, b, sill, head, c0 - 0.01, c1 + 0.01));
        if (b - a > 1) frameGeos.push(at((a + b) / 2 - 0.025, (a + b) / 2 + 0.025, sill, head, mid - 0.03, mid + 0.03));
        // a sill under the window, standing out from the wall outside
        if (w.out) { const face = w.out > 0 ? c1 : c0; sillGeos.push(at(a - 0.05, b + 0.05, sill - 0.06, sill, Math.min(face, face + 0.09 * w.out), Math.max(face, face + 0.09 * w.out))); }
      } else {
        // every doorway has its frame; the leaves are hung below (DOORS)
        frameGeos.push(at(a, a + 0.04, 0, head, c0 - 0.01, c1 + 0.01), at(b - 0.04, b, 0, head, c0 - 0.01, c1 + 0.01), at(a, b, head - 0.04, head, c0 - 0.01, c1 + 0.01));
        // the main door gets a black casing standing proud of the cladding outside, so the door reads from the street
        if (kind === 'dw' && w.out) {
          const face = w.out > 0 ? c1 : c0, o = [Math.min(face, face + 0.06 * w.out), Math.max(face, face + 0.06 * w.out)];
          frameGeos.push(at(a - 0.06, a + 0.02, 0, head + 0.06, ...o), at(b - 0.02, b + 0.06, 0, head + 0.06, ...o), at(a - 0.06, b + 0.06, head - 0.02, head + 0.06, ...o));
        }
      }
    }
    // wood cladding on the outside face of the front walls, between the openings, as in the render
    if (w.clad) {
      const skin = 0.03, out = w.clad > 0 ? [w.c[1], w.c[1] + skin] : [w.c[0] - skin, w.c[0]];
      for (const g of wallPieces({ ...w, c: out }, H)) cladGeos.push(g);
    }
  }
  const walls = new THREE.Group();
  scene.add(walls);
  walls.add(solid(merge(wallGeos), F.plaster, { rise: true }));
  walls.add(solid(merge(cladGeos), F.wood, { rise: true, line: false }));
  walls.add(solid(merge(BOUNDARY.flatMap(b => wallPieces(b, b.h))), F.boundary, { rise: true }));
  const glass = new THREE.Mesh(merge(glassGeos), F.glass);
  glass.customDepthMaterial = riseDepth(); glass.renderOrder = 3;
  walls.add(glass);
  walls.add(solid(merge(frameGeos), F.frame, { rise: true, line: false }));
  walls.add(solid(merge(sillGeos), F.sill, { rise: true, line: false }));

  // the plan, drawn on the paper: each wall grows along its length from one end, the outer walls first, round from
  // the back left corner, then the inner walls from the back to the street
  const uDraw = { value: 0 };
  const drawer = m => {
    m.onBeforeCompile = sh => {
      sh.uniforms.uDraw = uDraw;
      sh.vertexShader = 'uniform float uDraw;\nattribute vec2 aStart;\nattribute vec2 aDir;\nattribute float aDelay;\n' +
        sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { float k = clamp((uDraw - aDelay) / 0.2, 0.0, 1.0);
          k = 1.0 - (1.0 - k) * (1.0 - k);
          float a = dot(transformed.xz - aStart, aDir);
          transformed.xz -= aDir * a * (1.0 - k); }`);
    };
    m.customProgramCacheKey = () => 'drawer';
    return m;
  };
  const planMesh = (list, color, y) => {
    const geos = list.map(({ w, a, b, c0, c1 }) => {
      const [x0, x1, z0, z1] = w.ax === 'x' ? [a, b, c0, c1] : [c0, c1, a, b];
      const g = plane(x0, x1, z0, z1, 0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const delay = w.kind === OUTER || !w.kind
        ? 0.4 * (((Math.atan2(cz - 5, cx - 4) + Math.PI) / (2 * Math.PI) + 0.62) % 1)
        : 0.42 + 0.36 * clamp01(cz / 6);
      const n = g.attributes.position.count, along = w.ax === 'x';
      g.setAttribute('aStart', new THREE.Float32BufferAttribute(new Array(n).fill(0).flatMap(() => [x0, z0]), 2));
      g.setAttribute('aDir', new THREE.Float32BufferAttribute(new Array(n).fill(0).flatMap(() => (along ? [1, 0] : [0, 1])), 2));
      g.setAttribute('aDelay', new THREE.Float32BufferAttribute(new Array(n).fill(delay), 1));
      return g;
    });
    const m = new THREE.Mesh(merge(geos), drawer(new THREE.MeshBasicMaterial({ color, transparent: true })));
    m.position.y = y;
    scene.add(m);
    return m;
  };
  const boundaryPlan = BOUNDARY.map(b => ({ w: b, a: b.a, b: b.b, c0: b.c[0], c1: b.c[1] }));
  const plan = [planMesh([...planGeos, ...boundaryPlan], '#1F2226', 0.006), planMesh(planLight, '#8C9196', 0.005)];

  // the dimensions on the sheet, in metres, as the plan gives them: 8 m across and 10 m deep, and the grid between
  const dims = new THREE.Mesh(new THREE.PlaneGeometry(15, 17).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
    transparent: true, opacity: 0, depthWrite: false,
    map: canvasTexture(1500, 1700, (g) => {
      const px = x => (x + 3.5) * 100, pz = z => (z + 3.3) * 100;   // the sheet runs from x -3.5 and z -3.3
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
      run([0, 5.075, 6.65, 8], -0.8, false, L(['5.08', '1.58', '1.35']), 1);
      run([0, 10], -1.75, true, L(['10.00 m'], true), 1);
      run([0, 5.1, 8.425, 10], -0.8, true, L(['5.10', '3.33', '1.58']), 1);
      run([0, 2.875, 8], 10.85, false, L(['2.88', '5.13']), -1);
    }, false),
  }));
  dims.position.set(4, 0.004, 5.2);
  scene.add(dims);

  /* --- the floors, room by room, and their labels --- */
  const floorMats = { concrete: [T.concrete, 2], tiles: [T.tiles, 1.2], bath: [T.bath, 0.6], planks: [T.planks, 1.6], grass: [T.grass, 1.5] };
  const floors = ROOMS.map(([, , x0, x1, z0, z1, kind]) => {
    const [map, rep] = floorMats[kind];
    const t = map.clone(); t.needsUpdate = true; t.repeat.set(1 / rep, 1 / rep);
    const m = new THREE.Mesh(plane(x0, x1, z0, z1, 0.012), new THREE.MeshStandardMaterial({ map: t, roughness: kind === 'tiles' || kind === 'bath' ? 0.45 : 0.9, transparent: true, opacity: 0 }));
    m.receiveShadow = true; m.renderOrder = 1;
    scene.add(m);
    return m;
  });
  // a label painted on the floor: the room's name and its size
  const floorLabels = ROOMS.filter(r => r[0] && r[1]).map(([name, size, , , , , , lx, lz, turn]) => {
    const tex = canvasTexture(1024, 300, (g, w, h) => {
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.fillStyle = '#16181B'; g.font = `800 92px ${FONT}`;
      g.fillText(name.toUpperCase(), w / 2, 130, w - 20);
      g.fillStyle = '#7A5A1E'; g.font = `700 78px ${FONT}`;
      g.fillText(size, w / 2, 245, w - 20);
    }, false);
    const wide = name.length > 12 ? 2.5 : 2.0;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, wide * 300 / 1024).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false }));
    if (turn) m.rotation.y = Math.PI / 2;
    m.position.set(lx, 0.02, lz); m.renderOrder = 2;
    scene.add(m);
    return m;
  });

  /* --- the furniture, from the plan, in the white model and then in its colours --- */
  const pops = [];   // { obj, a, b }
  // furniture: in its colours from the start, in the white model, so the beds and the rooms read at once
  const plainMat = ({ real, map = null, rep = 1, rough = 0.9, metal = 0 }) => {
    if (map) { map = map.clone(); map.needsUpdate = true; map.repeat.set(1 / rep, 1 / rep); }
    return new THREE.MeshStandardMaterial({ color: real, map, roughness: rough, metalness: metal });
  };
  const fset = {
    woodLight: plainMat({ real: '#FFFFFF', map: T.planks, rep: 1.0, rough: 0.7 }),
    woodDark: plainMat({ real: '#B07A55', map: T.wood, rep: 0.8, rough: 0.7 }),
    linen: plainMat({ real: '#F6F3EC', rough: 0.95 }),
    gold: plainMat({ real: '#C9A35E', rough: 0.85 }),
    fabric: plainMat({ real: '#77726B', rough: 0.95 }),
    stone: plainMat({ real: '#2F2F31', rough: 0.4 }),
    white: plainMat({ real: '#FAFAF8', rough: 0.35 }),
    steel: plainMat({ real: '#B9BCBF', rough: 0.35, metal: 0.6 }),
    black: plainMat({ real: '#151517', rough: 0.3 }),
  };
  const piece = (geos, mat, a, b) => {
    const g = new THREE.Group();
    for (const geo of geos) g.add(solid(geo, mat));
    pops.push({ obj: g, a, b });
    scene.add(g);
    return g;
  };
  // The doors, from the plan, each hung at its hinge; in wood from the start. The inside doors stand open the way the
  // plan swings them, so they show from above. The main door (D1) stays shut: open, its leaf would lie behind bedroom
  // 1's wall and never be seen; shut, it is a dark walnut panel with a long steel pull in the white wall on the carport,
  // seen in every chapter. hinge [x, z]; open: the way the leaf points, in degrees (0 along +x, 90 along -z); w: width.
  const DOORS = [
    { name: 'D1', hinge: [2.95, 5.37], w: 0.84, open: 90, main: true },
    { name: 'D2 service', hinge: [1.35, 0.28], w: 0.64, open: -8 },
    { name: 'D3 toilet and bath', hinge: [5.6, 1.3], w: 0.58, open: 12 },
    { name: 'D2 bedroom 2', hinge: [5.76, 4.55], w: 0.64, open: 78 },
    { name: 'D2 bedroom 1', hinge: [6.42, 5.62], w: 0.64, open: 260 },
  ];
  const doorWood = { main: plainMat({ real: '#3A2519', map: T.wood, rep: 0.9, rough: 0.45 }), groove: plainMat({ real: '#24170F', rough: 0.7 }), inner: plainMat({ real: '#B98A63', map: T.woodH, rep: 1.2, rough: 0.6 }) };
  const handle = plainMat({ real: '#C9CCCF', rough: 0.25, metal: 0.9 });
  DOORS.forEach(d => {
    const pivot = new THREE.Group(), leaf = new THREE.Group();
    leaf.add(solid(box(0.02, d.w, 0, 2.06, -0.022, 0.022), d.main ? doorWood.main : doorWood.inner));
    if (d.main) for (let y = 0.35; y < 2.0; y += 0.42) leaf.add(solid(box(0.08, d.w - 0.2, y, y + 0.02, -0.025, 0.025), doorWood.groove, { line: false }));   // grooves
    if (d.main) leaf.add(solid(merge([box(d.w - 0.13, d.w - 0.1, 0.6, 1.6, -0.08, -0.05), box(d.w - 0.13, d.w - 0.1, 0.6, 1.6, 0.05, 0.08),
      box(d.w - 0.125, d.w - 0.105, 0.68, 0.7, -0.05, 0.05), box(d.w - 0.125, d.w - 0.105, 1.5, 1.52, -0.05, 0.05)]), handle, { line: false }));   // the long pull, both faces
    else leaf.add(solid(merge([box(d.w - 0.1, d.w - 0.07, 0.95, 1.1, -0.06, 0.06), box(d.w - 0.22, d.w - 0.07, 1.0, 1.03, -0.07, 0.07)]), handle, { line: false }));
    pivot.add(leaf);
    pivot.position.set(d.hinge[0], 0, d.hinge[1]);
    pivot.rotation.y = d.open * Math.PI / 180;
    scene.add(pivot);
    pops.push({ obj: pivot, a: 2.36, b: 2.56 });
  });
  // a bed: frame, mattress, cover and two pillows; the head at z0 (or at x0 when along x)
  function bed(x0, x1, z0, z1, a) {
    piece([box(x0, x1, 0, 0.32, z0, z1), box(x0, x1, 0, 1.0, z0, z0 + 0.08)], fset.woodLight, a, a + 0.2);
    piece([box(x0 + 0.04, x1 - 0.04, 0.32, 0.52, z0 + 0.1, z1 - 0.04)], fset.linen, a + 0.03, a + 0.23);
    piece([box(x0 + 0.02, x1 - 0.02, 0.5, 0.56, z0 + (z1 - z0) * 0.45, z1 - 0.02)], fset.gold, a + 0.06, a + 0.26);
    const pw = (x1 - x0 - 0.3) / 2;
    piece([box(x0 + 0.1, x0 + 0.1 + pw, 0.52, 0.66, z0 + 0.14, z0 + 0.5), box(x1 - 0.1 - pw, x1 - 0.1, 0.52, 0.66, z0 + 0.14, z0 + 0.5)], fset.white, a + 0.08, a + 0.28);
  }
  bed(3.6, 5.0, 5.73, 7.66, 2.42);
  bed(6.1, 7.3, 1.57, 3.53, 2.46);
  // nightstands
  piece([box(3.05, 3.5, 0, 0.55, 5.75, 6.25), box(5.1, 5.55, 0, 0.55, 5.75, 6.25), box(5.55, 6.0, 0, 0.55, 1.6, 2.05), box(7.38, 7.82, 0, 0.55, 1.6, 2.05)], fset.woodDark, 2.5, 2.7);
  // living room: the sofa against the kitchen wall, an armchair, the coffee table, the TV on its console
  piece([box(3.0, 3.75, 0, 0.42, 2.15, 3.9), box(3.0, 3.22, 0, 0.82, 2.15, 3.9), box(3.0, 3.75, 0, 0.62, 2.15, 2.33), box(3.0, 3.75, 0, 0.62, 3.72, 3.9)], fset.fabric, 2.55, 2.75);
  piece([box(4.0, 4.65, 0, 0.42, 4.0, 4.6), box(4.0, 4.65, 0, 0.8, 4.42, 4.6), box(4.0, 4.14, 0, 0.6, 4.0, 4.6), box(4.51, 4.65, 0, 0.6, 4.0, 4.6)], fset.fabric, 2.58, 2.78);
  piece([box(4.3, 4.8, 0, 0.4, 3.0, 3.5)], fset.woodDark, 2.6, 2.8);
  piece([box(5.12, 5.37, 0, 0.5, 2.2, 3.85)], fset.woodDark, 2.6, 2.8);
  piece([box(5.25, 5.3, 0.7, 1.4, 2.45, 3.6)], fset.black, 2.62, 2.82);
  // dining: a table against the back wall, three chairs
  piece([box(3.7, 4.5, 0.72, 0.76, 0.2, 0.95), box(3.75, 3.8, 0, 0.72, 0.25, 0.3), box(4.4, 4.45, 0, 0.72, 0.25, 0.3), box(3.75, 3.8, 0, 0.72, 0.85, 0.9), box(4.4, 4.45, 0, 0.72, 0.85, 0.9)], fset.woodDark, 2.6, 2.8);
  piece([box(3.3, 3.62, 0, 0.45, 0.4, 0.75), box(3.3, 3.36, 0, 0.9, 0.4, 0.75), box(4.58, 4.9, 0, 0.45, 0.4, 0.75), box(4.84, 4.9, 0, 0.9, 0.4, 0.75), box(3.92, 4.28, 0, 0.45, 1.03, 1.35), box(3.92, 4.28, 0, 0.9, 1.29, 1.35)], fset.gold, 2.64, 2.84);
  // kitchen: the counter along the service-area wall with the sink, the counter by the window with the stove, the
  // refrigerator
  piece([box(1.43, 2.0, 0, 0.86, 1.8, 3.62), box(2.0, 2.87, 0, 0.86, 3.6, 4.16)], fset.white, 2.62, 2.82);
  piece([box(1.42, 2.02, 0.86, 0.9, 1.8, 3.64), box(2.0, 2.88, 0.86, 0.9, 3.58, 4.17)], fset.stone, 2.66, 2.86);
  piece([box(1.43, 2.08, 0, 1.8, 1.0, 1.72)], fset.steel, 2.64, 2.84);
  // the toilet and bath: the lavatory, the toilet, the shower's glass
  piece([box(5.85, 6.3, 0.62, 0.8, 0.15, 0.55), box(5.98, 6.17, 0, 0.62, 0.15, 0.3), box(6.52, 6.92, 0, 0.42, 0.2, 0.75), box(6.52, 6.92, 0, 0.85, 0.15, 0.32)], fset.white, 2.66, 2.86);

  /* --- the roof, the carport, the fence and the gate --- */
  const outside = new THREE.Group();
  scene.add(outside);
  const R = {
    slab: finish({ real: '#ECE9E3', map: T.concrete, rep: 3, normal: N.concrete, nscale: 0.6, rough: 0.9 }),
    fascia: finish({ real: '#FFFFFF', map: T.plaster, rep: 2, normal: N.plaster, nscale: 0.5, rough: 0.8 }),
    soffit: finish({ real: '#F0E6DE', map: T.woodH, rep: 1.2, normal: N.slat, rough: 0.6 }),
    steel: finish({ real: '#232220', white: '#E7E7E3', rough: 0.38, metal: 0.7 }),
    slat: finish({ real: '#F0E6DE', map: T.woodH, rep: 1.2, normal: N.slat, rough: 0.6 }),
    post: finish({ real: '#FFFFFF', map: T.dark, rep: 1, normal: N.plaster, nscale: 0.7 }),
    sheet: new THREE.MeshStandardMaterial({ color: '#E8ECEC', transparent: true, opacity: 0.28, roughness: 0.2, depthWrite: false }),
  };
  const drops = [];   // { obj, a, b, base }
  const drop = (obj, a, b) => { drops.push({ obj, a, b, base: obj.position.y }); outside.add(obj); return obj; };
  const grows = [];   // { obj, a, b, axis }
  const grow = (obj, axis, a, b) => { grows.push({ obj, a, b, axis }); outside.add(obj); return obj; };
  // moves a group's origin to (x, y, z) without moving what it shows, so it grows from there
  const anchor = (g, x, y, z) => { const d = new THREE.Vector3(x, y, z); for (const c of g.children) c.position.sub(d); g.position.add(d); return g; };

  // the main roof: a thin slab behind a deep white fascia, over the house and the service area, with a wood soffit
  // under the front eave and downlights in it
  const roof = new THREE.Group();
  const shape = new THREE.Shape([[0.45, 0.1], [8.15, 0.1], [8.15, -9.25], [2.75, -9.25], [2.75, -4.45], [0.45, -4.45]].map(([x, z]) => new THREE.Vector2(x, z)));
  roof.add(solid(worldUV(new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, H, 0)), R.slab));
  const fy0 = H - 0.08, fy1 = H + 0.5, ft = 0.14;
  roof.add(solid(merge([
    box(2.75, 8.15, fy0, fy1, 9.25 - ft, 9.25), box(8.15 - ft, 8.15, fy0, fy1, -0.1, 9.25),
    box(2.75, 2.75 + ft, fy0, fy1, 4.45, 9.25), box(0.45, 2.75 + ft, fy0, fy1, 4.45 - ft, 4.45),
    box(0.45, 0.45 + ft, fy0, fy1, -0.1, 4.45), box(0.45, 8.15, fy0, fy1, -0.1, 0.04),
  ]), R.fascia));
  roof.add(solid(merge([box(2.75 + ft, 8.15 - ft, H - 0.03, H, 8.425, 9.25 - ft), box(0.45 + ft, 1.275, H - 0.03, H, 0.04, 4.45 - ft)]), R.soffit, { line: false }));
  const lights = [];
  for (const x of [3.6, 5.0, 6.4, 7.6]) lights.push([x, H - 0.035, 8.85]);
  for (const z of [1.2, 3.2]) lights.push([0.85, H - 0.035, z]);
  drop(roof, 4.25, 4.6);

  // the carport: dark steel posts and beams under wood slats and a clear sheet, with downlights
  const carport = new THREE.Group();
  const posts = new THREE.Group();
  for (const [x, z] of [[0.18, 9.72], [2.68, 9.72], [0.18, 7.0], [2.68, 7.0]]) posts.add(solid(box(x - 0.08, x + 0.08, 0, 2.58, z - 0.08, z + 0.08), R.steel));
  grow(posts, 'y', 4.35, 4.55);
  carport.add(solid(merge([box(0.1, 0.26, 2.5, 2.7, 4.32, 9.8), box(2.6, 2.76, 2.5, 2.7, 4.32, 9.8), box(0.1, 2.76, 2.5, 2.7, 9.64, 9.8)]), R.steel));
  const slats = [];
  for (let z = 4.42; z < 9.7; z += 0.26) slats.push(box(0.05, 2.82, 2.7, 2.76, z, z + 0.12));
  carport.add(solid(merge(slats), R.slat, { line: false }));
  const sheet = new THREE.Mesh(box(0.05, 2.82, 2.79, 2.81, 4.32, 9.84), R.sheet);
  carport.add(sheet);
  for (const z of [5.6, 7.6, 9.2]) lights.push([1.43, 2.49, z]);
  drop(carport, 4.45, 4.7);

  // the fence along the street: plastered posts, a low wall and horizontal wood slats, with a gate for people
  const fencePosts = new THREE.Group();
  for (const [a, b] of [[2.875, 3.175], [5.2, 5.5], [6.7, 7.0], [7.75, 8.05]]) fencePosts.add(solid(box(a, b, 0, 1.6, 9.75, 10.05), R.post));
  fencePosts.add(solid(box(7.85, 8.05, 0, 1.6, 8.425, 9.75), R.post));
  grow(fencePosts, 'y', 4.5, 4.65);
  const slatRun = (x0, x1, z0, z1, y0, y1, gap) => {
    const out = [];
    for (let y = y0; y < y1 - 0.01; y += 0.14) out.push(box(x0, x1, y, Math.min(y + 0.14 - gap, y1), z0, z1));
    return out;
  };
  for (const [a, b] of [[3.175, 5.2], [7.0, 7.75]]) {
    const g = new THREE.Group();
    g.add(solid(box(a, b, 0, 0.4, 9.82, 9.98), R.post));
    g.add(solid(merge(slatRun(a, b, 9.86, 9.94, 0.4, 1.4, 0.03)), R.slat, { line: false }));
    grow(anchor(g, a, 0, 9.9), 'x', 4.55, 4.75);
  }
  const people = new THREE.Group();   // the gate for people
  people.add(solid(merge([box(5.52, 6.68, 0, 0.05, 9.86, 9.94), box(5.52, 6.68, 1.36, 1.4, 9.86, 9.94), box(5.52, 5.56, 0, 1.4, 9.86, 9.94), box(6.64, 6.68, 0, 1.4, 9.86, 9.94)]), R.steel, { line: false }));
  people.add(solid(merge(slatRun(5.56, 6.64, 9.88, 9.92, 0.1, 1.34, 0.05)), R.slat, { line: false }));
  grow(anchor(people, 5.52, 0, 9.9), 'x', 4.6, 4.8);
  // The plan draws a gate across the carport; it is left out here, open as in the render, so the house shows.

  // the side fence of the front yard, on grid D
  const side = new THREE.Group();
  side.add(solid(merge(slatRun(7.88, 7.96, 8.425, 9.75, 0.4, 1.4, 0.03)), R.slat, { line: false }));
  side.add(solid(box(7.86, 7.98, 0, 0.4, 8.425, 9.75), R.post));
  grow(anchor(side, 7.92, 0, 8.425), 'y', 4.58, 4.76);

  // the lights: downlights in the soffits and two wall lamps by the main door, and the glow they throw
  const lampMat = new THREE.MeshBasicMaterial({ color: '#E9E7E1' });
  const LAMP_OFF = new THREE.Color('#E9E7E1'), LAMP_ON = new THREE.Color('#FFE2A8');
  const lampGeos = lights.map(([x, y, z]) => new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16).translate(x, y, z));
  const wallLamps = [[2.84, 2.1, 4.35], [2.84, 2.1, 5.55]];
  for (const [x, y, z] of wallLamps) lampGeos.push(box(x - 0.05, x, y - 0.14, y + 0.14, z - 0.05, z + 0.05));
  const lamps = new THREE.Mesh(merge(lampGeos), lampMat);
  outside.add(lamps);
  const glowTex = canvasTexture(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,214,150,.85)'); gr.addColorStop(0.35, 'rgba(255,200,130,.35)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, false);
  const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const glowGeos = [];
  for (const [x, y, z] of lights) {
    glowGeos.push(new THREE.PlaneGeometry(1.6, 1.6).rotateX(-Math.PI / 2).translate(x, 0.03, z));   // the pool on the floor
    // and a wash on the wall behind, on the front wall of bedroom 1 clear of the big window W2 (a wash over glass
    // fogs it), and never out in the carport, where it would hang in the air in front of the main door)
    if (z > 8.5 && x > 5.7) glowGeos.push(new THREE.PlaneGeometry(1.2, 2.4).translate(x, y - 1.1, 8.425 + 0.035));
  }
  // the wall lamps' wash: small and in front of the cladding and the door's casing, so it does not bleach the door
  for (const [, y, z] of wallLamps) glowGeos.push(new THREE.PlaneGeometry(0.9, 1.4).rotateY(-Math.PI / 2).translate(2.8, y, z));
  const glow = new THREE.Mesh(merge(glowGeos), glowMat);
  glow.renderOrder = 5;
  scene.add(glow);

  /* --- the site: the street, the neighbouring lawns, the trees and the planting --- */
  const site = [], siteMeshes = [];
  const fade = (map, rep, opts = {}) => {
    let t = null;
    if (map) { t = map.clone(); t.needsUpdate = true; t.repeat.set(1 / rep, 1 / rep); }
    const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity: 0, roughness: 0.95, ...opts });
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
  surface(-7, 0, -5, 10.0, lawn, 0.004, 0);
  surface(8.0, 15, -5, 10.0, lawn, 0.004, 0);
  surface(0, 8.0, -5, 0, lawn, 0.004, 0);
  const walkMat = fade(T.concrete, 1.6, { color: '#E7E4DD' }), roadMat = fade(T.asphalt, 3), curbMat = fade(T.concrete, 1, { color: '#C9C6BE' });
  surface(-7, 15, 10.0, 11.6, walkMat, 0.006, 0);                                       // the sidewalk
  surface(0.15, 2.875, 9.9, 11.6, fade(T.concrete, 2), 0.009, 1);                       // the driveway
  surface(-12, 20, 11.6, 32, roadMat, 0.005, 0);                                         // the road
  const curb = new THREE.Mesh(box(-7, 15, 0, 0.12, 11.5, 11.65), curbMat);               // the curb
  curb.castShadow = curb.receiveShadow = true; curb.renderOrder = 1; scene.add(curb); siteMeshes.push(curb);
  for (let x = -6; x < 15; x += 4) surface(x, x + 2, 15.6, 15.72, fade(null, 1, { color: '#F1F0EA' }), 0.009, 1);

  // Beyond the lot, in the last chapter only: the lawns, the sidewalk and the road run on to the horizon, under the sky
  const far = [], farMeshes = [];
  const farFade = (map, rep, opts = {}) => { const m = new THREE.MeshStandardMaterial({ map: tiled(map, rep), transparent: true, opacity: 0, roughness: 0.95, ...opts }); far.push(m); return m; };
  const farSurface = (x0, x1, z0, z1, mat, y) => { const m = new THREE.Mesh(plane(x0, x1, z0, z1, y), mat); m.receiveShadow = true; scene.add(m); farMeshes.push(m); };
  const farLawn = farFade(T.grass, 1.5), farWalk = farFade(T.concrete, 1.6, { color: '#E7E4DD' }), farRoad = farFade(T.asphalt, 3);
  farSurface(-250, -7, -250, 10, farLawn, 0.004); farSurface(15, 250, -250, 10, farLawn, 0.004); farSurface(-7, 15, -250, -5, farLawn, 0.004);
  farSurface(-250, -7, 10, 11.6, farWalk, 0.006); farSurface(15, 250, 10, 11.6, farWalk, 0.006);
  farSurface(-250, -12, 11.6, 32, farRoad, 0.005); farSurface(20, 250, 11.6, 32, farRoad, 0.005);
  farSurface(-250, 250, 32, 34, farWalk, 0.006); farSurface(-250, 250, 34, 250, farLawn, 0.004);

  // trees: a trunk and branches, and a crown of leaf cards in clumps, as in the render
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
      // a branch from the trunk up to the clump
      const from = new THREE.Vector3(0, trunkH * 0.82, 0), to = new THREE.Vector3(cx * 0.75, cy - 0.35 * s, cz * 0.75), len = from.distanceTo(to);
      const br = new THREE.CylinderGeometry(0.025 * s, 0.065 * s, len, 7).translate(0, len / 2, 0);
      br.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize())).translate(from.x, from.y, from.z);
      parts.push(br);
    }
    const wood = new THREE.Mesh(merge(parts), bark);
    wood.castShadow = wood.receiveShadow = true;
    g.add(wood, leafy(cards(r, clumps, 150, 0.8 * s, new THREE.Vector3(0, 3.9 * s, 0), 2.4 * s)));
    g.position.set(x, 0, z);
    trees.push({ obj: g, a, b: a + 0.25 });
    scene.add(g);
  };
  tree(-2.4, 1.2, 1.1, 4.6); tree(10.2, 0.8, 1.2, 4.64); tree(10.6, 6.2, 0.9, 4.68); tree(-3.0, 5.8, 0.85, 4.66);
  // shrubs along the front of the house and the fence: low domes of leaf cards
  for (const [x, z, s] of [[3.4, 8.75, 0.42], [4.2, 8.7, 0.34], [5.8, 8.75, 0.4], [7.3, 8.72, 0.36], [3.5, 9.6, 0.3], [4.6, 9.6, 0.32], [7.4, 9.6, 0.3], [-0.6, 10.5, 0.45], [3.6, 10.4, 0.36], [4.8, 10.45, 0.32], [7.2, 10.4, 0.38]]) {
    const g = new THREE.Group(), r = rng(Math.round(x * 1000 + z * 10));
    const m = leafy(cards(r, [[0, s * 0.7, 0, s], [s * 0.4, s * 0.55, s * 0.2, s * 0.7], [-s * 0.4, s * 0.5, -s * 0.1, s * 0.7]], 60, s * 0.7, new THREE.Vector3(0, s * 0.4, 0), s * 1.2));
    m.scale.y = 0.85;
    g.add(m); g.position.set(x, 0, z);
    trees.push({ obj: g, a: 4.62 + x * 0.01, b: 4.8 + x * 0.01 });
    scene.add(g);
  }
  // grass: blades over the lawns and the front yard, which grow with the street and the planting
  const grass = (() => {
    const blade = new THREE.BufferGeometry();
    blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.014, 0, 0, 0.014, 0, 0, 0, 1, 0], 3));
    blade.setAttribute('normal', new THREE.Float32BufferAttribute([0.2, 0.95, 0.2, -0.2, 0.95, 0.2, 0, 1, 0], 3));
    const areas = [[-7, 0, -5, 10], [8, 15, -5, 10], [0, 8, -5, 0], [3.03, 7.85, 8.43, 9.75]], per = 320, r = rng(21);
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
  // through walls: the kitchen's is kept short and away from the front so it does not light the carport wall and the
  // main door from behind. [x, y, z, reach]
  const inside = [[5.4, 2.3, 7.0, 5.5], [4.1, 2.3, 2.8, 5.5], [2.1, 2.3, 2.3, 2.2], [6.7, 2.3, 3.0, 5.5]].map(([x, y, z, reach]) => {
    const l = new THREE.PointLight('#FFC68A', 0, reach, 2);
    l.position.set(x, y, z); scene.add(l);
    return l;
  });
  /* --- the labels that float over the rooms, chapter by chapter --- */
  const tag = (name, size, x, y, z) => {
    const tex = canvasTexture(640, 236, (g, w, h) => {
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
    bedrooms: [tag('Bedroom 1', '5.0 × 2.8 m', 6.5, 2.4, 7.3), tag('Bedroom 2', '2.5 × 3.1 m', 6.75, 2.9, 3.6)],
    living: [tag('Living and dining', '2.5 × 5.5 m', 4.2, 2.1, 2.2), tag('Kitchen', '1.6 × 4.2 m', 2.1, 2.1, 2.9), tag('Toilet and bath', '2.3 × 1.4 m', 6.8, 2.1, 0.75)],
    outside: [tag('Carport', '2.9 × 5.7 m', 1.45, 3.4, 7.2), tag('Service area', '1.3 × 4.2 m', 0.8, 3.4, 2.4), tag('Front yard', '5.0 × 1.6 m', 5.6, 1.5, 9.3)],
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
    // the plan is there, whole and with its dimensions, from the first frame (the owner asked for it to show at once,
    // not draw itself); then the sheet becomes the ground
    uDraw.value = 1;
    for (const m of plan) { m.visible = uDraw.value > 0 && s < 2.7; m.material.opacity = 1 - smooth(seg(s, 2.2, 2.6)); }
    dims.material.opacity = 1 - smooth(seg(s, 1.0, 1.25));
    dims.visible = dims.material.opacity > 0;
    // the sheet is the background itself, so it turns into the background colour exactly
    const pk = smooth(seg(s, 1.0, 1.7));
    outMat.uniforms.bg.value.copy(PAPER).lerp(BG_SRGB, pk);
    // the floors, room by room, each with its label
    floors.forEach((m, i) => { const k = smooth(seg(s, 1.05 + i * 0.06, 1.3 + i * 0.06)); m.material.opacity = k; m.visible = k > 0; });
    floorLabels.forEach((m, i) => { const k = window4(s, 1.2 + i * 0.06, 1.42 + i * 0.06, 2.0, 2.2); m.material.opacity = k; m.visible = k > 0; });
    // the walls rise, as a white model; the furniture follows
    uRise.value = seg(s, 2.05, 2.55);
    walls.visible = uRise.value > 0;
    for (const p of pops) { const k = easeOut(seg(s, p.a, p.b)); p.obj.visible = k > 0; p.obj.scale.y = Math.max(k, 1e-4); }
    // the labels over the rooms
    const tagOn = { bedrooms: window4(s, 2.55, 2.7, 2.96, 3.06), living: window4(s, 3.18, 3.32, 3.96, 4.06), outside: window4(s, 4.62, 4.78, 4.98, 5.08) };
    for (const [k, list] of Object.entries(TAGS)) list.forEach((t, i) => {
      const o = tagOn[k] * clamp01(tagOn[k] * 3 - i * 0.4);
      t.material.opacity = clamp01(o); t.visible = o > 0;
    });
    // the real finishes, the roof, the carport, the fence and the gate, the street and the planting
    const ck = smooth(seg(s, 4.1, 4.6));
    uReal.value = ck;
    for (const m of edgeMats) { m.opacity = 0.5 * (1 - ck); m.visible = ck < 1; }
    for (const d of drops) { const k = easeOut(seg(s, d.a, d.b)); d.obj.visible = k > 0; d.obj.position.y = d.base + (1 - k) * 3; }
    for (const g of grows) { const k = easeOut(seg(s, g.a, g.b)); g.obj.visible = k > 0; g.obj.scale[g.axis] = Math.max(k, 1e-4); }
    lamps.visible = s > 4.4;
    const sk = smooth(seg(s, 4.3, 4.75));
    for (const m of site) m.opacity = sk;
    for (const m of siteMeshes) m.visible = sk > 0;
    grass.visible = sk > 0; grass.scale.y = Math.max(sk, 1e-4);
    for (const t of trees) { const k = easeOut(seg(s, t.a, t.b)); t.obj.visible = k > 0; t.obj.scale.setScalar(Math.max(k, 1e-4)); }
    // the last chapter: the light turns to late afternoon and the lamps come on
    const gk = smooth(seg(s, 5.1, 5.8));
    sun.color.lerpColors(SUN_DAY, SUN_GOLD, gk);
    sun.intensity = 2.6 + 0.4 * gk;
    sunAt.lerpVectors(SUN_AT, SUN_LOW, gk);
    hemi.intensity = 0.55 - 0.15 * gk;
    sky.intensity = 1.5 - 0.4 * gk;
    for (const l of inside) l.intensity = gk * 5;
    // and the ground and the street run on to the horizon, under the sky
    const hk = smooth(seg(s, 4.95, 5.55));
    outMat.uniforms.skyK.value = hk;
    for (const m of far) m.opacity = hk;
    for (const m of farMeshes) m.visible = hk > 0;
    scene.fog.color.lerpColors(FOG_BG, HORIZON, hk);
    scene.fog.near = 55 - 15 * hk; scene.fog.far = 140 + 120 * hk;
    lampMat.color.lerpColors(LAMP_OFF, LAMP_ON, gk);
    glowMat.opacity = gk * 0.9;
    glow.visible = gk > 0;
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
    const N = Math.max(1, passes);
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(rtSum); renderer.clear();
    for (let k = 0; k < N; k++) {
      const jx = N > 1 ? halton(k + 1, 2) - 0.5 : 0, jy = N > 1 ? halton(k + 1, 3) - 0.5 : 0;
      camera.setViewOffset(W, Hh, -c.sx * W + jx, c.sy * Hh + jy, W, Hh);
      camera.updateProjectionMatrix();
      // the sun moved across its disc, for soft shadows
      const a = halton(k + 1, 5) * Math.PI * 2, d = Math.sqrt(halton(k + 1, 7)) * (N > 1 ? 0.9 : 0);
      sun.position.copy(sunAt).add(new THREE.Vector3(Math.cos(a) * d, 0, Math.sin(a) * d)).add(sun.target.position).sub(new THREE.Vector3(4, 0, 5));
      // the sky's light from a point of the sky, more often high than low
      const u = N > 1 ? halton(k + 1, 11) : 0.5, v = N > 1 ? halton(k + 1, 13) : 0.6, r = Math.sqrt(v);
      sky.position.set(4 + 30 * r * Math.cos(u * Math.PI * 2), 30 * Math.sqrt(1 - v) + 2, 5 + 30 * r * Math.sin(u * Math.PI * 2));
      renderer.setRenderTarget(rtOne); renderer.clear(); renderer.render(scene, camera);
      addMat.uniforms.tex.value = rtOne.texture; addMat.uniforms.weight.value = 1 / N;
      renderer.setRenderTarget(rtSum); renderer.render(addScene, quadCam);
    }
    outMat.uniforms.tex.value = rtSum.texture;
    renderer.setRenderTarget(null); renderer.clear(); renderer.render(outScene, quadCam);
    return { s: +s.toFixed(3) };
  }
  return { setup, frame };
}
