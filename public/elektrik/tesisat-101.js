/* Elektrik tesisatı 101 — doğrudan etkileşimli 3B kesit.
   Tüm geometri ve dokular kodla üretilir. Panelsiz: tıklayarak kapak, şalter, KAR ve sigortaları kullanın. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = (id) => document.getElementById(id);
const fmt = (n, d = 2) => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: d });

/* ================================================================== */
/* Hesap verisi                                                       */
/* ================================================================== */
const IZ_B1 = { 1.5: 15.5, 2.5: 21, 4: 28, 6: 36, 10: 50 };
const K_TEMP = { 25: 1.06, 30: 1.0, 35: 0.94, 40: 0.87, 45: 0.79, 50: 0.71 };
const K_GROUP = { 1: 1.0, 2: 0.8, 3: 0.7, 4: 0.65 };
const CURVE_K = { B: 5, C: 10, D: 20 };
const RHO_DROP = 0.0225, RHO_LOOP = 0.027, ZS_SOURCE = 0.35, U0 = 230, KD = 0.6;

const CIRCUITS = [
  { id: 'c1', name: 'Aydınlatma', tag: 'C1', P: 600, L: 18, S: 1.5, curve: 'B', In: 10, cos: 0.95, lim: 3, grp: 2, color: 0xf5b942 },
  { id: 'c2', name: 'Salon prizleri', tag: 'C2', P: 2200, L: 22, S: 2.5, curve: 'C', In: 16, cos: 0.95, lim: 5, grp: 2, color: 0x60a5fa },
  { id: 'c3', name: 'Mutfak prizleri', tag: 'C3', P: 3000, L: 14, S: 2.5, curve: 'C', In: 16, cos: 0.95, lim: 5, grp: 2, color: 0xc084fc },
  { id: 'c4', name: 'Banyo ve termosifon', tag: 'C4', P: 2000, L: 16, S: 2.5, curve: 'C', In: 16, cos: 1.0, lim: 5, grp: 2, color: 0x2dd4bf },
  { id: 'c5', name: 'Klima', tag: 'C5', P: 1800, L: 12, S: 2.5, curve: 'C', In: 16, cos: 0.9, lim: 5, grp: 1, color: 0xfb923c },
];
const G = { temp: 30, Ra: 20, main: 40, kar: 40, sel: 'c1' };
const S = { mainOn: true, karOn: true, mcbOn: CIRCUITS.map(() => true), tripped: CIRCUITS.map(() => false) };

function calc(c) {
  const Ib = c.P / (U0 * c.cos);
  const kt = K_TEMP[G.temp], kg = K_GROUP[c.grp];
  const Iz = IZ_B1[c.S] * kt * kg;
  const dU = (2 * RHO_DROP * c.L * Ib * c.cos) / c.S;
  const dUp = (dU / U0) * 100;
  const Zs = ZS_SOURCE + (2 * RHO_LOOP * c.L) / c.S;
  const Ik = U0 / Zs, Ia = CURVE_K[c.curve] * c.In;
  const ok = { load: Ib <= c.In && c.In <= Iz, drop: dUp <= c.lim, trip: Ik >= Ia };
  return { Ib, Iz, kt, kg, dU, dUp, Zs, Ik, Ia, ok, pass: ok.load && ok.drop && ok.trip, overload: Ib > c.In };
}
const powered = (i) => S.mainOn && S.karOn && S.mcbOn[i];

/* ================================================================== */
/* Renderer, sahne, gökyüzü                                           */
/* ================================================================== */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 300);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 0.3; controls.maxDistance = 30; controls.maxPolarAngle = 1.62;

const sun = new THREE.DirectionalLight(0xffd9a8, 2.1);
sun.position.set(8, 9, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
const hemi = new THREE.HemisphereLight(0xbcd2ff, 0x2a2a22, 0.5);
scene.add(sun, hemi);

function makeSky(day) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
  const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  if (day) { gr.addColorStop(0, '#4f97dc'); gr.addColorStop(0.45, '#a9d2f2'); gr.addColorStop(0.5, '#e6f1f8'); gr.addColorStop(0.5, '#6e8a6a'); gr.addColorStop(1, '#3e5a3e'); }
  else { gr.addColorStop(0, '#16213d'); gr.addColorStop(0.3, '#41426b'); gr.addColorStop(0.44, '#c8706a'); gr.addColorStop(0.5, '#f0a35e'); gr.addColorStop(0.5, '#2c3326'); gr.addColorStop(1, '#161c14'); }
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const sx = 700, sy = 250;
  const rg = g.createRadialGradient(sx, sy, 4, sx, sy, 150);
  rg.addColorStop(0, day ? 'rgba(255,255,240,.95)' : 'rgba(255,214,150,.95)'); rg.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 1024, 512);
  const t = new THREE.CanvasTexture(cv);
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let envRT = null;
function applyTheme() {
  const day = document.documentElement.dataset.theme === 'light';
  const sky = makeSky(day);
  scene.background = sky;
  if (envRT) envRT.dispose();
  envRT = pmrem.fromEquirectangular(sky);
  scene.environment = envRT.texture;
  scene.environmentIntensity = day ? 0.9 : 0.65;
  scene.fog = new THREE.Fog(day ? 0xd8e8f2 : 0x6a4f5e, 26, 80);
  sun.color.set(day ? 0xfff4dd : 0xffc98f);
  sun.intensity = day ? 2.4 : 2.0;
  renderer.toneMappingExposure = day ? 1.0 : 1.3;
}
applyTheme();
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

