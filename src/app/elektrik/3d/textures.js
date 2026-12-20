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
const files = new Map(), sets = new Map();
/** Dosya inene kadar görünen 1×1 nötr renk: yüzeyler yükleme sırasında siyah kalmaz. */
function placeholder(color) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1;
  const g = cv.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, 1, 1);
  return cv;
}
/** Dosya bir kez indirilir; farklı tekrar değerleri aynı görüntüyü paylaşan kopyalardır. */
function file(url, srgb, rx, ry) {
  let f = files.get(url);
  if (!f) {
    f = { copies: [], ready: false };
    f.base = loader.load(url, () => { f.ready = true; f.copies.forEach((c) => c.dispose()); f.copies.forEach((c) => { c.needsUpdate = true; }); });
    f.base.image = placeholder(url.includes('_nor') ? '#8080ff' : url.includes('_rough') ? '#e6e6e6' : '#9a958c');
    if (srgb) f.base.colorSpace = SRGBColorSpace;
    files.set(url, f);
  }
  const t = f.base.clone();
  t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.repeat.set(rx, ry);
  if (f.ready) t.needsUpdate = true; else f.copies.push(t);
  return t;
}
function photo(name, rx = 1, ry = 1, tint) {
  const key = `${name}|${rx}|${ry}`;
  if (sets.has(key)) return sets.get(key);
  const t = file(`/elektrik/tex/${name}_diff.jpg`, true, rx, ry);
  t.userData = { normal: file(`/elektrik/tex/${name}_nor.jpg`, false, rx, ry), rough: file(`/elektrik/tex/${name}_rough.jpg`, false, rx, ry), tint };
  sets.set(key, t);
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
  plaster: (rx = 1, ry = 1) => photo('stucco', rx, ry),
  stucco: (rx = 1, ry = 1) => photo('stucco', rx, ry),
  roof: (rx = 1, ry = 1) => photo('roof', rx, ry),
  facade: (rx = 1, ry = 1) => photo('facade', rx, ry),
  wood: (rx = 2, ry = 2) => photo('wood', rx, ry),
  tile: (rx = 2, ry = 2) => photo('tile', rx, ry),
  kitchen: (rx = 2, ry = 2) => photo('tile', rx, ry),
  concrete: (rx = 4, ry = 4) => photo('concrete', rx / 2, ry / 2),
  asphalt: (rx = 6, ry = 1) => photo('asphalt', rx, ry),
  pavement: (rx = 4, ry = 1) => photo('pavement', rx, ry),
  bark: () => photo('bark', 1, 2),
  /** Parlak beyaz duvar karosu. */
  wallTile: (rx = 1, ry = 1) => make(256, 8, (g, s) => {
    g.fillStyle = '#b9bcb9'; g.fillRect(0, 0, s, s);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 3 ? '#f3f4f1' : '#eceeeb'; g.fillRect(x * 128 + 2, y * 64 + 2, 124, 60); }
  }, rx, ry, 3),
  /** Kilim: salon halısı için dokuma deseni. */
  kilim: () => make(512, 3, (g, s, r) => {
    g.fillStyle = '#7c2a22'; g.fillRect(0, 0, s, s);
    const c = ['#d9c39a', '#2c3e50', '#a8452f', '#c98b3b'];
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        [30, 20, 10].forEach((k, i) => {
          const X = x * 64 + 32, Y = y * 64 + 32;
          g.fillStyle = c[(x + y + i) % 4]; g.beginPath(); g.moveTo(X + k, Y); g.lineTo(X, Y + k); g.lineTo(X - k, Y); g.lineTo(X, Y - k); g.fill();
        });
      }
    }
    g.strokeStyle = '#d9c39a'; g.lineWidth = 14; g.strokeRect(14, 14, s - 28, s - 28);
    speckle(g, 9000, s, r, ['rgba(0,0,0,.12)', 'rgba(255,255,255,.08)'], 2);
  }),
  earthStripe: () => {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8;
    const g = cv.getContext('2d'); g.fillStyle = '#f2c230'; g.fillRect(0, 0, 32, 8); g.fillStyle = '#2f9e44'; g.fillRect(32, 0, 32, 8);
    const t = new CanvasTexture(cv); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.repeat.set(90, 1); return t;
  },
};
