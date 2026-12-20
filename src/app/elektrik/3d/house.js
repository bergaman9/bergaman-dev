'use client';
import { useMemo } from 'react';
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three';
import { gBox, gCyl, gTris, merge, rng } from './geo';
import { TEX, pbr } from './textures';

/** Kırma çatı: saçaklı, mahyalı; kiremit dokusu eğim boyunca akar. */
function hipRoof(w, d, y, rise, over = 0.55) {
  const X = w / 2 + over, Z = d / 2 + over, long = w >= d, e = Math.abs(X - Z);
  const r1 = long ? [-e, y + rise, 0] : [0, y + rise, -e], r2 = long ? [e, y + rise, 0] : [0, y + rise, e];
  const a = [-X, y, Z], b = [X, y, Z], c = [X, y, -Z], f = [-X, y, -Z], pos = [], uv = [];
  const face = (pts, along) => {
    const base = pts[0];
    for (let i = 1; i < pts.length - 1; i++) {
      [pts[0], pts[i], pts[i + 1]].forEach((p) => {
        const run = along === 'x' ? p[2] - base[2] : p[0] - base[0];
        pos.push(...p); uv.push((along === 'x' ? p[0] : p[2]) / 2, Math.hypot(run, p[1] - base[1]) / 2);
      });
    }
  };
  if (long) { face([a, b, r2, r1], 'x'); face([c, f, r1, r2], 'x'); face([b, c, r2], 'z'); face([f, a, r1], 'z'); }
  else { face([a, b, r2], 'x'); face([c, f, r1], 'x'); face([b, c, r1, r2], 'z'); face([f, a, r2, r1], 'z'); }
  const ridge = (p, q) => new TubeGeometry(new CatmullRomCurve3([new Vector3(...p), new Vector3(...q)]), 1, 0.07, 8, false);
  const caps = [ridge(a, long ? r1 : r2), ridge(b, r2), ridge(c, long ? r2 : r1), ridge(f, r1)];
  if (e > 0.01) caps.push(ridge(r1, r2));
  return { tiles: gTris(pos, uv), caps };
}