/* ================================================================== */
/* Prosedürel dokular                                                 */
/* ================================================================== */
function rnd(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
function mkTex(draw, size = 512, rx = 1, ry = 1, seed = 7) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d'); draw(g, size, rnd(seed));
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(rx, ry);
  return t;
}
function speckle(g, n, size, r, colors, maxS = 3) {
  for (let i = 0; i < n; i++) { g.fillStyle = colors[Math.floor(r() * colors.length)]; const s = 1 + r() * maxS; g.fillRect(r() * size, r() * size, s, s); }
}
const T = {
  grass: mkTex((g, s, r) => { g.fillStyle = '#35603a'; g.fillRect(0, 0, s, s); speckle(g, 9000, s, r, ['#2c5232', '#41723f', '#4a7d45', '#27492d'], 3); }, 512, 10, 10, 3),
  soil: mkTex((g, s, r) => { g.fillStyle = '#4a3a2c'; g.fillRect(0, 0, s, s); speckle(g, 7000, s, r, ['#3b2e22', '#5a4636', '#654f3d', '#33281e'], 4); }, 512, 6, 1, 5),
  plaster: mkTex((g, s, r) => { g.fillStyle = '#e7e2d6'; g.fillRect(0, 0, s, s); speckle(g, 6000, s, r, ['#ddd8cc', '#efebe0', '#d6d1c4'], 2); }, 512, 1, 1, 11),
  wood: mkTex((g, s, r) => {
    const n = 8; for (let i = 0; i < n; i++) {
      const base = 150 + Math.floor(r() * 30); g.fillStyle = `rgb(${base + 40},${base},${base - 55})`; g.fillRect(0, (i * s) / n, s, s / n);
      for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(80,45,20,${0.05 + r() * 0.1})`; g.fillRect(r() * s, (i * s) / n + r() * (s / n), 20 + r() * 80, 1); }
      g.fillStyle = 'rgba(40,22,10,.55)'; g.fillRect(0, (i * s) / n, s, 2);
      const off = r() * s; g.fillRect(off, (i * s) / n, 2, s / n);
    }
  }, 512, 1.5, 1.5, 13),
  tile: mkTex((g, s) => { const n = 4; g.fillStyle = '#c9d8dc'; g.fillRect(0, 0, s, s); g.fillStyle = '#9fb0b4'; for (let i = 0; i <= n; i++) { g.fillRect((i * s) / n - 1, 0, 3, s); g.fillRect(0, (i * s) / n - 1, s, 3); } }, 512, 2, 2, 17),
  kitchen: mkTex((g, s, r) => { const n = 4; g.fillStyle = '#d8d2c2'; g.fillRect(0, 0, s, s); speckle(g, 1500, s, r, ['#cfc9b8', '#e2dccc'], 2); g.fillStyle = '#a9a28f'; for (let i = 0; i <= n; i++) { g.fillRect((i * s) / n - 1, 0, 3, s); g.fillRect(0, (i * s) / n - 1, s, 3); } }, 512, 2, 2, 19),
  concrete: mkTex((g, s, r) => { g.fillStyle = '#aaaca8'; g.fillRect(0, 0, s, s); speckle(g, 8000, s, r, ['#9a9c98', '#b8bab5', '#8f918d'], 3); }, 512, 4, 4, 23),
  bark: mkTex((g, s, r) => { g.fillStyle = '#5a4630'; g.fillRect(0, 0, s, s); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(30,20,10,${0.2 + r() * 0.3})`; g.fillRect(r() * s, 0, 2 + r() * 3, s); } }, 256, 1, 2, 29),
};

/* ================================================================== */
/* Malzemeler ve yardımcılar                                          */
/* ================================================================== */
const std = (o) => new THREE.MeshStandardMaterial(o);
const M = {
  slab: std({ map: T.concrete, bumpMap: T.concrete, bumpScale: 0.6, roughness: 0.95 }),
  panelBody: std({ color: 0xe9ebe9, roughness: 0.42, metalness: 0.3 }),
  panelIn: std({ color: 0x9aa29a, roughness: 0.85 }),
  rail: std({ color: 0xcfd2d6, roughness: 0.3, metalness: 0.9 }),
  dev: std({ color: 0xf3f3ef, roughness: 0.38 }),
  devDark: std({ color: 0x23272d, roughness: 0.45 }),
  rcd: std({ color: 0xdadee3, roughness: 0.4 }),
  meter: std({ color: 0xd2d8dd, roughness: 0.45, metalness: 0.25 }),
  glass: std({ color: 0xa9d4f5, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.45, emissive: 0x5a86a8, emissiveIntensity: 0.35 }),
  lcd: std({ color: 0xa8f0b4, emissive: 0x2fbf56, emissiveIntensity: 1.0, roughness: 0.4 }),
  brown: std({ color: 0x7a4a24, roughness: 0.5 }), blue: std({ color: 0x2f6fd1, roughness: 0.5 }),
  white: std({ color: 0xf5f5f0, roughness: 0.5 }),
  copper: std({ color: 0xb87333, roughness: 0.3, metalness: 0.95 }),
  furn: std({ color: 0x9aa89a, roughness: 0.7 }), furn2: std({ color: 0x6f7f9a, roughness: 0.8 }),
  pole: std({ color: 0x8a8d90, roughness: 0.6, metalness: 0.4 }),
  foliage: std({ color: 0x3f7a40, roughness: 0.9, flatShading: true }),
  trunk: std({ map: T.bark, roughness: 1 }),
  dark: std({ color: 0x1f2328, roughness: 0.6 }),
};
const stripeTex = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d');
  g.fillStyle = '#f2c230'; g.fillRect(0, 0, 32, 8); g.fillStyle = '#2f9e44'; g.fillRect(32, 0, 32, 8);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(90, 1); return t;
})();
const earthMat = std({ map: stripeTex, roughness: 0.5 });

const parts = {};
const mk = (name) => { const g = new THREE.Group(); g.name = name; parts[name] = g; scene.add(g); return g; };
const pickables = [];

function box(w, h, d, mat, x, y, z, parent, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; (parent || scene).add(m); return m;
}
function cyl(rt, rb, h, mat, x, y, z, parent, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent || scene).add(m); return m;
}
function tube(pts, r, mat, parent) {
  const v = pts.map((p) => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(v, false, 'catmullrom', 0.03);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(24, v.length * 10), r, 8), mat);
  m.castShadow = true; parent.add(m); return m;
}
const hitMat = new THREE.MeshBasicMaterial({ visible: false });
function hit(w, h, d, x, y, z, parent, data) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMat);
  m.position.set(x, y, z); m.userData = data; parent.add(m); pickables.push(m); return m;
}
function textPlane(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = Math.round((256 * h) / w);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  const redraw = (...a) => { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); draw(g, cv.width, cv.height, ...a); tex.needsUpdate = true; };
  return { mesh: m, redraw };
}
const labelDraw = (lines) => (g, W, Hh) => {
  g.fillStyle = '#1b1f24'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((t, i) => { g.font = (i === 0 ? '700 ' : '600 ') + Math.round(Hh / (lines.length + 0.6)) + 'px Inter, Segoe UI, sans-serif'; g.fillText(t, W / 2, (Hh * (i + 0.7)) / (lines.length + 0.4)); });
};

/* ================================================================== */
/* Zemin, bina, odalar                                                */
/* ================================================================== */
{
  T.grass.repeat.set(16, 13);
  const gm = [std({ map: T.soil, roughness: 1 }), std({ map: T.soil, roughness: 1 }), std({ map: T.grass, bumpMap: T.grass, bumpScale: 0.8, roughness: 1 }), std({ color: 0x20180f }), std({ map: T.soil, roughness: 1 }), std({ map: T.soil, roughness: 1 })];
  const ground = new THREE.Mesh(new THREE.BoxGeometry(22, 1.9, 18), gm);
  ground.position.set(0, -0.99, -1); ground.receiveShadow = true; scene.add(ground);
}
box(8.5, 0.16, 6.5, M.slab, 0, -0.08, 0);
const floorSpec = [
  { x: -2.25, z: -1.5, w: 3.5, d: 3, tex: T.kitchen }, { x: -2.25, z: 1.5, w: 3.5, d: 3, tex: T.tile }, { x: 1.75, z: 0, w: 4.5, d: 6, tex: T.wood },
];
floorSpec.forEach(({ x, z, w, d, tex }) => {
  const t = tex.clone(); t.needsUpdate = true; t.repeat.set(w / 2, d / 2);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, d - 0.1), std({ map: t, bumpMap: t, bumpScale: 0.4, roughness: 0.55 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.004, z); m.receiveShadow = true; scene.add(m);
});

