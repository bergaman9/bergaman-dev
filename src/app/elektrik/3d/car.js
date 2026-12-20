'use client';
import { useMemo } from 'react';
import { BufferGeometry, BufferAttribute, LatheGeometry, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gBox, gCyl, gTris, merge } from './geo';
import { Box, Tag } from './parts';

const CAR_COL = ['#e8e8e6', '#8f959c', '#23262b', '#8e1a20', '#27456f', '#c9c3b4', '#4a5a48'];
/**
 * Araç ölçüleri (m, +x ileri): L boy, W en, hood kaput, belt cam altı, trunk bagaj, roof tavan,
 * ws ön cam tabanı, rf/rr tavan başı-sonu, rg arka cam tabanı, b orta direkler.
 */
const TYPES = {
  sedan: { L: 4.55, W: 1.8, hood: 0.86, belt: 0.95, trunk: 0.99, roof: 1.45, ws: 1.05, rf: 0.3, rr: -0.95, rg: -1.6, b: [-0.3] },
  hatch: { L: 4.05, W: 1.76, hood: 0.86, belt: 0.96, trunk: 1.0, roof: 1.47, ws: 1.0, rf: 0.3, rr: -1.45, rg: -1.9, b: [-0.35] },
  suv: { L: 4.55, W: 1.86, hood: 1.02, belt: 1.1, trunk: 1.12, roof: 1.7, ws: 1.05, rf: 0.35, rr: -1.75, rg: -2.12, b: [-0.35, -1.3] },
  coupe: { L: 4.4, W: 1.78, hood: 0.78, belt: 0.88, trunk: 0.94, roof: 1.32, ws: 0.95, rf: 0.1, rr: -0.7, rg: -1.7, b: [-0.75] },
  van: { L: 4.9, W: 1.9, hood: 1.05, belt: 1.12, trunk: 1.14, roof: 1.95, ws: 1.55, rf: 0.85, rr: -2.2, rg: -2.38, b: [0.1, -1.1] },
};
const R = 0.33, ARCH = 0.4;
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

/** Halka dizisinden yüzey: normaller bütün ızgarada hesaplanır, sonra yüzler malzemeye göre ayrılır. */
function loft(rings, pick, capped) {
  const n = rings[0].length, idx = { body: [], glass: [] };
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j, b = a + 1, c = a + n, d = c + 1;
      idx[pick(i, j)].push(a, c, b, b, c, d);
    }
  }
  const all = new BufferGeometry();
  all.setAttribute('position', new BufferAttribute(new Float32Array(rings.flat(2)), 3));
  all.setIndex([...idx.body, ...idx.glass]);
  all.computeVertexNormals();
  const part = (ix) => {
    const g = new BufferGeometry();
    g.setAttribute('position', all.attributes.position); g.setAttribute('normal', all.attributes.normal); g.setIndex(ix);
    return g.toNonIndexed();
  };
  const out = { body: part(idx.body), glass: part(idx.glass) };
  if (capped) {
    const tri = [];
    [[rings[0], false], [rings[rings.length - 1], true]].forEach(([r, front]) => {
      const c = [r[0][0], 0.52, 0];
      for (let j = 0; j < n; j++) { const p = r[j], q = r[(j + 1) % n]; tri.push(...c, ...(front ? q : p), ...(front ? p : q)); }
    });
    out.body = merge([out.body, gTris(tri)]);
  }
  return out;
}

