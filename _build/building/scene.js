// The office building, from its real floor plans to its real front, for the building story on Home.
// Runs in a browser (index.html), driven frame by frame by render.mjs, which saves the frames the site scrubs through.
// See docs/build-story.md.
//
// Units are metres. x runs from grid 1 (the left end, seen from the parking) to grid 9; z from grid 10 (the back) to
// grid 13 (the front), and on past it to the balconies, the parking and the road; y is up.
// The walls of each floor are the solid black shapes of the as-built plans (walls.json, made by extract-walls.py).
// The front (bands, pilasters, railings, louvers, the LED screen, the sign, the roof canopy) is measured from
// photographs of the building: the plans show the walls only.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const BG = '#E4E4DF';

/* ---------- measures ---------- */
const FLOOR = [0, 3.9, 7.4];        // the top of each floor's slab
const CEIL = [3.7, 7.2, 10.7];      // the underside of the slab above it
const ROOF = 10.9;                  // the top of the roof slab
const SLAB = 0.2;                   // slab thickness
const DEPTH = 12;                   // grid 10 to grid 13
const BALC = 14;                    // the edge of the balconies on the upper floors (2 m past grid 13)
const BAND = 14.1;                  // the face of the bands and pilasters

// The front, left to right. Symmetric about the LED screen and the sign (x = 18.15), as in the photographs.
// b2, b3, bt: the colour of the band at the second floor, at the third floor and at the top: 'b' brown, 'w' white.
const BAYS = [
  { x: [0, 3.7], b2: 'b', b3: 'w', bt: 'b', rail: [1, 1] },
  { x: [3.7, 5.9], b2: 'b', b3: 'w', bt: 'b', group: 'L' },
  { x: [5.9, 8.4], b2: 'b', b3: 'w', bt: 'w', rail: [1, 1] },
  { x: [8.4, 9.0], b2: 'b', b3: 'b', bt: 'b', pil: 'b' },
  { x: [9.0, 15.2], b2: 'b', b3: 'b', bt: 'b', rail: [1, 1], louver: [9.0, 10.8] },
  { x: [15.2, 15.8], b2: 'b', b3: 'b', bt: 'b', pil: 'b' },
  { x: [15.8, 20.5], b2: 'w', b3: 'b', bt: 's', rail: [1, 0], centre: true },
  { x: [20.5, 21.1], b2: 'b', b3: 'b', bt: 'b', pil: 'b' },
  { x: [21.1, 27.3], b2: 'b', b3: 'b', bt: 'b', rail: [1, 1], louver: [25.5, 27.3] },
  { x: [27.3, 27.9], b2: 'b', b3: 'b', bt: 'b', pil: 'b' },
  { x: [27.9, 30.4], b2: 'b', b3: 'w', bt: 'w', rail: [1, 1] },
  { x: [30.4, 32.6], b2: 'b', b3: 'w', bt: 'b', group: 'R' },
  { x: [32.6, 36], b2: 'b', b3: 'w', bt: 'b', rail: [1, 1] },
];
// a pilaster group: white, brown, a dark recess with fins, white (mirrored on the right)
const GROUP = { L: [['w', 3.7, 4.25], ['b', 4.25, 4.95], ['d', 4.95, 5.3], ['w', 5.3, 5.9]] };
GROUP.R = GROUP.L.map(([c, a, b]) => [c, 36.3 - b, 36.3 - a]).reverse();

/* ---------- easing ---------- */
const clamp01 = v => Math.max(0, Math.min(1, v));
const seg = (s, a, b) => clamp01((s - a) / (b - a));
const smooth = t => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const easeOut = t => 1 - (1 - clamp01(t)) ** 3;

/* ---------- materials: each has its colour in the white model and its real colour ---------- */
const lerped = [];
function lambert(white, real = white, opts = {}) {
  const m = new THREE.MeshLambertMaterial({ color: white, ...opts });
  m.userData.white = new THREE.Color(white);
  m.userData.real = new THREE.Color(real);
  lerped.push(m);
  return m;
}
const C = {
  wall: '#F4F4F1', slab: '#EFEFEB', glass: '#A9BCC0', glassReal: '#86A2AA',
  brown: '#B8835F', white: '#F5F5F3', silver: '#D6D9DC', column: '#45484D', louver: '#2C2E33',
  steel: '#C9CCD0', led: '#141518', maroon: '#8A2F37', wood: '#9C6A48', roof: '#DCDBD5',
  walk: '#D9D7D0', park: '#A8A7A1', road: '#C4C2BB', yellow: '#E2B11E', planter: '#F2F2F0', shrub: '#4E7C37',
};