const H = 2.6;
const walls = new THREE.Group(); scene.add(walls);
const wallMats = [];
function wall(x1, z1, x2, z2, gaps = []) {
  const horiz = z1 === z2; const a = horiz ? x1 : z1, b = horiz ? x2 : z2;
  const segs = []; let cur = a;
  gaps.slice().sort((p, q) => p[0] - q[0]).forEach(([g0, g1]) => { segs.push([cur, g0, H, 0]); segs.push([g0, g1, H - 2.05, 2.05]); cur = g1; });
  segs.push([cur, b, H, 0]);
  segs.forEach(([s0, s1, h, y0]) => {
    const len = s1 - s0; if (len <= 0.001) return;
    const t = T.plaster.clone(); t.needsUpdate = true; t.repeat.set(len / 2, h / 2);
    const mat = std({ map: t, bumpMap: t, bumpScale: 0.25, roughness: 0.92, transparent: true, opacity: 1 });
    wallMats.push(mat);
    const mid = (s0 + s1) / 2;
    const m = new THREE.Mesh(new THREE.BoxGeometry(horiz ? len : 0.12, h, horiz ? 0.12 : len), mat);
    m.position.set(horiz ? mid : x1, y0 + h / 2, horiz ? z1 : mid); m.castShadow = true; m.receiveShadow = true; walls.add(m);
    // süpürgelik
    const sb = new THREE.Mesh(new THREE.BoxGeometry(horiz ? len : 0.15, 0.08, horiz ? 0.15 : len), std({ color: 0xf2efe6, roughness: 0.6 }));
    sb.position.set(horiz ? mid : x1, 0.04, horiz ? z1 : mid); sb.receiveShadow = true; if (y0 === 0) walls.add(sb);
  });
}
wall(-4, -3, 4, -3); wall(-4, -3, -4, 3); wall(4, -3, 4, 3);
wall(-0.5, -3, -0.5, 3, [[-1.6, -0.6], [1.0, 2.0]]); wall(-4, 0, -0.5, 0);
let wallsGhost = false;
function setWalls(ghost) { wallsGhost = ghost; wallMats.forEach((m) => { m.opacity = ghost ? 0.22 : 1; m.depthWrite = !ghost; m.needsUpdate = true; }); }

// mobilya
const furn = new THREE.Group(); scene.add(furn);
box(0.62, 0.9, 3.0, M.furn, -3.66, 0.45, -1.4, furn); box(0.64, 0.04, 3.04, M.white, -3.66, 0.92, -1.4, furn);
box(0.7, 1.7, 0.65, M.white, -1.3, 0.85, -2.6, furn); // buzdolabı
box(1.0, 0.42, 2.2, M.furn2, 2.9, 0.21, 1.9, furn); box(1.0, 0.45, 0.2, M.furn2, 3.35, 0.65, 1.9, furn);
box(1.7, 0.5, 0.75, M.white, -2.7, 0.25, 2.55, furn); // küvet
box(1.2, 0.04, 0.7, M.furn2, 1.6, 0.4, 0.7, furn); // sehpa
// pencere
const win = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 0.14), M.glass); win.position.set(2.6, 1.55, -3); scene.add(win);

/* ================================================================== */
/* Şebeke direği, sayaç, pano                                         */
/* ================================================================== */
const PZ = -2.885, PX = 1.0, PY = 1.5;
const gService = mk('service');
// beton direk
cyl(0.09, 0.13, 5.0, std({ map: T.concrete, roughness: 0.95 }), 0, 2.5, -4.9, gService, 16);
box(1.2, 0.07, 0.07, M.pole, 0, 4.7, -4.9, gService);
for (const x of [-0.5, 0, 0.5]) { cyl(0.03, 0.03, 0.1, std({ color: 0xcfc9bd, roughness: 0.3 }), x, 4.78, -4.9, gService, 12); }
tube([[0, 4.7, -4.9], [0, 4.2, -4.3], [0, 3.6, -3.4], [0, 3.0, -3.0], [0, 2.9, PZ], [0, 1.8, PZ]], 0.011, M.dark, gService);
tube([[-0.5, 4.78, -4.9], [-5, 4.4, -4.9]], 0.01, M.dark, gService); tube([[0.5, 4.78, -4.9], [5, 4.4, -4.9]], 0.01, M.dark, gService);

const gMeter = mk('meter');
box(0.3, 0.42, 0.12, M.meter, 0, 1.55, PZ, gMeter);
box(0.2, 0.09, 0.01, M.lcd, 0, 1.64, PZ + 0.065, gMeter, false);
box(0.23, 0.22, 0.004, M.glass, 0, 1.52, PZ + 0.063, gMeter, false);
cyl(0.025, 0.025, 0.012, M.devDark, 0, 1.42, PZ + 0.066, gMeter).rotation.x = Math.PI / 2;
hit(0.32, 0.44, 0.14, 0, 1.55, PZ + 0.02, gMeter, { type: 'part', key: 'meter' });

const gMain = mk('main'), gKar = mk('kar'), gMcb = mk('mcb'), gPanel = mk('panel');
box(0.62, 0.52, 0.11, M.panelBody, PX, PY, PZ, gPanel);
box(0.58, 0.48, 0.02, M.panelIn, PX, PY, PZ - 0.04, gPanel, false);
box(0.54, 0.03, 0.012, M.rail, PX, PY + 0.1, PZ - 0.02, gPanel, false);
box(0.54, 0.03, 0.012, M.rail, PX, PY - 0.1, PZ - 0.02, gPanel, false);
box(0.5, 0.012, 0.012, M.brown, PX, PY + 0.17, PZ, gPanel, false);
box(0.5, 0.012, 0.012, M.blue, PX, PY + 0.19, PZ, gPanel, false);
const peBar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.014, 0.012), earthMat); peBar.position.set(PX, PY - 0.2, PZ); gPanel.add(peBar);

