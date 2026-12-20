import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

function rnd(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
/** Parlaklıktan normal haritası (Sobel): yüzeye mikro kabartı ve ışık tepkisi verir. */
function normalFrom(cv, strength, rx, ry) {
  const s = cv.width;
  const src = cv.getContext('2d').getImageData(0, 0, s, s).data;
  const out = document.createElement('canvas');
  out.width = out.height = s;
  const g = out.getContext('2d');
  const img = g.createImageData(s, s);
  const h = (x, y) => { const i = (((y + s) % s) * s + ((x + s) % s)) * 4; return (src[i] + src[i + 1] + src[i + 2]) / 765; };
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const dx = (h(x + 1, y) - h(x - 1, y)) * strength, dy = (h(x, y + 1) - h(x, y - 1)) * strength;
      const l = Math.hypot(dx, dy, 1), i = (y * s + x) * 4;
      img.data[i] = (-dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const n = new CanvasTexture(out);
  n.wrapS = n.wrapT = RepeatWrapping; n.anisotropy = 8; n.repeat.set(rx, ry);
  return n;
}
/** Malzeme için hazır PBR özellikleri (renk + normal + pürüzlülük). */
export const pbr = (t, o = {}) => ({ map: t, normalMap: t.userData.normal, normalScale: [o.n ?? 1, o.n ?? 1], roughness: o.r ?? 0.9, metalness: o.m ?? 0 });

function make(size, seed, draw, rx = 1, ry = 1, nStrength = 2.2) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  draw(cv.getContext('2d'), size, rnd(seed));
  const t = new CanvasTexture(cv);
  t.userData.normal = normalFrom(cv, nStrength, rx, ry);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  t.repeat.set(rx, ry);
  return t;
}
const speckle = (g, n, s, r, cols, max = 3) => {
  for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; const z = 1 + r() * max; g.fillRect(r() * s, r() * s, z, z); }
};
const grid = (g, s, n, col, w = 3) => { g.fillStyle = col; for (let i = 0; i <= n; i++) { g.fillRect((i * s) / n - 1, 0, w, s); g.fillRect(0, (i * s) / n - 1, s, w); } };

export const TEX = {
  grass: (rx = 16, ry = 16) => make(512, 3, (g, s, r) => { g.fillStyle = '#35603a'; g.fillRect(0, 0, s, s); speckle(g, 9000, s, r, ['#2c5232', '#41723f', '#4a7d45', '#27492d']); }, rx, ry),
  soil: (rx = 6, ry = 1) => make(512, 5, (g, s, r) => { g.fillStyle = '#4a3a2c'; g.fillRect(0, 0, s, s); speckle(g, 7000, s, r, ['#3b2e22', '#5a4636', '#654f3d', '#33281e'], 4); }, rx, ry),
  plaster: (rx = 1, ry = 1) => make(512, 11, (g, s, r) => { g.fillStyle = '#e7e2d6'; g.fillRect(0, 0, s, s); speckle(g, 6000, s, r, ['#ddd8cc', '#efebe0', '#d6d1c4'], 2); }, rx, ry),
  facade: (rx = 1, ry = 1) => make(512, 31, (g, s, r) => { g.fillStyle = '#cfc6b4'; g.fillRect(0, 0, s, s); speckle(g, 9000, s, r, ['#c2b9a6', '#d9d0be', '#b9b09c'], 2); }, rx, ry),
  wood: (rx = 2, ry = 2) => make(512, 13, (g, s, r) => {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const b = 150 + Math.floor(r() * 30);
      g.fillStyle = `rgb(${b + 40},${b},${b - 55})`; g.fillRect(0, (i * s) / n, s, s / n);
      for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(80,45,20,${0.05 + r() * 0.1})`; g.fillRect(r() * s, (i * s) / n + r() * (s / n), 20 + r() * 80, 1); }
      g.fillStyle = 'rgba(40,22,10,.55)'; g.fillRect(0, (i * s) / n, s, 2); g.fillRect(r() * s, (i * s) / n, 2, s / n);
    }
  }, rx, ry),
  tile: (rx = 2, ry = 2) => make(512, 17, (g, s) => { g.fillStyle = '#c9d8dc'; g.fillRect(0, 0, s, s); grid(g, s, 4, '#9fb0b4'); }, rx, ry),
  kitchen: (rx = 2, ry = 2) => make(512, 19, (g, s, r) => { g.fillStyle = '#d8d2c2'; g.fillRect(0, 0, s, s); speckle(g, 1500, s, r, ['#cfc9b8', '#e2dccc'], 2); grid(g, s, 4, '#a9a28f'); }, rx, ry),
  concrete: (rx = 4, ry = 4) => make(512, 23, (g, s, r) => { g.fillStyle = '#aaaca8'; g.fillRect(0, 0, s, s); speckle(g, 8000, s, r, ['#9a9c98', '#b8bab5', '#8f918d'], 3); }, rx, ry),
  asphalt: (rx = 6, ry = 1) => make(512, 41, (g, s, r) => { g.fillStyle = '#3b3e41'; g.fillRect(0, 0, s, s); speckle(g, 9000, s, r, ['#2f3235', '#4a4d50', '#55585b'], 2); }, rx, ry),
  bark: () => make(256, 29, (g, s, r) => { g.fillStyle = '#5a4630'; g.fillRect(0, 0, s, s); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(30,20,10,${0.2 + r() * 0.3})`; g.fillRect(r() * s, 0, 2 + r() * 3, s); } }, 1, 2),
  earthStripe: () => {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8;
    const g = cv.getContext('2d'); g.fillStyle = '#f2c230'; g.fillRect(0, 0, 32, 8); g.fillStyle = '#2f9e44'; g.fillRect(32, 0, 32, 8);
    const t = new CanvasTexture(cv); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.repeat.set(90, 1); return t;
  },
};