function build(w, h, d, floors, seed) {
  const r = rng(seed), fh = h / floors;
  const P = { wall: [], trim: [], frame: [], glass: [], shutter: [], metal: [], dark: [], door: [], conc: [], solar: [] };
  const box = (k, s, p, rot) => P[k].push(gBox(s, p, rot));
  // cephe yerel koordinatı: u yatay, y yükseklik, o dışa çıkıntı
  const sides = { f: [0, 1, d / 2], b: [0, -1, d / 2], r: [1, 0, w / 2], l: [-1, 0, w / 2] };
  const on = (side, k, [su, sy, so], [u, y, o]) => {
    const [nx, nz, half] = sides[side];
    if (nz) box(k, [su, sy, so], [u * nz, y, (half + o) * nz]);
    else box(k, [so, sy, su], [(half + o) * nx, y, -u * nx]);
  };
  box('wall', [w, h, d], [0, h / 2, 0]);
  box('conc', [w + 0.1, 0.45, d + 0.1], [0, 0.225, 0]);
  for (let f = 1; f < floors; f++) box('trim', [w + 0.08, 0.16, d + 0.08], [0, f * fh, 0]);
  box('trim', [w + 0.2, 0.14, d + 0.2], [0, h - 0.07, 0]);
  box('trim', [w + 1.1, 0.07, d + 1.1], [0, h + 0.035, 0]);
  const win = (side, u, y, ww, hh, door = false) => {
    const t = 0.07;
    on(side, 'trim', [ww + 0.26, hh + 0.2, 0.05], [u, y, 0.025]);
    on(side, 'glass', [ww, hh, 0.02], [u, y, 0.05]);
    [-1, 1].forEach((k) => {
      on(side, 'frame', [t, hh, 0.07], [u + k * (ww / 2 - t / 2), y, 0.065]);
      on(side, 'frame', [ww, t, 0.07], [u, y + k * (hh / 2 - t / 2), 0.065]);
    });
    on(side, 'frame', [t, hh, 0.07], [u, y, 0.065]);
    on(side, 'frame', [ww + 0.04, 0.16, 0.12], [u, y + hh / 2 + 0.08, 0.06]);
    if (!door) on(side, 'trim', [ww + 0.34, 0.05, 0.2], [u, y - hh / 2 - 0.1, 0.1]);
    if (r() < 0.45) {
      const n = Math.round((hh * (0.2 + r() * 0.55)) / 0.07);
      for (let i = 0; i < n; i++) on(side, 'shutter', [ww - 0.06, 0.06, 0.03], [u, y + hh / 2 - 0.05 - i * 0.07, 0.085]);
    }
  };
  const cols = Math.max(3, Math.round(w / 2.9)), cw = w / cols, mid = Math.floor(cols / 2);
  for (let f = 0; f < floors; f++) {
    const y = f * fh + 1.6, hh = Math.min(1.35, fh - 1.3);
    for (let i = 0; i < cols; i++) {
      const u = -w / 2 + cw * (i + 0.5);
      if (f === 0 && i === mid) {
        // giriş kapısı, basamak, sundurma
        on('f', 'frame', [1.24, 2.22, 0.06], [u, 1.41, 0.03]); on('f', 'door', [1.04, 2.1, 0.07], [u, 1.35, 0.05]);
        [0.45, 1.05, 1.65].forEach((q) => on('f', 'door', [0.8, 0.46, 0.03], [u, 0.3 + q, 0.095]));
        on('f', 'metal', [0.04, 0.3, 0.06], [u + 0.44, 1.35, 0.12]);
        on('f', 'conc', [1.9, 0.3, 0.9], [u, 0.15, 0.45]); on('f', 'conc', [1.9, 0.15, 0.35], [u, 0.075, 1.07]);
        on('f', 'trim', [2.0, 0.12, 1.1], [u, 2.66, 0.55]);
      } else if (f > 0 && (i + seed) % 2 === 0) {
        // balkon: döşeme, korkuluk, kapı-pencere
        const bw = Math.min(cw - 0.3, 2.9), yb = f * fh + 0.06, n = Math.round(bw / 0.13);
        on('f', 'trim', [bw, 0.16, 1.25], [u, yb, 0.62]);
        win('f', u, f * fh + 1.25, 1.5, 2.1, true);
        on('f', 'metal', [bw, 0.05, 0.05], [u, yb + 1.05, 1.2]); on('f', 'metal', [bw, 0.03, 0.03], [u, yb + 0.18, 1.2]);
        for (let q = 0; q <= n; q++) on('f', 'metal', [0.018, 0.95, 0.018], [u - bw / 2 + 0.03 + (q * (bw - 0.06)) / n, yb + 0.56, 1.2]);
        [-1, 1].forEach((k) => {
          on('f', 'metal', [0.05, 0.05, 1.2], [u + k * (bw / 2 - 0.025), yb + 1.05, 0.6]);
          for (let q = 1; q < 9; q++) on('f', 'metal', [0.018, 0.95, 0.018], [u + k * (bw / 2 - 0.025), yb + 0.56, q * 0.135]);
        });
      } else win('f', u, y, Math.min(1.5, cw - 0.8), hh);
      if ((i + f) % 3 !== 2) win('b', u, y, 1.2, hh);
    }
    [-d / 4, d / 4].forEach((u, i) => { win('r', u, y, 1.15, hh); if (i || f) win('l', u, y, 1.15, hh); });
    // klima dış ünitesi
    if ((f + seed) % 2 === 0) {
      const yc = f * fh + 2.2;
      on('r', 'frame', [0.8, 0.56, 0.3], [0, yc, 0.22]); on('r', 'dark', [0.44, 0.44, 0.02], [-0.1, yc, 0.375]);
      [-0.3, 0.3].forEach((k) => on('r', 'metal', [0.04, 0.04, 0.4], [k, yc - 0.3, 0.2]));
    }
  }
  // yağmur inişleri ve oluklar
  [-1, 1].forEach((k) => {
    P.metal.push(gCyl(0.045, 0.045, h, [k * (w / 2 - 0.12), h / 2, d / 2 + 0.06], [0, 0, 0], 10));
    box('metal', [w + 1.2, 0.1, 0.1], [0, h + 0.05, k * (d / 2 + 0.58)]); box('metal', [0.1, 0.1, d + 1.2], [k * (w / 2 + 0.58), h + 0.05, 0]);
  });
  const rise = Math.min(w, d) * 0.27, span = Math.min(w, d) / 2 + 0.55, roof = hipRoof(w, d, h + 0.07, rise);
  // baca
  const cy = h + rise * 0.75;
  box('wall', [0.55, 1.5, 0.55], [-w * 0.12, cy + 0.4, -d * 0.14]); box('trim', [0.72, 0.1, 0.72], [-w * 0.12, cy + 1.2, -d * 0.14]);
  // güneş enerjili su ısıtıcısı: ön eğimde iki kolektör, üstünde sıcak su deposu
  if (w >= d) {
    const slope = Math.atan2(rise, span), zf = d * 0.24, yr = h + 0.07 + rise * (1 - zf / span) + 0.16, x0 = w * 0.05;
    [-0.55, 0.55].forEach((k) => {
      box('solar', [0.98, 0.05, 1.68], [x0 + k, yr + 0.03, zf], [slope, 0, 0]);
      box('metal', [1.06, 0.06, 1.76], [x0 + k, yr, zf], [slope, 0, 0]);
    });
    P.metal.push(gCyl(0.26, 0.26, 1.6, [x0, yr + 0.95 * Math.tan(slope) + 0.2, zf - 1.05], [0, 0, Math.PI / 2], 22));
  }
  // çanak anten
  const ax = w * 0.3, ay = h + rise * 0.35;
  const dish = gCyl(0.4, 0.07, 0.12, [0, 0, 0], [Math.PI / 2 - 0.5, 0, 0], 24);
  dish.translate(ax, ay + 0.95, d * 0.02);
  P.frame.push(dish); P.metal.push(gCyl(0.025, 0.025, 1, [ax, ay + 0.5, d * 0.02 - 0.06]));
  return { ...Object.fromEntries(Object.entries(P).map(([k, v]) => [k, merge(v)])), tiles: roof.tiles, caps: merge(roof.caps) };
}