const DEVZ = PZ + 0.03;
const leverMatOn = M.devDark, leverMatOff = std({ color: 0x8a8f96, roughness: 0.5 }), leverMatTrip = std({ color: 0xef4444, roughness: 0.5 });
// ana şalter
const mainSw = new THREE.Group(); mainSw.position.set(PX - 0.2, PY - 0.1, DEVZ); gMain.add(mainSw);
box(0.09, 0.1, 0.05, M.dev, 0, 0, 0, mainSw);
const mainLever = box(0.032, 0.03, 0.02, leverMatOn, 0, 0.016, 0.035, mainSw, false);
const mainTx = textPlane(0.075, 0.04, labelDraw(['40 A', '2P'])); mainTx.mesh.position.set(0, -0.022, 0.0262); mainSw.add(mainTx.mesh);
hit(0.1, 0.11, 0.08, 0, 0, 0.03, mainSw, { type: 'main' });
// KAR
const karDev = new THREE.Group(); karDev.position.set(PX - 0.1, PY - 0.1, DEVZ); gKar.add(karDev);
box(0.09, 0.1, 0.05, M.rcd, 0, 0, 0, karDev);
const karLever = box(0.032, 0.03, 0.02, leverMatOn, -0.02, 0.016, 0.035, karDev, false);
const karTest = box(0.022, 0.018, 0.012, std({ color: 0xffd23f, roughness: 0.4, emissive: 0x7a5a00, emissiveIntensity: 0.4 }), 0.025, 0.027, 0.03, karDev, false);
const karLed = box(0.01, 0.01, 0.008, std({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1 }), 0.025, 0.012, 0.03, karDev, false);
const karTx = textPlane(0.075, 0.04, labelDraw(['30 mA', '40 A'])); karTx.mesh.position.set(0, -0.022, 0.0262); karDev.add(karTx.mesh);
hit(0.04, 0.05, 0.08, -0.02, 0.016, 0.03, karDev, { type: 'kar-reset' });
hit(0.035, 0.035, 0.08, 0.025, 0.027, 0.03, karDev, { type: 'kar-test' });
// MCB'ler
const MCB_X0 = PX - 0.2, MCB_STEP = 0.055;
const mcbs = CIRCUITS.map((c, i) => {
  const g = new THREE.Group(); g.position.set(MCB_X0 + i * MCB_STEP, PY + 0.1, DEVZ); gMcb.add(g);
  box(0.045, 0.09, 0.05, M.dev, 0, 0, 0, g);
  box(0.045, 0.012, 0.004, std({ color: c.color, roughness: 0.4 }), 0, -0.037, 0.026, g, false);
  const lever = box(0.02, 0.028, 0.02, leverMatOn, 0, 0.012, 0.035, g, false);
  const tx = textPlane(0.04, 0.035, labelDraw(['C16'])); tx.mesh.position.set(0, -0.012, 0.0262); g.add(tx.mesh);
  box(0.03, 0.006, 0.004, M.rail, 0, 0.044, 0.026, g, false); box(0.03, 0.006, 0.004, M.rail, 0, -0.044, 0.026, g, false);
  hit(0.05, 0.1, 0.08, 0, 0, 0.03, g, { type: 'mcb', i });
  return { g, lever, tx, x: g.position.x };
});
// kapak
const doorPivot = new THREE.Group(); doorPivot.position.set(PX - 0.31, PY, PZ + 0.056); gPanel.add(doorPivot);
box(0.62, 0.52, 0.012, M.panelBody, 0.31, 0, 0.006, doorPivot);
box(0.04, 0.018, 0.012, M.devDark, 0.55, 0, 0.018, doorPivot, false);
const doorPlate = textPlane(0.3, 0.05, labelDraw(['DAİRE PANOSU'])); doorPlate.mesh.position.set(0.31, 0.2, 0.0125); doorPivot.add(doorPlate.mesh); doorPlate.redraw();
hit(0.62, 0.52, 0.03, 0.31, 0, 0.012, doorPivot, { type: 'door' });
hit(0.62, 0.52, 0.11, PX, PY, PZ, gPanel, { type: 'door' });
let doorTarget = 0, doorCur = 0;

// iç kablolama
const cabBrown = std({ color: 0x7a4a24, roughness: 0.5 }), cabBlue = std({ color: 0x2f6fd1, roughness: 0.5 });
tube([[0, 1.35, PZ], [0, 1.12, PZ], [PX - 0.25, 1.12, PZ], [PX - 0.25, PY - 0.14, DEVZ]], 0.008, M.dark, gMeter);
tube([[PX - 0.2, PY - 0.05, DEVZ + 0.02], [PX - 0.2, PY, DEVZ + 0.03], [PX - 0.1, PY, DEVZ + 0.03], [PX - 0.1, PY - 0.05, DEVZ + 0.02]], 0.005, cabBrown, gMain);
tube([[PX - 0.1, PY - 0.05, DEVZ + 0.02], [PX - 0.1, PY + 0.17, DEVZ + 0.02], [PX - 0.06, PY + 0.17, DEVZ + 0.02]], 0.005, cabBrown, gKar);
tube([[PX - 0.12, PY - 0.05, DEVZ + 0.02], [PX - 0.12, PY + 0.19, DEVZ + 0.02], [PX - 0.04, PY + 0.19, DEVZ + 0.02]], 0.005, cabBlue, gKar);

/* ================================================================== */
/* Devre kabloları, prizler, armatürler                               */
/* ================================================================== */
const cg = {};
CIRCUITS.forEach((c, i) => { cg[c.id] = { group: mk('cables-' + c.id), outlets: mk('outlets-' + c.id), i }; });
const cabMats = {};
CIRCUITS.forEach((c) => { cabMats[c.id] = std({ color: c.color, roughness: 0.45, emissive: 0x000000, transparent: true }); });
const Y = { c1: 2.5, c2: 2.46, c3: 2.42, c4: 2.38, c5: 2.34 };
const cableR = 0.008;
const lampObjs = [], lampLights = [];
const tagCircuit = (obj, id) => { obj.traverse((o) => { if (o.isMesh) { o.userData.circuit = id; if (!pickables.includes(o)) pickables.push(o); } }); };

function trunk(id, pts) { const m = tube(pts, cableR, cabMats[id], cg[id].group); m.userData = { type: 'circuit', id }; pickables.push(m); return m; }
function drop(id, x, yTop, yBot, z) { const m = tube([[x, yTop, z], [x, (yTop + yBot) / 2, z], [x, yBot + 0.04, z]], cableR * 0.9, cabMats[id], cg[id].group); m.userData = { type: 'circuit', id }; pickables.push(m); }
function socket(id, x, y, z, rotY = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; cg[id].outlets.add(g);
  box(0.09, 0.09, 0.02, M.white, 0, 0, 0, g);
  cyl(0.022, 0.022, 0.012, M.devDark, 0, 0, 0.012, g, 16).rotation.x = Math.PI / 2;
  box(0.012, 0.012, 0.012, M.copper, -0.028, 0, 0.012, g, false); box(0.012, 0.012, 0.012, M.copper, 0.028, 0, 0.012, g, false);
  box(0.03, 0.006, 0.01, M.copper, 0, 0.036, 0.012, g, false);
  hit(0.1, 0.1, 0.06, 0, 0, 0.02, g, { type: 'circuit', id });
  return g;
}
function lamp(x, z) {
  const g = new THREE.Group(); g.position.set(x, 2.52, z); cg.c1.outlets.add(g);
  const mat = std({ color: 0xfff1c9, emissive: 0xffd36a, emissiveIntensity: 1.5, roughness: 0.4 });
  cyl(0.17, 0.17, 0.05, mat, 0, 0, 0, g, 28).castShadow = false;
  cyl(0.19, 0.19, 0.015, M.white, 0, 0.03, 0, g, 28);
  hit(0.4, 0.15, 0.4, 0, 0, 0, g, { type: 'circuit', id: 'c1' });
  lampObjs.push(mat);
  const pl = new THREE.PointLight(0xffe0b0, 6, 6, 2); pl.position.set(x, 2.3, z); scene.add(pl); lampLights.push(pl);
}
const mx = (i) => mcbs[i].x;
[[1.2, -0.8], [2.8, -0.8], [2.0, 1.8], [-2.2, -1.5], [-2.2, 1.5]].forEach(([x, z]) => lamp(x, z));
trunk('c1', [[mx(0), PY + 0.14, PZ], [mx(0), Y.c1, PZ], [1.2, Y.c1, PZ], [1.2, Y.c1, -0.8], [2.8, Y.c1, -0.8], [2.8, Y.c1, 0.5], [2.0, Y.c1, 1.8]]);
trunk('c1', [[1.2, Y.c1, -0.8], [-0.5, Y.c1, -0.8], [-2.2, Y.c1, -1.5]]);
trunk('c1', [[-2.2, Y.c1, -1.5], [-2.2, Y.c1, 0.2], [-2.2, Y.c1, 1.5]]);
trunk('c2', [[mx(1), PY + 0.14, PZ], [mx(1), Y.c2, PZ], [2.6, Y.c2, PZ], [3.84, Y.c2, PZ], [3.84, Y.c2, -1.2], [3.84, Y.c2, 1.5]]);
socket('c2', 2.6, 0.3, -2.93); drop('c2', 2.6, Y.c2, 0.3, PZ);
socket('c2', 3.93, 0.3, -1.2, -Math.PI / 2); drop('c2', 3.84, Y.c2, 0.3, -1.2);
socket('c2', 3.93, 0.3, 1.5, -Math.PI / 2); drop('c2', 3.84, Y.c2, 0.3, 1.5);
trunk('c3', [[mx(2), PY + 0.14, PZ], [mx(2), Y.c3, PZ], [-3.6, Y.c3, PZ]]);
[-1.2, -2.4, -3.4].forEach((x, i) => { socket('c3', x, i === 0 ? 0.5 : 1.1, -2.93); drop('c3', x, Y.c3, i === 0 ? 0.5 : 1.1, PZ); });
trunk('c4', [[mx(3), PY + 0.14, PZ], [mx(3), Y.c4, PZ], [-1.2, Y.c4, PZ], [-1.2, Y.c4, 0.8], [-3.84, Y.c4, 0.8], [-3.84, Y.c4, 2.2]]);
{ const b = box(0.28, 0.5, 0.2, M.white, -3.82, 1.85, 0.8, cg.c4.outlets); b.userData = { type: 'circuit', id: 'c4' }; pickables.push(b); }
drop('c4', -3.84, Y.c4, 1.62, 0.8);
socket('c4', -3.93, 1.15, 2.2, Math.PI / 2); drop('c4', -3.84, Y.c4, 1.15, 2.2);
trunk('c5', [[mx(4), PY + 0.14, PZ], [mx(4), Y.c5, PZ], [3.7, Y.c5, PZ], [3.7, Y.c5, -1.5], [3.78, 2.12, -1.5]]);
{ const b = box(0.22, 0.3, 0.95, M.white, 3.84, 2.12, -1.5, cg.c5.outlets); b.userData = { type: 'circuit', id: 'c5' }; pickables.push(b); box(0.04, 0.05, 0.8, M.devDark, 3.72, 2.0, -1.5, cg.c5.outlets, false); }