function build(type) {
  const t = TYPES[type] ?? TYPES.sedan, H = t.L / 2, hw = t.W / 2;
  const xf = H - 0.86, xr = -H + 0.84;
  const beltAt = (x) => {
    if (x > t.ws) return mix(t.belt, t.hood - 0.13, Math.pow((x - t.ws) / (H - t.ws), 1.25));
    if (x < t.rg) return t.trunk - 0.04 * Math.min(1, (t.rg - x) / 0.5);
    return mix(t.trunk, t.belt, smooth((x - t.rg) / (t.ws - t.rg)));
  };
  const halfW = (x) => hw * (1 - 0.15 * Math.pow(Math.abs(x) / H, 5));
  const arch = (x) => {
    for (const w of [xf, xr]) { const d = Math.abs(x - w); if (d < ARCH) return R + Math.sqrt(ARCH * ARCH - d * d); }
    return 0;
  };
  // gövde istasyonları: uçlarda ve çamurluklarda sık
  const xs = new Set();
  const add = (v) => xs.add(+v.toFixed(4));
  for (let i = 0; i <= 44; i++) add(-H + (t.L * i) / 44);
  [0.01, 0.03, 0.06, 0.1, 0.15, 0.2].forEach((d) => { add(H - d); add(-H + d); });
  [xf, xr].forEach((w) => { for (let i = 0; i <= 24; i++) add(w - ARCH * Math.cos((Math.PI * i) / 24)); });
  const st = [...xs].sort((a, b) => a - b);
  const ring = (x) => {
    const top = beltAt(x), w = halfW(x), end = Math.min(1, (H - Math.abs(x)) / 0.2);
    const k = 0.84 + 0.16 * Math.sqrt(Math.max(0, 1 - (1 - end) * (1 - end)));
    const sill = 0.21, y0 = Math.max(sill, arch(x)), ys = top - 0.08, half = [];
    for (let j = 0; j <= 8; j++) {
      const y = mix(Math.min(y0, ys - 0.01), ys, j / 8), v = (y - sill) / (ys - sill);
      const crease = 0.012 * Math.exp(-Math.pow((v - 0.78) / 0.07, 2));
      half.push([y, w * (0.93 + 0.07 * Math.sin((Math.min(1, v * 1.5) * Math.PI) / 2) - (0.035 * Math.max(0, v - 0.7)) / 0.3) + crease]);
    }
    const wz = half[8][1];
    [[0.35, 0.02], [0.7, 0.055], [0.92, 0.12]].forEach(([a, dz]) => half.push([ys + 0.08 * a, wz - dz]));
    [0.72, 0.4].forEach((f) => half.push([top + 0.025 * (1 - f * f), wz * f]));
    const full = [...half, [top + 0.025, 0], ...half.slice().reverse().map(([y, z]) => [y, -z])];
    return full.map(([y, z]) => [x, 0.52 + (y - 0.52) * k, z * k]);
  };
  const lower = loft(st.map(ring), () => 'body', true);

  // kabin: cam ve direkler
  const gx = new Set([t.rg, t.rr, t.rf, t.ws]);
  for (let i = 1; i < 8; i++) { gx.add(mix(t.rf, t.ws, i / 8)); gx.add(mix(t.rg, t.rr, i / 8)); }
  for (let i = 1; i < 10; i++) gx.add(mix(t.rr, t.rf, i / 10));
  t.b.forEach((b) => { gx.add(b - 0.045); gx.add(b + 0.045); });
  const gs = [...gx].sort((a, b) => a - b);
  const mid = (t.rf + t.rr) / 2, half = (t.rf - t.rr) / 2 + 0.6;
  const gring = (x) => {
    const b = beltAt(x) - 0.01;
    const a = x > t.rf ? 1 - Math.pow((x - t.rf) / (t.ws - t.rf), 1.45) : x < t.rr ? 1 - Math.pow((t.rr - x) / (t.rr - t.rg), 1.6) : 1;
    const crown = 0.03 * (1 - Math.pow((x - mid) / half, 2));
    const y1 = b + (t.roof - 0.02 - b + crown) * Math.max(0, a), h = y1 - b;
    const wb = halfW(x) * 0.93, wt = halfW(x) * 0.72, z = (y) => mix(wb, wt, (y - b) / (t.roof - b));
    const side = [0, 0.1, 0.5, 0.86, 0.95].map((v) => [b + h * v, z(b + h * v)]);
    const zt = z(y1);
    side.push([y1 - h * 0.012, zt * 0.93], [y1, zt * 0.8], [y1 + h * 0.01, zt * 0.45]);
    return [...side, [y1 + h * 0.015, 0], ...side.slice().reverse().map(([y, zz]) => [y, -zz])].map(([y, zz]) => [x, y, zz]);
  };
  const m = 8;
  const cab = loft(gs.map(gring), (i, j) => {
    const x = (gs[i] + gs[i + 1]) / 2, q = j < m ? j : 2 * m - 1 - j, front = x > t.rf, rear = x < t.rr;
    if (q === 1 || q === 2) {
      const pillar = t.b.some((b) => Math.abs(x - b) < 0.045) || (front && t.ws - x < 0.12) || (rear && x - t.rg < (t.rr - t.rg) * 0.6);
      return pillar ? 'body' : 'glass';
    }
    return q >= 5 && (front || rear) ? 'glass' : 'body';
  }, false);

  const fw = halfW(H - 0.1);
  const bar = (s, p, r = 0.03) => { const g = new RoundedBoxGeometry(...s, 3, r); g.translate(...p); return g; };
  // gövde altı, tampon altı, ızgara, marşpiyel
  const dark = [
    gBox([t.L - 0.5, 0.36, t.W - 0.66], [0, 0.42, 0]),
    bar([0.16, 0.14, fw * 1.5], [H - 0.06, 0.3, 0], 0.05), bar([0.1, 0.13, fw * 1.05], [H - 0.035, t.hood - 0.3, 0], 0.03), bar([0.16, 0.16, fw * 1.5], [-H + 0.06, 0.31, 0], 0.05),
    ...[-1, 1].map((k) => bar([xf - xr - ARCH * 2 - 0.02, 0.09, 0.06], [(xf + xr) / 2, 0.225, k * hw * 0.93], 0.03)),
  ];
  // kapı derzleri
  const seams = [t.ws - 0.12, t.b[0]];
  if (type !== 'coupe') seams.push(Math.max(xr + ARCH + 0.03, t.b[0] - 0.85));
  seams.forEach((x) => {
    const r = ring(x), p = [], o = 0.003, d = 0.005;
    for (let j = 1; j < 9; j++) {
      [1, -1].forEach((k) => {
        const a = r[j], b = r[j + 1];
        const q = [[x - d, a[1], k * (a[2] + o)], [x + d, a[1], k * (a[2] + o)], [x + d, b[1], k * (b[2] + o)], [x - d, b[1], k * (b[2] + o)]];
        (k > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).forEach((i) => p.push(...q[i]));
      });
    }
    dark.push(gTris(p));
  });
  const chrome = [bar([0.02, 0.02, fw * 0.98], [H + 0.018, t.hood - 0.235, 0], 0.008)];
  seams.slice(1).forEach((x) => [-1, 1].forEach((k) => chrome.push(bar([0.17, 0.025, 0.03], [x + 0.17, beltAt(x) - 0.16, k * halfW(x) * 0.985], 0.01))));
  const paint = [lower.body, cab.body];
  const head = [], tail = [];
  [-1, 1].forEach((k) => {
    paint.push(bar([0.12, 0.13, 0.2], [t.ws - 0.32, t.belt + 0.07, k * (hw * 0.93 + 0.1)], 0.045));
    head.push(bar([0.26, 0.12, 0.36], [H - 0.135, t.hood - 0.25, k * fw * 0.74], 0.045));
    tail.push(bar([0.14, 0.15, 0.36], [-H + 0.075, t.trunk - 0.26, k * fw * 0.74], 0.04));
  });
  const plate = [gBox([0.015, 0.11, 0.5], [H + 0.025, 0.42, 0]), gBox([0.015, 0.11, 0.5], [-H - 0.006, 0.56, 0])];
  // lastik (yuvarlak omuzlu) ve beş kollu jant
  const lathe = (pts) => new LatheGeometry(pts.map((p) => new Vector2(...p)), 36);
  const tyre = lathe([[0.2, -0.1], [0.3, -0.105], [0.325, -0.085], [R, -0.05], [R, 0.05], [0.325, 0.085], [0.3, 0.105], [0.2, 0.1]]);
  const rim = lathe([[0.19, 0.07], [0.215, 0.105], [0.225, 0.1], [0.2, 0.04]]);
  const tyres = [], rims = [];
  [xf, xr].forEach((x) => [-1, 1].forEach((k) => {
    const put = (g) => { const c = g.clone(); c.rotateX((k * Math.PI) / 2); c.translate(x, R, k * (hw - 0.13)); return c; };
    tyres.push(put(tyre), put(gCyl(0.2, 0.2, 0.12, [0, -0.02, 0], [0, 0, 0], 28)));
    rims.push(put(rim), put(gCyl(0.045, 0.055, 0.05, [0, 0.075, 0])));
    for (let i = 0; i < 5; i++) rims.push(put(gBox([0.17, 0.03, 0.05], [0.12, 0.072, 0]).rotateY((i * Math.PI * 2) / 5)));
  }));
  return { t, H, paint: merge(paint), glass: cab.glass, dark: merge(dark), chrome: merge([...chrome, ...rims]), tyres: merge(tyres), head: merge(head), tail: merge(tail), plate: merge(plate) };
}
const cache = {};
const geo = (type) => (cache[type] ??= build(type));
const PLATES = ['10 BRG 154', '35 KV 400', '10 OG 634', '34 AG 230', '16 PE 050'];