// The cladding of the front, as in the photographs: aluminium panels with thin dark joints, each a shade lighter or
// darker than the next. The pattern comes in with the real colours (uClad, 0 to 1). It reads the panel coordinates
// that panels() puts on the geometry, so only pieces made with panels() may use these materials.
const uClad = { value: 0 };
function cladding(white, real) {
  const m = lambert(white, real);
  m.userData.clad = true;
  m.onBeforeCompile = sh => {
    sh.uniforms.uClad = uClad;
    sh.vertexShader = 'attribute vec2 aClad;\nvarying vec2 vClad;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vClad = aClad;');
    sh.fragmentShader = 'uniform float uClad;\nvarying vec2 vClad;\n' +
      'float cladHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }\n' +
      sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 f = abs(fract(vClad + 0.5) - 0.5);          // how far to the nearest joint, in panels
        vec2 aa = max(fwidth(vClad), vec2(1e-5));
        vec2 lw = vec2(0.016, 0.012);
        // a joint thinner than a pixel only darkens it a little, so the panels never shimmer from frame to frame
        vec2 l = (1.0 - smoothstep(lw - aa, lw + aa, f)) * clamp(lw * 2.0 / aa, 0.0, 1.0);
        float joint = max(l.x, l.y);
        float tone = 1.0 + (cladHash(floor(vClad)) - 0.5) * 0.08;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * tone * (1.0 - 0.4 * joint), uClad); }`);
  };
  m.customProgramCacheKey = () => 'clad';
  return m;
}
// Panel coordinates for a cladding box whose corner is at the origin: whole panels across each face, about 0.6 m wide
// and 0.85 m tall, so a band is one row of upright panels, as in the photographs. ox, oy (where the piece stands) only shift which shade each panel gets.
function panels(geo, ox, oy) {
  const p = geo.attributes.position, n = geo.attributes.normal, out = new Float32Array(p.count * 2);
  geo.computeBoundingBox();
  const size = geo.boundingBox.getSize(new THREE.Vector3());
  const cell = (len, want) => len / Math.max(1, Math.round(len / want));
  const cx = cell(size.x, 0.6), cy = cell(size.y, 0.85), cz = cell(size.z, 0.6);
  const offX = Math.round(ox * 10), offY = Math.round(oy * 10);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / cx + offX, y = p.getY(i) / cy + offY, z = p.getZ(i) / cz;
    const side = Math.abs(n.getX(i)) > 0.5, top = Math.abs(n.getY(i)) > 0.5;
    out.set(side ? [z, y] : top ? [x, z] : [x, y], i * 2);
  }
  geo.setAttribute('aClad', new THREE.BufferAttribute(out, 2));
  return geo;
}

// Walls rise out of their plan. uRise runs 0 to 1; each vertex follows a little after the ones to its left, so
// the floor comes up as a wave from grid 1 to grid 9.
function riser(m, u) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uRise = u;
    sh.vertexShader = 'uniform float uRise;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float d = clamp(position.x / 41.0, 0.0, 1.0) * 0.45;
        float k = clamp(uRise * 1.45 - d, 0.0, 1.0);
        k = k * k * (3.0 - 2.0 * k);
        transformed.y *= max(k, 0.0004); }`);
  };
  m.customProgramCacheKey = () => 'riser';
  return m;
}
// Plan shapes draw themselves: each grows along its length from one end, in the order of aDelay.
function drawer(m, u) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uDraw = u;
    sh.vertexShader = 'uniform float uDraw;\nattribute vec2 aStart;\nattribute vec2 aDir;\nattribute float aDelay;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float k = clamp((uDraw - aDelay) / 0.18, 0.0, 1.0);
        k = 1.0 - (1.0 - k) * (1.0 - k);
        float a = dot(transformed.xz - aStart, aDir);
        transformed.xz -= aDir * a * (1.0 - k); }`);
  };
  m.customProgramCacheKey = () => 'drawer';
  return m;
}

/* ---------- geometry helpers ---------- */
const shapeOf = pts => {
  const s = new THREE.Shape();
  pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
  s.closePath();
  return s;
};
const prism = (pts, h) => new THREE.ExtrudeGeometry(shapeOf(pts), { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2);
const flat = pts => new THREE.ShapeGeometry(shapeOf(pts)).rotateX(-Math.PI / 2);
// a box from its corners
function boxGeo(x0, x1, y0, y1, z0, z1) {
  return new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
}
const bbox = pts => {
  const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
  return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
};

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

// Camera keys in story time: 0 to 6, one unit per chapter (intro, since2014, numbers, communities, steps, visit).
// az: degrees round the building, 0 straight in front, negative from the left. el: degrees above the ground.
// sx, sy: how far the picture is shifted (a share of the frame) to keep the building clear of that chapter's panel.
const CAMERA = {
  // desktop panels: intro bottom-left, since2014 top-left, numbers bottom-right, communities top-right, steps top-left,
  // visit bottom-centre. The big moves fall in the gaps between one panel going and the next arriving.
  desktop: [
    { s: 0.00, tx: 18.4, ty: 0, tz: 6.4, az: 0, el: 89.5, dist: 74, fov: 30, sx: 0, sy: 0.14 },
    { s: 0.55, tx: 18.4, ty: 0, tz: 6.4, az: 0, el: 89.5, dist: 70, fov: 30, sx: 0.02, sy: 0.14 },
    { s: 1.00, tx: 18.4, ty: 0, tz: 7.0, az: -26, el: 44, dist: 68, fov: 30, sx: 0.16, sy: 0.11 },
    { s: 1.40, tx: 18.4, ty: 1.5, tz: 7.5, az: -30, el: 37, dist: 61, fov: 30, sx: 0.12, sy: -0.07 },
    { s: 1.85, tx: 18.4, ty: 2.0, tz: 7.5, az: -26, el: 33, dist: 61, fov: 30, sx: 0.12, sy: -0.07 },
    { s: 2.05, tx: 18.4, ty: 3.5, tz: 7.5, az: -18, el: 30, dist: 63, fov: 30, sx: -0.10, sy: 0.10 },
    { s: 2.85, tx: 18.4, ty: 4.5, tz: 7.5, az: -6, el: 27, dist: 66, fov: 30, sx: -0.12, sy: 0.10 },
    { s: 3.05, tx: 18.4, ty: 5.0, tz: 8.0, az: 4, el: 24, dist: 76, fov: 30, sx: -0.17, sy: -0.12 },
    { s: 3.55, tx: 18.4, ty: 5.5, tz: 8.0, az: 16, el: 22, dist: 78, fov: 30, sx: -0.16, sy: -0.12 },
    { s: 3.90, tx: 18.4, ty: 5.5, tz: 8.0, az: 26, el: 20, dist: 72, fov: 30, sx: -0.15, sy: -0.12 },
    { s: 4.10, tx: 18.4, ty: 5.5, tz: 8.0, az: 28, el: 19, dist: 64, fov: 30, sx: 0.09, sy: -0.10 },
    { s: 4.50, tx: 18.4, ty: 5.5, tz: 8.0, az: 2, el: 18, dist: 62, fov: 30, sx: 0.12, sy: -0.10 },
    { s: 4.88, tx: 18.4, ty: 5.5, tz: 8.0, az: -26, el: 16, dist: 62, fov: 30, sx: 0.12, sy: -0.08 },
    { s: 5.12, tx: 18.15, ty: 5.6, tz: 12, az: -4, el: 7, dist: 56, fov: 30, sx: 0, sy: 0.09 },
    { s: 6.00, tx: 18.15, ty: 5.6, tz: 12, az: 0, el: 5, dist: 48, fov: 30, sx: 0, sy: 0.06 },
  ],
  // phone panels: at the top in every chapter but the last, which stands at the bottom
  mobile: [
    { s: 0.00, tx: 18.4, ty: 0, tz: 6.4, az: 0, el: 89.5, dist: 66, fov: 62, sx: 0, sy: -0.12 },
    { s: 0.55, tx: 18.4, ty: 0, tz: 6.4, az: 0, el: 89.5, dist: 62, fov: 62, sx: 0, sy: -0.12 },
    { s: 1.00, tx: 18.4, ty: 0, tz: 7.0, az: -40, el: 42, dist: 60, fov: 62, sx: 0, sy: -0.16 },
    { s: 2.00, tx: 18.4, ty: 3.0, tz: 7.5, az: -36, el: 32, dist: 58, fov: 62, sx: 0, sy: -0.18 },
    { s: 3.00, tx: 18.4, ty: 5.0, tz: 8.0, az: -20, el: 24, dist: 60, fov: 62, sx: 0, sy: -0.18 },
    { s: 4.00, tx: 18.4, ty: 5.5, tz: 8.0, az: 28, el: 20, dist: 58, fov: 62, sx: 0, sy: -0.18 },
    { s: 4.88, tx: 18.4, ty: 5.5, tz: 8.0, az: -20, el: 16, dist: 58, fov: 62, sx: 0, sy: -0.18 },
    { s: 5.10, tx: 18.15, ty: 6.0, tz: 10, az: -3, el: 7, dist: 44, fov: 62, sx: 0, sy: 0.07 },
    { s: 6.00, tx: 18.15, ty: 6.0, tz: 10, az: 0, el: 6.5, dist: 41, fov: 62, sx: 0, sy: 0.06 },
  ],
};

/* ---------- textures drawn on a canvas ---------- */
function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
// The sign over the entrance, as in the photograph: a dark slatted box on the left and a lit white panel with the
// name, "RABINO" filling most of its height. 2048 by 512 canvas pixels on a sign 4.4 by 1.12 metres.
const SIGN_BOX = 560;   // canvas pixels: the width of the dark box
function signTexture() {
  return canvasTexture(2048, 512, (g, w, h) => {
    const box = SIGN_BOX;
    g.fillStyle = '#3A2822'; g.fillRect(0, 0, box, h);
    g.fillStyle = '#2C1E19';
    for (let x = 10; x < box; x += 28) g.fillRect(x, 0, 6, h);
    g.fillStyle = '#FBFBFA'; g.fillRect(box, 0, w - box, h);
    g.fillStyle = '#1F2A6B';
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const cx = box + (w - box) / 2, room = (w - box) * 0.92;
    g.font = 'bold 430px "Times New Roman", Times, serif';
    g.fillText('RABINO', cx, 335, room);
    g.font = 'bold 104px Arial, Helvetica, sans-serif';
    g.fillText('HOME BUILDERS CORPORATION', cx, 466, room);
    g.strokeStyle = g.fillStyle; g.lineWidth = 6; g.lineJoin = 'round';   // heavier, like the sign's lettering
    g.strokeText('HOME BUILDERS CORPORATION', cx, 466, room);
  });
}
// The logo on the dark box, a cut-out of its own as on the building: the houses large across the lower middle, the
// leaf as tall as the box, rising above its top. Placed as measured on the photograph; the shapes are the logo's own
// (_build/logo-outline.json), without its lettering, and the navy roof is drawn in the lighter blue it shows on the sign.
const SIGN_RISE = 64;   // canvas pixels the leaf rises above the box
function signLogo(logo) {
  const bounds = roles => {
    const b = [Infinity, Infinity, -Infinity, -Infinity];
    for (const s of logo.shapes) if (roles.includes(s.role)) {
      const n = s.d.match(/-?\d+(\.\d+)?/g).map(Number);
      for (let i = 0; i + 1 < n.length; i += 2) {
        b[0] = Math.min(b[0], n[i]); b[1] = Math.min(b[1], n[i + 1]); b[2] = Math.max(b[2], n[i]); b[3] = Math.max(b[3], n[i + 1]);
      }
    }
    return b;
  };
  const fill = { 'roof-navy': '#2E3C93' };
  return canvasTexture(SIGN_BOX, 512 + SIGN_RISE, (g, w, h) => {
    // draw the shapes of these roles so that their bounds are `width` wide with the top left corner at x, y
    const part = (roles, x, y, width) => {
      const [x0, y0, x1] = bounds(roles), k = width / (x1 - x0);
      g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x0, -y0);
      for (const s of logo.shapes) if (roles.includes(s.role)) { g.fillStyle = fill[s.role] || s.fill; g.fill(new Path2D(s.d)); }
      g.restore();
    };
    part(['roof-green', 'roof-navy', 'roof-red', 'window'], 0.07 * w, SIGN_RISE + 0.27 * 512, 0.76 * w);
    const [lx0, ly0, lx1, ly1] = bounds(['leaf']);
    part(['leaf'], 0.61 * w, SIGN_RISE - 0.11 * 512, 512 * (lx1 - lx0) / (ly1 - ly0));
  });
}
const stripes = () => canvasTexture(256, 16, (g, w, h) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#1E1F22' : '#E5B51F'; g.fillRect(i * w / 8, 0, w / 8, h); }
});
const walkway = () => canvasTexture(256, 512, (g, w, h) => {
  g.fillStyle = '#DCDAD3'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#55585D';
  g.fillRect(40, 30, 24, h - 60); g.fillRect(w - 64, 30, 24, h - 60);
  g.fillRect(40, 30, w - 80, 22); g.fillRect(40, h - 52, w - 80, 22);
  g.fillStyle = '#F2F1EC'; g.fillRect(100, 90, w - 200, h - 180);
});

/* ---------- the scene ---------- */
export async function createStory(canvas, wallsData, logo) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 95, 230);
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 1, 600);

  const hemi = new THREE.HemisphereLight('#FFFFFF', '#C9C4BA', 1.55);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#FFFFFF', 2.1);
  sun.position.set(18 - 26, 40, 7 + 34);
  sun.target.position.set(18, 0, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 140 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  // the ground: only the shadows show on it, over the background colour
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#4A4840', opacity: 0.22 }));
  ground.position.y = 0.002; ground.receiveShadow = true; ground.renderOrder = -2;
  scene.add(ground);

  // the sheet the ground-floor plan is drawn on
  const paperMat = new THREE.MeshBasicMaterial({ color: '#EDEEEA' });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(48, 21).rotateX(-Math.PI / 2), paperMat);
  paper.position.set(20, 0, 6.6);
  scene.add(paper);

  const edgeMats = [];
  const edges = (geo, rise) => {
    const m = new THREE.LineBasicMaterial({ color: '#7E7E79', transparent: true, opacity: 0.5 });
    if (rise) riser(m, rise);
    edgeMats.push(m);
    return new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), m);
  };
  const solid = (geo, mat, rise) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    if (rise) {
      riser(mat, rise);
      mesh.customDepthMaterial = riser(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), rise);
    }
    mesh.add(edges(geo, rise));
    return mesh;
  };

  /* --- the three floors, from the plans --- */
  const floors = wallsData.floors.map((fl, f) => {
    const y0 = FLOOR[f], h = CEIL[f] - FLOOR[f];
    const uRise = { value: 0 }, uDraw = { value: 0 };
    const group = new THREE.Group();
    group.position.y = y0;
    scene.add(group);

    const isFrontColumn = pts => {
      const [x0, z0, x1, z1] = bbox(pts), w = x1 - x0, d = z1 - z0;
      return f === 0 && z1 > 11.5 && w > 0.28 && w < 0.9 && d > 0.28 && d < 0.9;
    };
    const walls = fl.walls.filter(p => !isFrontColumn(p)), cols = fl.walls.filter(isFrontColumn);
    const built = new THREE.Group();   // what rises: hidden until it starts to
    group.add(built);
    built.add(solid(mergeGeometries(walls.map(p => prism(p, h))), lambert(C.wall), uRise));
    if (cols.length) built.add(solid(mergeGeometries(cols.map(p => prism(p, h))), lambert(C.wall, C.column), uRise));
    // glass: the ground floor's as drawn; on the upper floors the plans draw the front in thin lines, so it is one
    // run of glass along grid 13 (the photographs show glass behind every balcony)
    const glassGeo = f === 0 ? mergeGeometries(fl.glass.map(p => prism(p, h)))
      : boxGeo(0.25, 35.75, 0, h, DEPTH - 0.07, DEPTH - 0.01);
    built.add(solid(glassGeo, lambert(C.glass, C.glassReal), uRise));
    // the stairs in the two stairwells at the front ends, rising to the floor above
    const stairs = [];
    // two flights side by side, the first rising from the front to a landing at the back, the second back again
    for (const [xa, xb] of [[0.3, 3.0], [31.95, 35.75]]) {
      const n = 11, half = (xb - xa) / 2, rise = (FLOOR[f + 1] ?? ROOF) - y0, run = 2.6, z0 = 11.85;
      for (let i = 0; i < n; i++) {
        const top = rise / 2 * (i + 1) / n;
        stairs.push(boxGeo(xa + half, xb, 0, top, z0 - run * (i + 1) / n, z0 - run * i / n));
        stairs.push(boxGeo(xa, xa + half, rise / 2, rise / 2 + top, z0 - run + run * i / n, z0 - run + run * (i + 1) / n));
      }
      stairs.push(boxGeo(xa, xb, 0, rise / 2, z0 - run - 1.1, z0 - run));
    }
    built.add(solid(mergeGeometries(stairs.map(g => g.toNonIndexed())), lambert(C.slab), uRise));

    // the plan, drawn on the paper (ground floor) or on the slab
    const planGeos = fl.walls.map(p => {
      const g = flat(p), [x0, z0, x1, z1] = bbox(p), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const along = x1 - x0 >= z1 - z0;
      const outer = x0 < 0.5 || x1 > 35.5 || z0 < 0.4 || z1 > 11.6;
      const delay = outer ? 0.36 * (((Math.atan2(cz - 6, cx - 18) + Math.PI) / (2 * Math.PI) + 0.95) % 1)
        : 0.3 + 0.52 * clamp01(cx / 40);
      const n = g.attributes.position.count;
      g.setAttribute('aStart', new THREE.Float32BufferAttribute(new Array(n).fill(0).flatMap(() => [x0, z0]), 2));
      g.setAttribute('aDir', new THREE.Float32BufferAttribute(new Array(n).fill(0).flatMap(() => (along ? [1, 0] : [0, 1])), 2));
      g.setAttribute('aDelay', new THREE.Float32BufferAttribute(new Array(n).fill(delay), 1));
      return g;
    });
    const plan = new THREE.Mesh(mergeGeometries(planGeos), drawer(new THREE.MeshBasicMaterial({ color: '#26282B', side: THREE.DoubleSide }), uDraw));
    plan.position.y = 0.006;
    group.add(plan);
    return { group, built, uRise, uDraw, plan };
  });

  /* --- slabs: the second floor, the third, the roof; each covers the balconies too --- */
  const slab = (top, mat) => {
    const m = solid(boxGeo(0, 36, 0, SLAB, 0, BALC), mat);
    m.position.y = top - SLAB;
    scene.add(m);
    return m;
  };
  const slabMat = lambert(C.slab);
  const slabs = [slab(FLOOR[1], slabMat), slab(FLOOR[2], slabMat), slab(ROOF, lambert(C.slab, C.roof))];
  const annexRoof = solid(boxGeo(35.85, 40.2, CEIL[0], CEIL[0] + 0.2, -0.05, 4.05), slabMat);
  scene.add(annexRoof);
  // parapets on the back and the sides of the roof
  const parapet = new THREE.Group();
  for (const g of [boxGeo(0, 36, 0, 1.0, 0, 0.2), boxGeo(0, 0.2, 0, 1.0, 0, BALC - 0.3), boxGeo(35.8, 36, 0, 1.0, 0, BALC - 0.3)]) parapet.add(solid(g, lambert(C.wall)));
  parapet.position.y = ROOF;
  scene.add(parapet);

  /* --- the front, from the photographs --- */
  const anims = [];   // { obj, kind, a, b, base }
  // moves a group's origin to (x, y, z) without moving what it shows, so it grows from there
  const anchor = (g, x, y, z) => {
    const d = new THREE.Vector3(x, y, z);
    for (const c of g.children) c.position.sub(d);
    g.position.add(d);
    return g;
  };
  const centreOf = g => new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3());
  const grow = (obj, kind, a, b) => { anims.push({ obj, kind, a, b, base: obj.position.clone() }); scene.add(obj); return obj; };
  // b, w, s: the brown, white and silver cladding; d: the louvers. plain: white and silver without panels
  const M = { b: cladding(C.white, C.brown), w: cladding(C.white), s: cladding(C.white, C.silver), d: lambert(C.white, C.louver) };
  const plain = { w: lambert(C.white), s: lambert(C.white, C.silver) };
  const piece = (x0, x1, y0, y1, z0, z1, mat) => {
    const geo = boxGeo(0, x1 - x0, 0, y1 - y0, 0, z1 - z0);
    if (mat.userData.clad) panels(geo, x0, y0);
    const m = solid(geo, mat);
    m.position.set(x0, y0, z0);
    return m;
  };
  const t = (x, a = 3.1, span = 0.35) => a + (x / 36) * span;   // a small stagger, left to right

  for (const bay of BAYS) {
    const [xa, xb] = bay.x;
    grow(piece(xa, xb, 3.05, 3.9, BALC - 0.15, BAND, M[bay.b2]), 'sx', t(xa, 3.1), t(xa, 3.1) + 0.25);
    grow(piece(xa, xb, 6.6, 7.4, BALC - 0.15, BAND, M[bay.b3]), 'sx', t(xa, 3.15), t(xa, 3.15) + 0.25);
    grow(piece(xa, xb, CEIL[2], ROOF + 1.0, BALC - 0.15, BAND, M[bay.bt === 's' ? 's' : bay.bt]), 'sx', t(xa, 3.2), t(xa, 3.2) + 0.25);
    if (bay.pil) grow(piece(xa, xb, 3.9, CEIL[2], BALC - 0.55, BAND + 0.05, M.b), 'sy', t(xa, 3.22), t(xa, 3.22) + 0.3);
    if (bay.group) for (const [c, a, b] of GROUP[bay.group]) {
      if (c === 'd') {
        const fins = new THREE.Group();
        for (let y = 3.5; y < CEIL[2]; y += 0.32) fins.add(piece(a, b, y, y + 0.08, BALC - 0.5, BAND - 0.1, M.d));
        grow(anchor(fins, a, 3.5, BALC), 'sy', t(a, 3.3), t(a, 3.3) + 0.3);
      } else grow(piece(a, b, c === 'w' ? 3.05 : 3.9, CEIL[2], BALC - 0.55, BAND + 0.05, M[c]), 'sy', t(a, 3.22), t(a, 3.22) + 0.3);
    }
    // railings: glass between steel posts, on each floor where the bay is open
    bay.rail?.forEach((on, k) => {
      if (!on) return;
      let a = xa, b = xb;
      if (k === 1 && bay.louver) { if (bay.louver[0] <= xa + 0.01) a = bay.louver[1]; else b = bay.louver[0]; }
      if (bay.centre && k === 0) { a = 16.2; b = 20.1; }
      const y = FLOOR[k + 1], g = new THREE.Group();
      const glass = new THREE.Mesh(boxGeo(a, b, y + 0.12, y + 1.0, BALC - 0.12, BALC - 0.1), railGlass);
      g.add(glass);
      g.add(piece(a, b, y + 1.0, y + 1.08, BALC - 0.16, BALC - 0.06, steel));
      g.add(piece(a, b, y + 0.06, y + 0.12, BALC - 0.14, BALC - 0.08, steel));
      for (let x = a; x <= b + 0.01; x += (b - a) / Math.max(1, Math.round((b - a) / 1.3))) g.add(piece(x - 0.03, x + 0.03, y, y + 1.08, BALC - 0.15, BALC - 0.07, steel));
      grow(anchor(g, a, y, BALC), 'sy', t(a, 3.38), t(a, 3.38) + 0.22);
    });
    // vertical louvers on the third floor
    if (bay.louver) {
      const [a, b] = bay.louver, g = new THREE.Group();
      for (let x = a + 0.06; x < b; x += 0.2) g.add(piece(x, x + 0.06, FLOOR[2], CEIL[2], BALC - 0.45, BALC - 0.15, M.d));
      grow(anchor(g, a, FLOOR[2], BALC), 'sy', t(a, 3.42), t(a, 3.42) + 0.25);
    }
  }
  // the side railings of the balconies at both ends
  for (const x of [0.02, 35.92]) for (const y of [FLOOR[1], FLOOR[2]]) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(boxGeo(x, x + 0.04, y + 0.12, y + 1.0, DEPTH + 0.1, BALC - 0.15), railGlass));
    g.add(piece(x - 0.02, x + 0.06, y + 1.0, y + 1.08, DEPTH + 0.1, BALC - 0.15, steel));
    grow(anchor(g, x, y, BALC), 'sy', 3.4, 3.62);
  }
  // the white frame round the second floor of the centre bay, the sign, the LED screen and its speakers
  const centre = new THREE.Group();
  centre.add(piece(15.8, 16.15, 3.9, 6.65, BAND, BAND + 0.2, M.w), piece(20.15, 20.5, 3.9, 6.65, BAND, BAND + 0.2, M.w),
    piece(15.8, 20.5, 6.3, 6.65, BAND, BAND + 0.2, M.w), piece(15.8, 20.5, 3.05, 3.9, BAND, BAND + 0.2, M.w));
  grow(anchor(centre, 15.8, 3.05, BAND), 'sy', 3.3, 3.55);
  const signMats = [plain.w, plain.w, plain.w, plain.w, lambert('#FFFFFF', '#FFFFFF', { map: signTexture() }), plain.w];
  const sign = new THREE.Mesh(boxGeo(0, 4.4, 0, 1.12, 0, 0.22), signMats);
  sign.castShadow = sign.receiveShadow = true;
  sign.position.set(15.95, 6.68, BAND + 0.05);
  // the logo, just in front of the dark box: as wide as the box, and taller by the leaf's rise
  const boxW = 4.4 * SIGN_BOX / 2048, logoH = 1.12 * (512 + SIGN_RISE) / 512;
  const signLogoMesh = new THREE.Mesh(new THREE.PlaneGeometry(boxW, logoH),
    lambert('#FFFFFF', '#FFFFFF', { map: signLogo(logo), alphaTest: 0.5 }));
  signLogoMesh.position.set(15.95 + boxW / 2, 6.68 + logoH / 2, BAND + 0.05 + 0.22 + 0.004);
  const signGroup = new THREE.Group().add(sign, signLogoMesh);
  const sc = centreOf(signGroup);
  grow(anchor(signGroup, sc.x, sc.y, sc.z), 'pop', 3.55, 3.78);
  const led = new THREE.Group();
  led.add(piece(16.15, 20.15, 8.15, 10.6, BAND - 0.25, BAND, plain.s));
  const screen = new THREE.Mesh(boxGeo(16.27, 20.03, 8.27, 10.48, BAND - 0.02, BAND + 0.01), lambert(C.led, C.led));
  led.add(screen);
  led.add(piece(15.72, 16.08, 8.45, 9.15, BAND - 0.3, BAND + 0.05, plain.w), piece(20.22, 20.58, 8.45, 9.15, BAND - 0.3, BAND + 0.05, plain.w));
  const lc = centreOf(led);
  grow(anchor(led, lc.x, lc.y, lc.z), 'pop', 3.5, 3.74);
  // the roof canopy over the middle: a wood soffit sloping down to the front, under a maroon roof
  const canopy = new THREE.Group();
  const prof = new THREE.Shape([[3.0, 1.0], [13.95, 1.0], [15.1, 1.72], [3.0, 1.72]].map(([z, y]) => new THREE.Vector2(-z, ROOF + y)));
  const soffit = new THREE.ExtrudeGeometry(prof, { depth: 15.9, bevelEnabled: false }).rotateY(Math.PI / 2).translate(10.2, 0, 0);
  canopy.add(solid(soffit, lambert(C.white, C.wood)));
  canopy.add(piece(10.05, 26.25, ROOF + 1.72, ROOF + 1.98, 2.9, 15.25, lambert(C.white, '#6F6562')));
  canopy.add(piece(10.0, 26.3, ROOF + 1.66, ROOF + 1.9, 15.1, 15.32, lambert(C.white, C.maroon)));
  grow(canopy, 'drop', 3.45, 3.72);

  /* --- the site: the walkway along the front, the parking, the road --- */
  const site = [], siteMeshes = [];
  const surface = (x0, x1, z0, z1, y, mat, order) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), mat);
    m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    m.receiveShadow = true; m.renderOrder = order;
    scene.add(m); site.push(mat); siteMeshes.push(m);
    return m;
  };
  const fade = (color, opts = {}) => new THREE.MeshLambertMaterial({ color, transparent: true, opacity: 0, ...opts });
  surface(-60, 100, 20.75, 44, 0.008, fade(C.road), 0);
  surface(-60, 100, 44, 130, 0.008, fade('#93AD72'), 0);
  const hedge = new THREE.Mesh(boxGeo(-60, 100, 0, 0.7, 44.4, 45.4), fade('#4F7A36'));
  hedge.castShadow = hedge.receiveShadow = true; hedge.renderOrder = 4;
  scene.add(hedge); site.push(hedge.material); siteMeshes.push(hedge);
  surface(-4, 40.5, 14.65, 20.6, 0.010, fade(C.park), 1);
  surface(-4, 40.5, 20.6, 20.75, 0.012, fade('#8F8E89'), 1);
  for (let x = -2.6; x < 40; x += 2.6) if (x < 15.9 || x > 19.5) surface(x - 0.05, x + 0.05, 15.0, 19.9, 0.014, fade(C.yellow), 2);
  for (let x = -50; x < 90; x += 6) surface(x, x + 3, 27.2, 27.35, 0.012, fade(C.yellow), 2);
  const walkTex = walkway();
  surface(16.2, 19.2, 14.65, 20.6, 0.03, fade('#FFFFFF', { map: walkTex }), 3);
  const curbTex = stripes(); curbTex.wrapS = THREE.RepeatWrapping; curbTex.repeat.set(4, 1);
  const curbMat = fade('#FFFFFF', { map: curbTex });
  for (const [a, b] of [[-0.6, 16.2], [19.2, 36.6]]) {
    const c = new THREE.Mesh(boxGeo(a, b, 0, 0.2, 14.45, 14.65), curbMat);
    c.castShadow = c.receiveShadow = true; c.renderOrder = 4;
    scene.add(c); siteMeshes.push(c);
  }
  site.push(curbMat);
  curbTex.repeat.set(4, 1);
  // the walkway under the balconies, raised a step
  const walk = solid(boxGeo(-0.6, 36.6, 0, 0.15, DEPTH, 14.45), lambert(C.slab, C.walk));
  walk.visible = false;
  scene.add(walk);
  // planters along the front of the walkway, clear of the entrance
  const planterMat = lambert(C.planter), shrubMat = lambert('#E9EEE4', C.shrub);
  for (let x = 1.0; x < 35.5; x += 2.25) {
    if (x > 15.6 && x < 19.8) continue;
    const p = piece(x - 0.42, x + 0.42, 0.15, 0.6, 13.75, 14.25, planterMat);
    const shrub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 1), shrubMat);
    shrub.position.set(0.42, 0.72, 0.25); shrub.castShadow = true;
    p.add(shrub);
    grow(anchor(new THREE.Group().add(p), x, 0.15, 14.0), 'pop', t(x, 3.62, 0.1), t(x, 3.62, 0.1) + 0.14);
  }

  /* ---------- one frame ---------- */
  let keys = null, W = 1600, H = 900, starts = [0, 0.194, 0.336, 0.531, 0.708, 0.885];
  function setup(layout, w, h, chapterStarts) {
    W = w; H = h; keys = track(CAMERA[layout]); starts = chapterStarts;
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
    // the plans draw, the walls rise, the slabs sweep across
    floors[0].uDraw.value = seg(s, 0.1, 0.62);
    floors[1].uDraw.value = seg(s, 2.06, 2.28);
    floors[2].uDraw.value = seg(s, 2.56, 2.78);
    floors[0].uRise.value = seg(s, 1.05, 1.85);
    floors[1].uRise.value = seg(s, 2.25, 2.55);
    floors[2].uRise.value = seg(s, 2.74, 2.98);
    floors.forEach(f => { f.built.visible = f.uRise.value > 0; f.plan.visible = f.uDraw.value > 0; });
    const sweep = (m, a, b) => { const k = smooth(seg(s, a, b)); m.visible = k > 0; m.scale.x = Math.max(k, 1e-4); };
    sweep(slabs[0], 1.98, 2.12); sweep(slabs[1], 2.48, 2.62); sweep(slabs[2], 3.0, 3.14);
    annexRoof.visible = s > 2.06;
    parapet.visible = s > 3.1; parapet.scale.y = Math.max(easeOut(seg(s, 3.1, 3.3)), 1e-4);
    walk.visible = s > 1.05; walk.scale.y = Math.max(easeOut(seg(s, 1.05, 1.4)), 1e-4);
    for (const a of anims) {
      const k = easeOut(seg(s, a.a, a.b));
      a.obj.visible = k > 0;
      if (a.kind === 'sx') a.obj.scale.x = Math.max(k, 1e-4);
      else if (a.kind === 'sy') a.obj.scale.y = Math.max(k, 1e-4);
      else if (a.kind === 'drop') a.obj.position.y = a.base.y + (1 - k) * 5;
      else if (a.kind === 'pop') a.obj.scale.setScalar(Math.max(k, 1e-4));
    }
    // the paper fades into the ground as the building rises; the real colours come in with the roof
    const pk = smooth(seg(s, 1.0, 1.6));
    paperMat.color.set('#EDEEEA').lerp(new THREE.Color(BG), pk);
    paper.visible = pk < 1;
    const ck = smooth(seg(s, 3.3, 3.85));
    for (const m of lerped) m.color.lerpColors(m.userData.white, m.userData.real, ck);
    uClad.value = ck;
    const sk = smooth(seg(s, 3.3, 3.8));
    for (const m of site) m.opacity = sk;
    for (const m of siteMeshes) m.visible = sk > 0;
    for (const m of edgeMats) m.opacity = 0.5 - 0.28 * ck;
  }

  function frame(i, n, at) {
    const p = n > 1 ? i / (n - 1) : 0, s = at ?? storyTime(p);
    pose(s);
    const c = keys(s), az = c.az * Math.PI / 180, el = Math.min(c.el, 89.6) * Math.PI / 180;
    camera.fov = c.fov;
    camera.position.set(c.tx + c.dist * Math.cos(el) * Math.sin(az), c.ty + c.dist * Math.sin(el), c.tz + c.dist * Math.cos(el) * Math.cos(az));
    camera.up.set(0, 1, 0);
    camera.lookAt(c.tx, c.ty, c.tz);
    camera.setViewOffset(W, H, -c.sx * W, c.sy * H, W, H);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    return { s: +s.toFixed(3) };
  }
  return { setup, frame };
}

// shared by the railings (created before createStory runs, so they exist once)
const railGlass = new THREE.MeshLambertMaterial({ color: '#CFE0E4', transparent: true, opacity: 0.38, depthWrite: false });
const steel = new THREE.MeshLambertMaterial({ color: C.steel });