/* topraklama */
const gEarth = mk('earth');
tube([[PX - 0.2, PY - 0.2, PZ], [PX - 0.2, PY - 0.3, PZ], [PX - 0.2, 0.12, PZ], [PX - 0.2, 0.1, -3.2], [PX - 0.2, 0.1, -3.9], [PX - 0.2, -0.05, -3.9]], 0.009, earthMat, gEarth);
cyl(0.022, 0.022, 1.7, M.copper, PX - 0.2, -0.85, -3.9, gEarth, 14);
box(0.12, 0.05, 0.12, M.copper, PX - 0.2, 0.02, -3.9, gEarth);
hit(0.3, 0.4, 0.3, PX - 0.2, 0, -3.9, gEarth, { type: 'part', key: 'earth' });

/* çevre: ağaçlar */
function tree(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  cyl(0.12 * s, 0.17 * s, 1.5 * s, M.trunk, 0, 0.75 * s, 0, g, 10);
  [[0, 2.0, 0, 1.0], [0.3, 2.6, 0.1, 0.75], [-0.25, 2.5, -0.2, 0.7]].forEach(([dx, dy, dz, r]) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), M.foliage); m.position.set(dx * s, dy * s, dz * s); m.castShadow = true; m.receiveShadow = true; g.add(m);
  });
}
[[-7, -5, 1.2], [6.5, -5.5, 1], [-8.5, 1, 1.1], [8, 2.5, 1.3], [-6.5, 5, 0.9], [7, -1.5, 0.9], [-9, -3, 1.4]].forEach(([x, z, s]) => tree(x, z, s));
// yol çizgisi (ön)
const road = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.2), std({ color: 0x3a3d40, roughness: 0.95 }));
road.rotation.x = -Math.PI / 2; road.position.set(0, 0.006, 6.3); road.receiveShadow = true; scene.add(road);
const stripe = new THREE.Mesh(new THREE.PlaneGeometry(22, 0.08), std({ color: 0xe8e2c8, roughness: 0.8 }));
stripe.rotation.x = -Math.PI / 2; stripe.position.set(0, 0.008, 6.3); scene.add(stripe);

/* ================================================================== */
/* Durum: enerji, şalter kolları, atma                                */
/* ================================================================== */
const toastEl = $('toast');
let toastT = 0;
function toast(msg, bad = false) {
  toastEl.textContent = msg; toastEl.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(toastT); toastT = setTimeout(() => { toastEl.className = ''; }, 3600);
}
const mkLever = (m, on, trip) => { m.material = trip ? leverMatTrip : on ? leverMatOn : leverMatOff; m.position.y = on ? 0.016 : trip ? 0.004 : -0.016; };

function applyState() {
  const all = CIRCUITS.map((c) => ({ c, r: calc(c) }));
  // aşırı yük: sigorta atar (mandallı)
  all.forEach(({ c, r }, i) => {
    if (S.mcbOn[i] && r.overload && S.mainOn && S.karOn) {
      S.mcbOn[i] = false; S.tripped[i] = true;
      toast(`${c.tag} sigortası attı: yük akımı ${fmt(r.Ib)} A, sigorta ${c.In} A. Yükü azaltıp kolu tekrar açın.`, true);
    }
  });
  mkLever(mainLever, S.mainOn, false);
  mkLever(karLever, S.karOn, !S.karOn);
  karLed.material.color.set(S.karOn ? 0x22c55e : 0xef4444); karLed.material.emissive.set(S.karOn ? 0x22c55e : 0xef4444);
  mainTx.redraw(); karTx.redraw();
  all.forEach(({ c, r }, i) => {
    const pw = powered(i);
    const m = cabMats[c.id]; const sel = c.id === G.sel;
    const colr = r.pass ? c.color : 0xef4444;
    m.color.setHex(pw ? colr : 0x44484c);
    m.emissive.setHex(pw && sel ? colr : 0x000000); m.emissiveIntensity = pw && sel ? 0.55 : 0;
    m.opacity = pw ? (sel ? 1 : 0.7) : 0.5;
    mkLever(mcbs[i].lever, S.mcbOn[i], S.tripped[i]);
    mcbs[i].tx.redraw();
  });
  const lampOn = powered(0);
  lampObjs.forEach((m) => { m.emissiveIntensity = lampOn ? 1.5 : 0; m.emissive.setHex(lampOn ? 0xffd36a : 0x000000); });
  lampLights.forEach((l) => { l.intensity = lampOn ? 6 : 0; });
}