export function Car({ position, rotation = 0, color = CAR_COL[0], type = 'sedan', taxi = false }) {
  const g = useMemo(() => geo(type), [type]);
  const no = PLATES[Math.abs(Math.round(position[0] * 3 + position[2])) % PLATES.length];
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={g.paint} castShadow receiveShadow><meshPhysicalMaterial color={taxi ? '#e5b51c' : color} metalness={0.35} roughness={0.38} clearcoat={1} clearcoatRoughness={0.06} /></mesh>
      <mesh geometry={g.glass} castShadow><meshPhysicalMaterial color="#0c1116" metalness={0.1} roughness={0.05} clearcoat={1} /></mesh>
      <mesh geometry={g.dark}><meshStandardMaterial color="#121417" roughness={0.75} /></mesh>
      <mesh geometry={g.chrome}><meshStandardMaterial color="#bfc4ca" metalness={0.85} roughness={0.28} /></mesh>
      <mesh geometry={g.tyres} castShadow><meshStandardMaterial color="#17181a" roughness={0.92} /></mesh>
      <mesh geometry={g.head}><meshPhysicalMaterial color="#dfe6ea" roughness={0.06} metalness={0.5} clearcoat={1} emissive="#ffffff" emissiveIntensity={0.12} /></mesh>
      <mesh geometry={g.tail}><meshPhysicalMaterial color="#7d0f12" roughness={0.12} clearcoat={1} emissive="#ff1c1c" emissiveIntensity={0.12} /></mesh>
      <mesh geometry={g.plate}><meshStandardMaterial color="#f4f4f0" roughness={0.5} /></mesh>
      <group position={[g.H + 0.035, 0.42, 0]} rotation={[0, Math.PI / 2, 0]}><Tag position={[0, 0, 0]} size={0.06}>{no}</Tag></group>
      <group position={[-g.H - 0.016, 0.56, 0]} rotation={[0, -Math.PI / 2, 0]}><Tag position={[0, 0, 0]} size={0.06}>{no}</Tag></group>
      {taxi && <Box size={[0.16, 0.12, 0.42]} position={[-0.2, g.t.roof + 0.08, 0]} color="#fff8d8" mat={{ emissive: '#ffe58a', emissiveIntensity: 0.6 }} shadow={false} />}
    </group>
  );
}
export const carColor = (i) => CAR_COL[i % CAR_COL.length];
export const carType = (i) => ['sedan', 'hatch', 'suv', 'coupe', 'van', 'sedan', 'hatch'][i % 7];
