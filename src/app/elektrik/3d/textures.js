import { CanvasTexture, RepeatWrapping, SRGBColorSpace, TextureLoader } from 'three';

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
export const pbr = (t, o = {}) => ({ map: t, normalMap: t.userData.normal, roughnessMap: t.userData.rough, normalScale: [o.n ?? 1, o.n ?? 1], roughness: t.userData.rough ? 1 : (o.r ?? 0.9), metalness: o.m ?? 0, color: t.userData.tint ?? '#ffffff' });

/** Poly Haven (CC0) fotoğraf tabanlı PBR doku seti: renk + normal + pürüzlülük. */
const loader = new TextureLoader();
function photo(name, rx = 1, ry = 1, tint) {
  const set = (t, srgb) => { t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.repeat.set(rx, ry); if (srgb) t.colorSpace = SRGBColorSpace; return t; };
  const t = set(loader.load(`/elektrik/tex/${name}_diff.jpg`), true);
  t.userData.normal = set(loader.load(`/elektrik/tex/${name}_nor.jpg`), false);
  t.userData.rough = set(loader.load(`/elektrik/tex/${name}_rough.jpg`), false);
  t.userData.tint = tint;
  return t;
}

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

export const TEX = {
  grass: (rx = 16, ry = 16) => photo('grass', rx / 3, ry / 3),
  soil: (rx = 6, ry = 1) => make(512, 5, (g, s, r) => { g.fillStyle = '#4a3a2c'; g.fillRect(0, 0, s, s); speckle(g, 7000, s, r, ['#3b2e22', '#5a4636', '#654f3d', '#33281e'], 4); }, rx, ry),
  plaster: (rx = 1, ry = 1) => photo('facade', rx, ry),
  facade: (rx = 1, ry = 1) => photo('facade', rx, ry),
  wood: (rx = 2, ry = 2) => photo('wood', rx, ry),
  tile: (rx = 2, ry = 2) => photo('tile', rx, ry),
  kitchen: (rx = 2, ry = 2) => photo('tile', rx, ry),
  concrete: (rx = 4, ry = 4) => photo('concrete', rx / 2, ry / 2),
  asphalt: (rx = 6, ry = 1) => photo('asphalt', rx, ry),
  pavement: (rx = 4, ry = 1) => photo('pavement', rx, ry),
  leaves: () => make(256, 41, (g, s, r) => {
    g.fillStyle = '#2f6a32'; g.fillRect(0, 0, s, s);
    const greens = ['#3f8a3c', '#4f9a45', '#2a5f2d', '#5ba84c', '#367a38'];
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = greens[Math.floor(r() * greens.length)]; g.globalAlpha = 0.55 + r() * 0.4;
      g.beginPath(); g.ellipse(r() * s, r() * s, 3 + r() * 5, 6 + r() * 7, r() * 3.14, 0, 6.28); g.fill();
    }
    g.globalAlpha = 1;
  }, 3, 3, 3),
  bark: () => make(256, 29, (g, s, r) => { g.fillStyle = '#5a4630'; g.fillRect(0, 0, s, s); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(30,20,10,${0.2 + r() * 0.3})`; g.fillRect(r() * s, 0, 2 + r() * 3, s); } }, 1, 2),
  earthStripe: () => {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8;
    const g = cv.getContext('2d'); g.fillStyle = '#f2c230'; g.fillRect(0, 0, 32, 8); g.fillStyle = '#2f9e44'; g.fillRect(32, 0, 32, 8);
    const t = new CanvasTexture(cv); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.repeat.set(90, 1); return t;
  },
};