/* ================================================================== */
/* Etiketler ve açıklama kartı                                        */
/* ================================================================== */
const labels = [];
const labelBox = $('lbs');
function label(text, x, y, z, cls = '') {
  const el = document.createElement('div'); el.className = 'lb ' + cls; el.textContent = text; labelBox.appendChild(el);
  labels.push({ el, p: new THREE.Vector3(x, y, z), cls });
}
label('Şebeke 230 V', 0, 5.1, -4.9); label('Sayaç', 0, 1.95, PZ);
label('Ana şalter', PX - 0.2, PY - 0.2, PZ + 0.05); label('KAR 30 mA', PX - 0.1, PY - 0.2, PZ + 0.05);
CIRCUITS.forEach((c, i) => label(c.tag, mx(i), PY + 0.2, PZ + 0.05));
label('Toprak çubuğu', PX - 0.2, -0.6, -3.9);
label('Salon', 2.0, 0.05, 2.4, 'room'); label('Mutfak', -2.2, 0.05, -2.4, 'room'); label('Banyo', -2.2, 0.05, 2.4, 'room');
let labelsOn = true;

const INFO = {
  meter: { t: 'Elektrik sayacı', b: 'Dağıtım şirketinin ölçü cihazı. Tükettiğiniz enerjiyi (kWh) sayar. Sayaçtan önceki bölüm şirkete aittir.', tip: 'Plombalıdır; kurcalamayın.', a: [0, 1.8, PZ + 0.1] },
  main: { t: 'Ana şalter (2P)', b: 'Bütün daireyi tek hamlede ayırır. Anma akımı abonelik gücüne ve besleme kablosuna uygun seçilir.', tip: 'Tıklayın: şalteri kapatıp açın.', a: [PX - 0.2, PY - 0.1, PZ + 0.07] },
  kar: { t: 'Kaçak akım rölesi (30 mA)', b: 'Akım faz-nötr dışında bir yoldan (örneğin vücuttan) akarsa milisaniyeler içinde keser. Aşırı akıma karşı korumaz.', tip: 'Sarı TEST düğmesine tıklayın: röle atar. Kola tıklayıp sıfırlayın.', a: [PX - 0.1, PY - 0.1, PZ + 0.07] },
  mcb: { t: 'Otomatik sigortalar (MCB)', b: 'Her devrenin kendi sigortası vardır. Aşırı yükte ısıl, kısa devrede manyetik olarak atar. B eğrisi 3–5, C eğrisi 5–10 katında manyetik açar.', tip: 'Bir sigortaya tıklayın: devre enerjisiz kalır.', a: [PX, PY + 0.12, PZ + 0.07] },
  cables: { t: 'Kablolar ve renkler', b: 'Kesit, akıma ve döşemeye göre seçilir: aydınlatma 1,5 mm², priz 2,5 mm² başlangıç noktasıdır. Faz kahverengi/siyah/gri, nötr açık mavi, koruma iletkeni sarı-yeşil.', tip: 'Kabloya tıklayın: devrenin hesabı açılır.', a: [2.6, Y.c2, PZ] },
  outlets: { t: 'Priz ve armatürler', b: 'Her devre bir hat boyunca prizleri ve armatürleri besler. Islak hacimde uygun IP sınıfı ve 30 mA KAR zorunludur.', tip: 'Bir prize veya lambaya tıklayın.', a: [-3.4, 1.1, -2.93] },
  earth: { t: 'Topraklama', b: 'Sarı-yeşil koruma iletkeni, panodaki PE barasından toprak çubuğuna gider. Arızada akım güvenli yoldan akar. Şart: Ra × IΔn ≤ 50 V.', tip: 'Direnci hesap kartında değiştirin. Yönetmelik sınırlarını kontrol edin.', a: [PX - 0.2, -0.3, -3.9] },
  service: { t: 'Şebeke girişi', b: 'Direkten gelen hat sayaca iner. Tek fazlı dairede faz ve nötr vardır; aralarında yaklaşık 230 V.', tip: 'Şebeke tarafında çalışma yalnızca yetkili ekiplerindir.', a: [0, 3.4, -3.4] },
};
const card = $('card'), lead = $('lead'), leadLine = lead.querySelector('line'), leadDot = lead.querySelector('circle');
let cardAnchor = null;
function showCard(key) {
  const d = INFO[key]; if (!d) return;
  card.innerHTML = `<button type="button" class="x" aria-label="Kapat">×</button><b>${d.t}</b><p>${d.b}</p><p class="tip">${d.tip}</p>`;
  card.classList.add('show'); lead.classList.add('show'); cardAnchor = new THREE.Vector3(...d.a);
  card.querySelector('.x').onclick = hideCard;
}
function hideCard() { card.classList.remove('show'); lead.classList.remove('show'); cardAnchor = null; }
function placeCard() {
  if (!cardAnchor) return;
  const v = cardAnchor.clone().project(camera);
  const w = innerWidth, h = innerHeight;
  let ax = ((v.x + 1) / 2) * w, ay = ((1 - v.y) / 2) * h;
  const front = v.z < 1;
  const cw = card.offsetWidth, ch = card.offsetHeight;
  let cx = ax + 70, cy = ay - ch - 40;
  if (cx + cw > w - 12) cx = ax - cw - 70;
  cx = Math.max(12, Math.min(w - cw - 12, cx)); cy = Math.max(70, Math.min(h - ch - 70, cy));
  card.style.transform = `translate(${cx}px, ${cy}px)`;
  const ex = cx + (cx > ax ? 0 : cw), ey = cy + ch / 2;
  leadLine.setAttribute('x1', ax); leadLine.setAttribute('y1', ay); leadLine.setAttribute('x2', ex); leadLine.setAttribute('y2', ey);
  leadDot.setAttribute('cx', ax); leadDot.setAttribute('cy', ay);
  lead.style.display = front ? '' : 'none';
}

/* ================================================================== */
/* Kamera görünümleri ve adımlar                                      */
/* ================================================================== */
const VIEWS = {
  genel: { pos: [1.4, 8.2, 13.2], tgt: [0, 0.4, -0.9] },
  pano: { pos: [1.5, 1.6, -1.5], tgt: [PX - 0.02, PY, PZ] },
  sayac: { pos: [0.3, 1.8, -1.6], tgt: [0.1, 1.6, PZ] },
  mutfak: { pos: [-2.0, 2.3, 1.0], tgt: [-2.5, 0.9, -2.5] },
  banyo: { pos: [-1.0, 2.5, 3.4], tgt: [-3.0, 1.0, 1.2] },
  toprak: { pos: [2.6, 1.0, -6.0], tgt: [PX - 0.2, -0.3, -3.9] },
  direk: { pos: [3.5, 3.6, -7.2], tgt: [0, 3.0, -4.0] },
  ust: { pos: [0.01, 12.5, 0.01], tgt: [0, 0, 0] },
};
let tween = null;
function goTo(name, fast = false) {
  const v = VIEWS[name]; if (!v) return;
  tween = { pos: new THREE.Vector3(...v.pos), tgt: new THREE.Vector3(...v.tgt) };
  if (fast) { camera.position.copy(tween.pos); controls.target.copy(tween.tgt); tween = null; }
}
controls.addEventListener('start', () => { tween = null; });