const MAT = {
  trim: { color: '#efece4', roughness: 0.85 }, frame: { color: '#f4f5f5', roughness: 0.35 }, shutter: { color: '#d9d6cd', roughness: 0.6 },
  metal: { color: '#5d636a', metalness: 0.6, roughness: 0.45 }, dark: { color: '#1b1e22', roughness: 0.6 }, door: { color: '#5a3522', roughness: 0.5 },
  solar: { color: '#0c1a33', metalness: 0.5, roughness: 0.08 }, glass: { color: '#6f8797', metalness: 0.35, roughness: 0.08, envMapIntensity: 1.2 },
};
/** Mahalle binası: doğramalı pencereler, balkonlar, giriş, kiremit kırma çatı, güneş enerjisi, klima ve çanak. */
export function Block({ position, size = [7, 6, 6], floors = 2, color = '#e2d3b4', roof = '#ffffff', seed = 1, rot = 0 }) {
  const [w, h, d] = size;
  const g = useMemo(() => build(w, h, d, floors, seed), [w, h, d, floors, seed]);
  const tex = useMemo(() => ({ wall: TEX.stucco(w / 2.5, h / 2.5), roof: TEX.roof(1, 1), conc: TEX.concrete(6, 1) }), [w, h]);
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <mesh geometry={g.wall} castShadow receiveShadow><meshStandardMaterial {...pbr(tex.wall, { n: 0.8 })} color={color} /></mesh>
      <mesh geometry={g.conc} castShadow receiveShadow><meshStandardMaterial {...pbr(tex.conc)} color="#a8a39a" /></mesh>
      <mesh geometry={g.tiles} castShadow receiveShadow><meshStandardMaterial {...pbr(tex.roof, { n: 1.3 })} color={roof} /></mesh>
      <mesh geometry={g.caps} castShadow><meshStandardMaterial {...pbr(tex.roof)} color={roof} /></mesh>
      {Object.entries(MAT).map(([k, m]) => g[k].attributes.position && (
        <mesh key={k} geometry={g[k]} castShadow={k !== 'glass' && k !== 'shutter'} receiveShadow><meshStandardMaterial {...m} /></mesh>
      ))}
    </group>
  );
}