const STEPS = [
  { t: 'Şebeke', view: 'direk', hi: ['service'], key: 'service' },
  { t: 'Sayaç', view: 'sayac', hi: ['meter'], key: 'meter' },
  { t: 'Ana şalter', view: 'pano', hi: ['main'], key: 'main', door: true },
  { t: 'KAR', view: 'pano', hi: ['kar'], key: 'kar', door: true },
  { t: 'Sigortalar', view: 'pano', hi: ['mcb'], key: 'mcb', door: true },
  { t: 'Kablolar', view: 'genel', hi: ['cables'], key: 'cables' },
  { t: 'Priz ve ışık', view: 'mutfak', hi: ['outlets'], key: 'outlets' },
  { t: 'Topraklama', view: 'toprak', hi: ['earth'], key: 'earth' },
];
let stepIdx = -1; const hiBoxes = [];
function clearHi() { hiBoxes.forEach((b) => scene.remove(b)); hiBoxes.length = 0; }
function setStep(i) {
  i = (i + STEPS.length) % STEPS.length; stepIdx = i; clearHi();
  const s = STEPS[i];
  s.hi.forEach((name) => {
    const gs = name === 'cables' ? CIRCUITS.map((c) => cg[c.id].group) : name === 'outlets' ? CIRCUITS.map((c) => cg[c.id].outlets) : [parts[name]];
    gs.forEach((g) => { const h = new THREE.Box3Helper(new THREE.Box3().setFromObject(g), new THREE.Color(0xe8c547)); scene.add(h); hiBoxes.push(h); });
  });
  goTo(s.view); if (s.door) doorTarget = 120; else if (!s.door && s.view !== 'pano') doorTarget = doorTarget;
  showCard(s.key); renderStepBar();
}
function renderStepBar() {
  const s = STEPS[stepIdx];
  $('stepbar').innerHTML = `<button type="button" id="sp" aria-label="Önceki adım">‹</button><span>${stepIdx >= 0 ? `${stepIdx + 1}/${STEPS.length} · ${s.t}` : 'Adım adım gezin'}</span><button type="button" id="sn" aria-label="Sonraki adım">›</button>`;
  $('sp').onclick = () => setStep(stepIdx < 0 ? STEPS.length - 1 : stepIdx - 1);
  $('sn').onclick = () => setStep(stepIdx + 1);
}

/* ================================================================== */
/* Dock: görünüm düğmeleri                                            */
/* ================================================================== */
const dock = $('dock');
function dbtn(text, fn) { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = () => fn(b); dock.appendChild(b); return b; }
dbtn('Genel', () => { clearHi(); hideCard(); stepIdx = -1; renderStepBar(); goTo('genel'); });
dbtn('Pano', () => { doorTarget = 120; goTo('pano'); });
dbtn('Mutfak', () => goTo('mutfak')); dbtn('Banyo', () => goTo('banyo')); dbtn('Topraklama', () => goTo('toprak')); dbtn('Plan', () => goTo('ust'));
dbtn('Duvar saydam', (b) => { setWalls(!wallsGhost); b.classList.toggle('on', wallsGhost); });
dbtn('Etiket', (b) => { labelsOn = !labelsOn; b.classList.toggle('on', labelsOn); labelBox.style.display = labelsOn ? '' : 'none'; }).classList.add('on');
dbtn('Hesap', (b) => { const c = $('calc'); c.classList.toggle('hide'); b.classList.toggle('on', !c.classList.contains('hide')); });
dbtn('Dön', (b) => { controls.autoRotate = !controls.autoRotate; controls.autoRotateSpeed = 0.7; b.classList.toggle('on', controls.autoRotate); });
dbtn('Görüntü', () => { renderer.render(scene, camera); const a = document.createElement('a'); a.download = 'elektrik-tesisati-101.png'; a.href = canvas.toDataURL('image/png'); a.click(); });

/* ================================================================== */
/* Hesap kartı                                                        */
/* ================================================================== */
const calcBody = $('calcbody');
const cur = () => CIRCUITS.find((c) => c.id === G.sel);
function row(labelHtml, control) { const d = document.createElement('div'); d.className = 'row'; d.innerHTML = `<label>${labelHtml}</label>`; d.appendChild(control); calcBody.appendChild(d); return d; }
function addSelect(label, options, value, onChange) {
  const s = document.createElement('select'); s.innerHTML = options.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); s.value = value; s.onchange = () => onChange(s.value);
  row(`<span>${label}</span>`, s); return s;
}
function addRange(label, min, max, step, value, unit, onChange) {
  const r = document.createElement('input'); r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = value;
  const d = row(`<span>${label}</span><b>${fmt(value, 0)} ${unit}</b>`, r); const b = d.querySelector('b');
  r.oninput = () => { b.textContent = `${fmt(r.value, 0)} ${unit}`; onChange(+r.value); };
  r.sync = (v) => { r.value = v; b.textContent = `${fmt(v, 0)} ${unit}`; }; return r;
}
const sCirc = addSelect('Devre', CIRCUITS.map((c) => [c.id, `${c.tag} · ${c.name}`]), G.sel, (v) => { G.sel = v; syncInputs(); update(); });
const rP = addRange('Yük gücü', 100, 4600, 50, cur().P, 'W', (v) => { cur().P = v; update(); });
const rL = addRange('Kablo uzunluğu', 2, 60, 1, cur().L, 'm', (v) => { cur().L = v; update(); });
const sS = addSelect('Kablo kesiti', [1.5, 2.5, 4, 6, 10].map((v) => [v, v + ' mm²']), cur().S, (v) => { cur().S = +v; update(); });
const sCurve = addSelect('MCB eğrisi', ['B', 'C', 'D'].map((v) => [v, v]), cur().curve, (v) => { cur().curve = v; update(); });
const sIn = addSelect('MCB anma akımı', [6, 10, 13, 16, 20, 25, 32].map((v) => [v, v + ' A']), cur().In, (v) => { cur().In = +v; update(); });
const sGrp = addSelect('Aynı boruda devre', [1, 2, 3, 4].map((v) => [v, String(v)]), cur().grp, (v) => { cur().grp = +v; update(); });
addSelect('Ortam sıcaklığı', Object.keys(K_TEMP).map((v) => [v, v + ' °C']), G.temp, (v) => { G.temp = +v; update(); });
addSelect('Ana şalter', [25, 32, 40, 50].map((v) => [v, v + ' A']), G.main, (v) => { G.main = +v; update(); });
addSelect('KAR anma akımı', [25, 40, 63].map((v) => [v, v + ' A']), G.kar, (v) => { G.kar = +v; update(); });
addRange('Topraklama direnci Ra', 1, 300, 1, G.Ra, 'Ω', (v) => { G.Ra = v; update(); });
function syncInputs() { const c = cur(); rP.sync(c.P); rL.sync(c.L); sS.value = String(c.S); sCurve.value = c.curve; sIn.value = String(c.In); sGrp.value = String(c.grp); sCirc.value = G.sel; }
function selectCircuit(id, openCalc = true) {
  G.sel = id; syncInputs(); update();
  if (openCalc) { $('calc').classList.remove('hide'); dock.querySelectorAll('button').forEach((b) => { if (b.textContent === 'Hesap') b.classList.add('on'); }); }
}

const dot = (ok) => `<span class="pill" style="background:var(--${ok ? 'ok' : 'bad'})"></span>`;
const verdict = (ok, yes = 'UYGUN', no = 'UYGUN DEĞİL') => `<span class="${ok ? 'ok' : 'bad'}">${ok ? yes : no}</span>`;
function update() {
  applyState();
  const c = cur(), r = calc(c);
  $('out').innerHTML = `
    <tr><td>Yük akımı Ib</td><td>${fmt(r.Ib)} A</td></tr>
    <tr><td>Koruma In (${c.curve})</td><td>${c.In} A</td></tr>
    <tr><td>Düzeltilmiş Iz</td><td>${fmt(r.Iz)} A</td></tr>
    <tr><td>${dot(r.ok.load)}Ib ≤ In ≤ Iz</td><td>${verdict(r.ok.load)}</td></tr>
    <tr><td>${dot(r.ok.drop)}Gerilim düşümü (sınır %${c.lim})</td><td>%${fmt(r.dUp)}</td></tr>
    <tr><td>${dot(r.ok.trip)}Ik ${fmt(r.Ik, 0)} A ≥ Ia ${fmt(r.Ia, 0)} A</td><td>${verdict(r.ok.trip)}</td></tr>`;
  const Ibt = CIRCUITS.reduce((s, x) => s + x.P / (U0 * x.cos), 0) * KD;
  const okRa = G.Ra * 0.03 <= 50;
  $('facts').innerHTML = `
    <tr><td>${dot(Ibt <= G.main)}Eş zamanlı akım ${fmt(Ibt)} A / ana şalter ${G.main} A</td><td>${verdict(Ibt <= G.main)}</td></tr>
    <tr><td>${dot(G.kar >= G.main)}KAR ≥ ana şalter</td><td>${verdict(G.kar >= G.main)}</td></tr>
    <tr><td>${dot(okRa)}Ra × 0,03 A = ${fmt(G.Ra * 0.03, 1)} V (≤ 50 V)</td><td>${verdict(okRa)}</td></tr>`;
  $('calctitle').textContent = `${c.tag} · ${c.name}`;
}

/* ================================================================== */
/* Doğrudan etkileşim: ışın, tıklama, ipucu                           */
/* ================================================================== */
const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
const tip = $('tip');
function pick(ev) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(pickables, false);
  for (const h of hits) {
    const d = h.object.userData;
    if (d.type) return d;
    if (d.circuit) return { type: 'circuit', id: d.circuit };
  }
  return null;
}
const HOVER_TEXT = {
  door: () => (doorTarget > 10 ? 'Pano kapağı: kapatmak için tıklayın' : 'Pano kapağı: açmak için tıklayın'),
  main: () => (S.mainOn ? 'Ana şalter: kapatmak için tıklayın' : 'Ana şalter: açmak için tıklayın'),
  'kar-test': () => 'KAR TEST düğmesi: tıklayıp rölenin atmasını izleyin',
  'kar-reset': () => (S.karOn ? 'KAR kolu (açık)' : 'KAR kolu: sıfırlamak için tıklayın'),
  mcb: (d) => `${CIRCUITS[d.i].tag} sigortası: ${S.mcbOn[d.i] ? 'kapatmak' : 'açmak'} için tıklayın`,
  circuit: (d) => { const c = CIRCUITS.find((x) => x.id === d.id); return `${c.tag} · ${c.name}: hesabı göstermek için tıklayın`; },
  part: (d) => `${INFO[d.key].t}: bilgi için tıklayın`,
};
let downXY = null;
canvas.addEventListener('pointerdown', (e) => { downXY = [e.clientX, e.clientY]; });
canvas.addEventListener('pointermove', (e) => {
  if (e.buttons) { tip.classList.remove('show'); return; }
  const d = pick(e);
  canvas.style.cursor = d ? 'pointer' : 'grab';
  if (d && HOVER_TEXT[d.type]) { tip.textContent = HOVER_TEXT[d.type](d); tip.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 16}px)`; tip.classList.add('show'); } else tip.classList.remove('show');
});
canvas.addEventListener('pointerleave', () => tip.classList.remove('show'));
canvas.addEventListener('click', (e) => {
  if (downXY && Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) > 5) return;
  const d = pick(e); if (!d) return;
  switch (d.type) {
    case 'door': doorTarget = doorTarget > 10 ? 0 : 120; break;
    case 'main':
      S.mainOn = !S.mainOn; showCard('main');
      toast(S.mainOn ? 'Ana şalter açıldı: daire enerjilendi.' : 'Ana şalter kapatıldı: bütün daire enerjisiz.', !S.mainOn); update(); break;
    case 'kar-test':
      if (S.karOn) { S.karOn = false; toast('KAR test düğmesine basıldı: röle attı, daire enerjisiz. Kola tıklayarak sıfırlayın.', true); } else toast('KAR zaten atmış durumda.', true);
      showCard('kar'); update(); break;
    case 'kar-reset':
      if (!S.karOn) { S.karOn = true; toast('KAR sıfırlandı.'); } showCard('kar'); update(); break;
    case 'mcb': {
      const i = d.i; S.tripped[i] = false; S.mcbOn[i] = !S.mcbOn[i];
      toast(`${CIRCUITS[i].tag} sigortası ${S.mcbOn[i] ? 'açıldı' : 'kapatıldı'}${S.mcbOn[i] ? '' : ': ' + CIRCUITS[i].name.toLowerCase() + ' enerjisiz'}.`, !S.mcbOn[i]);
      selectCircuit(CIRCUITS[i].id, false); showCard('mcb'); break;
    }
    case 'circuit': selectCircuit(d.id); showCard(d.id === 'c1' ? 'outlets' : 'cables'); break;
    case 'part': showCard(d.key); break;
    default: break;
  }
});

/* ================================================================== */
/* Döngü                                                              */
/* ================================================================== */
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const tmp = new THREE.Vector3();
function frame() {
  requestAnimationFrame(frame);
  if (tween) {
    camera.position.lerp(tween.pos, 0.07); controls.target.lerp(tween.tgt, 0.07);
    if (camera.position.distanceTo(tween.pos) < 0.02 && controls.target.distanceTo(tween.tgt) < 0.02) tween = null;
  }
  doorCur += (doorTarget - doorCur) * 0.12;
  doorPivot.rotation.y = -THREE.MathUtils.degToRad(doorCur);
  controls.update();
  renderer.render(scene, camera);
  if (labelsOn) {
    const w = innerWidth, h = innerHeight;
    labels.forEach((l) => {
      tmp.copy(l.p).project(camera);
      const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05 && camera.position.distanceTo(l.p) < (l.cls === 'room' ? 40 : 11);
      l.el.style.display = vis ? '' : 'none';
      if (vis) l.el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%,-120%)`;
    });
  }
  placeCard();
}

setWalls(false);
syncInputs(); update(); renderStepBar();
goTo('genel', true);
$('load').remove();
$('calc').classList.add('hide'); dock.querySelectorAll('button').forEach((b) => { if (b.textContent === 'Hesap') b.classList.remove('on'); });
setTimeout(() => toast('Modele tıklayın: pano kapağı, ana şalter, KAR TEST ve sigortalar çalışır.'), 800);
frame();
window.__t101 = { goTo, setStep, S, VIEWS, setDoor: (d) => { doorTarget = d; } };
