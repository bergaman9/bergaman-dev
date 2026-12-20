/* Ortak prosedürel doku kitaplığı: harici görsel dosyası olmadan çalışma anında üretilen
   renk + kabartma (bump) haritaları. Tesisat 101, Panolar 201 ve Paratoner 201 sayfaları kullanır. */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Döşenebilir (kenarları birbirine uyan) değer gürültüsü. */
function tileNoise(size, cells, rand) {
  const g = new Float32Array(cells * cells);
  for (let i = 0; i < g.length; i++) g[i] = rand();
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const fy = (y / size) * cells, iy = Math.floor(fy), ty0 = fy - iy, ty = ty0 * ty0 * (3 - 2 * ty0);
    const y0 = (iy % cells) * cells, y1 = ((iy + 1) % cells) * cells;
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells, ix = Math.floor(fx), tx0 = fx - ix, tx = tx0 * tx0 * (3 - 2 * tx0);
      const x0 = ix % cells, x1 = (ix + 1) % cells;
      const a = g[y0 + x0], b = g[y0 + x1], c = g[y1 + x0], d = g[y1 + x1];
      out[y * size + x] = a + (b - a) * tx + (c - a + (a - b + d - c) * tx) * ty;
    }
  }
  return out;
}

/* Katmanlı gürültü: 0..1 aralığında Float32Array. */
export function fbm(size, baseCells, seed, octaves = 4, gain = 0.5) {
  const rand = mulberry32(seed);
  const out = new Float32Array(size * size);
  let amp = 1, tot = 0, cells = baseCells;
  for (let o = 0; o < octaves; o++) {
    const n = tileNoise(size, cells, rand);
    for (let i = 0; i < out.length; i++) out[i] += n[i] * amp;
    tot += amp; amp *= gain; cells *= 2;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}

function cv(size) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  return c;
}

/* Gürültü alanından renk haritası üretir: fn(v, x, y) -> [r,g,b] (0..255). */
function colorField(size, noise, fn) {
  const c = cv(size), ctx = c.getContext('2d'), img = ctx.createImageData(size, size), d = img.data;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, rgb = fn(noise[i], x, y, i);
    d[i * 4] = rgb[0]; d[i * 4 + 1] = rgb[1]; d[i * 4 + 2] = rgb[2]; d[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function grayField(size, noise, lo = 90, hi = 200) {
  return colorField(size, noise, (v) => { const g = Math.round(lo + (hi - lo) * v); return [g, g, g]; });
}

function canvasTex(THREE, canvas, srgb, name) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  t.name = name || '';
  return t;
}

const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

/* Ana üretici: her doku { map, bump } çifti döndürür. */
export function makeDoku(THREE) {
  const out = {};
  const reg = (name, mapCv, bumpCv) => {
    out[name] = { map: canvasTex(THREE, mapCv, true, name), bump: bumpCv ? canvasTex(THREE, bumpCv, false, name + '_b') : null };
  };

  /* Çayır: katmanlı yeşil gürültü + ince yaprak çizgileri. */
  {
    const S = 256, n = fbm(S, 6, 11, 5), n2 = fbm(S, 24, 12, 3);
    const c = colorField(S, n, (v, x, y, i) => {
      const g = n2[i];
      return [clamp(38 + v * 34 + g * 16), clamp(84 + v * 62 + g * 26), clamp(34 + v * 22 + g * 8)];
    });
    const ctx = c.getContext('2d'), r = mulberry32(77);
    for (let k = 0; k < 2600; k++) {
      const x = r() * S, y = r() * S, len = 2 + r() * 5, a = (r() - 0.5) * 0.9;
      ctx.strokeStyle = r() > 0.5 ? `rgba(126,168,74,${0.18 + r() * 0.22})` : `rgba(24,58,26,${0.18 + r() * 0.25})`;
      ctx.lineWidth = 0.8 + r() * 0.9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len); ctx.stroke();
    }
    reg('grass', c, grayField(S, n2, 70, 210));
  }
  /* Toprak: kahverengi gürültü + çakıl taneleri. */
  {
    const S = 256, n = fbm(S, 5, 21, 5), n2 = fbm(S, 30, 22, 2);
    const c = colorField(S, n, (v, x, y, i) => [clamp(52 + v * 48 + n2[i] * 16), clamp(40 + v * 36 + n2[i] * 12), clamp(28 + v * 24 + n2[i] * 8)]);
    const ctx = c.getContext('2d'), r = mulberry32(99);
    for (let k = 0; k < 260; k++) {
      const x = r() * S, y = r() * S, rad = 0.6 + r() * 2.2;
      ctx.fillStyle = r() > 0.5 ? `rgba(150,134,110,${0.25 + r() * 0.3})` : `rgba(20,14,10,${0.25 + r() * 0.3})`;
      ctx.beginPath(); ctx.ellipse(x, y, rad, rad * 0.7, r() * 3, 0, 6.3); ctx.fill();
    }
    reg('soil', c, grayField(S, n2, 80, 200));
  }
  /* Asfalt: koyu agrega + açık taş taneleri. */
  {
    const S = 256, n = fbm(S, 8, 31, 4), n2 = fbm(S, 64, 32, 2);
    const c = colorField(S, n, (v, x, y, i) => { const g = 34 + v * 22 + n2[i] * 26; return [clamp(g), clamp(g + 1), clamp(g + 4)]; });
    const ctx = c.getContext('2d'), r = mulberry32(101);
    for (let k = 0; k < 1700; k++) {
      const x = r() * S, y = r() * S, g = 70 + r() * 90;
      ctx.fillStyle = `rgba(${g},${g},${g + 4},${0.25 + r() * 0.35})`;
      ctx.fillRect(x, y, 1 + r() * 1.6, 1 + r() * 1.6);
    }
    reg('asphalt', c, grayField(S, n2, 60, 220));
  }
  /* Beton: açık gri, gözenekli; direk ve döşemelerde kullanılır. */
  {
    const S = 256, n = fbm(S, 5, 41, 5), n2 = fbm(S, 40, 42, 2);
    const c = colorField(S, n, (v, x, y, i) => { const g = 128 + v * 46 + (n2[i] - 0.5) * 26; return [clamp(g), clamp(g - 1), clamp(g - 6)]; });
    const ctx = c.getContext('2d'), r = mulberry32(103);
    for (let k = 0; k < 420; k++) {
      const x = r() * S, y = r() * S, rad = 0.5 + r() * 1.5;
      ctx.fillStyle = `rgba(60,58,54,${0.15 + r() * 0.3})`; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.3); ctx.fill();
    }
    reg('concrete', c, grayField(S, n2, 70, 200));
  }
  /* Sıva: sıcak krem tonlu ince doku. */
  {
    const S = 256, n = fbm(S, 7, 51, 4), n2 = fbm(S, 48, 52, 2);
    const c = colorField(S, n, (v, x, y, i) => { const g = 196 + v * 30 + (n2[i] - 0.5) * 16; return [clamp(g + 10), clamp(g + 4), clamp(g - 12)]; });
    reg('plaster', c, grayField(S, n2, 90, 190));
  }
  /* Tuğla duvar: harçlı, tuğla başına renk değişimli. */
  {
    const S = 256, c = cv(S), ctx = c.getContext('2d'), bc = cv(S), bctx = bc.getContext('2d'), r = mulberry32(61);
    ctx.fillStyle = '#b9b2a6'; ctx.fillRect(0, 0, S, S); bctx.fillStyle = '#505050'; bctx.fillRect(0, 0, S, S);
    const bh = 32, bw = 64, gap = 4;
    for (let row = 0; row < S / bh; row++) {
      const off = (row % 2) * (bw / 2);
      for (let col = -1; col < S / bw + 1; col++) {
        const x = col * bw + off, y = row * bh, v = r();
        ctx.fillStyle = `rgb(${Math.round(140 + v * 46)},${Math.round(66 + v * 26)},${Math.round(46 + v * 16)})`;
        ctx.fillRect(x + gap / 2, y + gap / 2, bw - gap, bh - gap);
        ctx.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.1})`; ctx.fillRect(x + gap / 2, y + bh - gap - 4, bw - gap, 4);
        bctx.fillStyle = `rgb(${Math.round(150 + v * 70)},${Math.round(150 + v * 70)},${Math.round(150 + v * 70)})`;
        bctx.fillRect(x + gap / 2, y + gap / 2, bw - gap, bh - gap);
      }
    }
    const n = fbm(S, 32, 62, 3), gn = grayField(S, n, 70, 190);
    ctx.globalAlpha = 0.22; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(colorField(S, n, (v) => { const g = 110 + v * 145; return [g, g, g]; }), 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    reg('brick', c, gn);
  }
  /* Kiremit çatı: oluklu kiremit sıraları. */
  {
    const S = 256, c = cv(S), ctx = c.getContext('2d'), r = mulberry32(71);
    ctx.fillStyle = '#5e2c1c'; ctx.fillRect(0, 0, S, S);
    const tw = 32, th = 40;
    for (let row = 0; row < S / th + 2; row++) {
      for (let col = -1; col < S / tw + 1; col++) {
        const x = col * tw + (row % 2) * (tw / 2), y = row * th, v = r();
        const grad = ctx.createLinearGradient(x, 0, x + tw, 0);
        grad.addColorStop(0, `rgb(${96 + v * 30},${42 + v * 14},${26 + v * 10})`);
        grad.addColorStop(0.5, `rgb(${170 + v * 34},${78 + v * 24},${46 + v * 16})`);
        grad.addColorStop(1, `rgb(${88 + v * 26},${38 + v * 12},${24 + v * 8})`);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + tw, y); ctx.lineTo(x + tw, y + th);
        ctx.quadraticCurveTo(x + tw / 2, y + th + 10, x, y + th); ctx.closePath(); ctx.fill();
      }
    }
    reg('roof', c, null);
  }
  /* Ahşap direk: dikey damarlar. */
  {
    const S = 256, c = cv(S), ctx = c.getContext('2d'), n = fbm(S, 16, 81, 4), r = mulberry32(82);
    const base = colorField(S, n, (v, x, y, i) => [clamp(92 + v * 46), clamp(68 + v * 34), clamp(46 + v * 22)]);
    ctx.drawImage(base, 0, 0);
    for (let k = 0; k < 90; k++) {
      const x = r() * S; ctx.strokeStyle = r() > 0.5 ? `rgba(40,26,14,${0.12 + r() * 0.22})` : `rgba(150,116,80,${0.08 + r() * 0.16})`;
      ctx.lineWidth = 0.6 + r() * 1.8; ctx.beginPath(); ctx.moveTo(x, 0);
      for (let y = 0; y <= S; y += 16) ctx.lineTo(x + Math.sin(y * 0.05 + k) * 3, y);
      ctx.stroke();
    }
    reg('wood', c, grayField(S, n, 80, 200));
  }
  /* Fırçalanmış metal. */
  {
    const S = 256, c = cv(S), ctx = c.getContext('2d'), r = mulberry32(91);
    ctx.fillStyle = '#b8bfc6'; ctx.fillRect(0, 0, S, S);
    for (let k = 0; k < 900; k++) {
      const y = r() * S, g = 140 + r() * 90;
      ctx.strokeStyle = `rgba(${g},${g + 4},${g + 8},${0.10 + r() * 0.18})`; ctx.lineWidth = 0.5 + r() * 1;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y + (r() - 0.5) * 2); ctx.stroke();
    }
    const n = fbm(S, 8, 92, 3);
    reg('metal', c, grayField(S, n, 90, 170));
  }
  /* Trafo tankı: boyalı çelik, dikey akma izleri ve perçin hattı. */
  {
    const S = 256, n = fbm(S, 5, 111, 4), n2 = fbm(S, 26, 112, 3);
    const c = colorField(S, n, (v, x, y, i) => { const g = n2[i]; return [clamp(84 + v * 26 + g * 10), clamp(100 + v * 28 + g * 12), clamp(96 + v * 24 + g * 10)]; });
    const ctx = c.getContext('2d'), r = mulberry32(113);
    for (let k = 0; k < 60; k++) {
      const x = r() * S; ctx.strokeStyle = `rgba(40,34,26,${0.06 + r() * 0.12})`; ctx.lineWidth = 1 + r() * 3;
      ctx.beginPath(); ctx.moveTo(x, r() * 60); ctx.lineTo(x + (r() - 0.5) * 6, S); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(30,34,34,.55)'; ctx.lineWidth = 3;
    for (const y of [S * 0.3, S * 0.72]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y); ctx.stroke(); }
    for (const y of [S * 0.3, S * 0.72]) for (let x = 16; x < S; x += 32) { ctx.fillStyle = 'rgba(40,44,44,.75)'; ctx.beginPath(); ctx.arc(x, y - 7, 2.4, 0, 6.3); ctx.fill(); }
    reg('tank', c, grayField(S, n2, 80, 200));
  }
  /* Oluklu sac (sanayi duvarı). */
  {
    const S = 256, n = fbm(S, 6, 121, 3), n2 = fbm(S, 32, 122, 2);
    const c = colorField(S, n, (v, x, y, i) => {
      const rib = Math.sin((x / S) * Math.PI * 2 * 16), k = 0.72 + 0.28 * (rib * 0.5 + 0.5);
      const base = 150 + v * 26 + (n2[i] - 0.5) * 18;
      return [clamp(base * k * 0.94), clamp(base * k * 0.98), clamp(base * k * 1.02)];
    });
    const b = cv(S), bctx = b.getContext('2d'), img = bctx.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const g = Math.round(128 + 110 * Math.sin((x / S) * Math.PI * 2 * 16)); const i = (y * S + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = g; img.data[i + 3] = 255; }
    bctx.putImageData(img, 0, 0);
    reg('corrugated', c, b);
  }
  /* Parke (iç mekân zemin). */
  {
    const S = 256, c = cv(S), ctx = c.getContext('2d'), r = mulberry32(131);
    for (let row = 0; row < 8; row++) {
      const y = row * 32, off = (row % 2) * 64;
      for (let col = -1; col < 3; col++) {
        const x = col * 128 + off, v = r();
        ctx.fillStyle = `rgb(${Math.round(150 + v * 34)},${Math.round(108 + v * 28)},${Math.round(66 + v * 20)})`;
        ctx.fillRect(x, y, 126, 30);
        for (let k = 0; k < 5; k++) { ctx.strokeStyle = `rgba(90,56,28,${0.08 + r() * 0.12})`; ctx.beginPath(); ctx.moveTo(x, y + 3 + r() * 26); ctx.lineTo(x + 126, y + 3 + r() * 26 - (r() - 0.5) * 6); ctx.stroke(); }
      }
    }
    reg('parquet', c, null);
  }
  /* Banyo fayansı. */
  {
    const S = 256, c = cv(S), ctx = c.getContext('2d'), r = mulberry32(141);
    ctx.fillStyle = '#9aa3a8'; ctx.fillRect(0, 0, S, S);
    for (let ty = 0; ty < 4; ty++) for (let tx = 0; tx < 4; tx++) {
      const v = r() * 14;
      const g = ctx.createLinearGradient(tx * 64, ty * 64, tx * 64 + 64, ty * 64 + 64);
      g.addColorStop(0, `rgb(${206 + v},${224 + v},${228 + v})`); g.addColorStop(1, `rgb(${172 + v},${196 + v},${204 + v})`);
      ctx.fillStyle = g; ctx.fillRect(tx * 64 + 2, ty * 64 + 2, 60, 60);
    }
    reg('tile', c, null);
  }
  /* Çim / çalı yaprağı (ağaçlar için hafif değişken yeşil). */
  {
    const S = 128, n = fbm(S, 5, 151, 4), n2 = fbm(S, 20, 152, 2);
    const c = colorField(S, n, (v, x, y, i) => [clamp(30 + v * 30 + n2[i] * 20), clamp(74 + v * 66 + n2[i] * 34), clamp(28 + v * 22 + n2[i] * 10)]);
    reg('leaf', c, grayField(S, n2, 80, 200));
  }
  return out;
}

/* Bir malzemeye döşenmiş doku uygular (kopya üretir; repeat bağımsızdır). */
export function kapla(THREE, mat, entry, rx = 1, ry = 1, bumpScale = 0.6) {
  if (!entry || !entry.map) return mat;
  const tile = (tex) => {
    const c = tex.clone(); c.needsUpdate = true;
    c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.anisotropy = 8; return c;
  };
  mat.map = tile(entry.map);
  if (entry.bump) { mat.bumpMap = tile(entry.bump); mat.bumpScale = bumpScale; }
  mat.color.set(0xffffff);
  mat.needsUpdate = true;
  return mat;
}

/* Gökyüzü ortamı: gün batımına yakın sıcak ufuklu gökyüzü, PMREM için equirectangular doku. */
export function gokyuzu(THREE, { top = '#0d2b52', mid = '#3f7fbf', hor = '#ffd9a8', bot = '#23301f' } = {}) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, top); grad.addColorStop(0.38, mid); grad.addColorStop(0.52, hor); grad.addColorStop(0.56, hor); grad.addColorStop(0.64, bot); grad.addColorStop(1, '#12160f');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // güneş çevresi parlaması ve yumuşak bulutlar
  const sx = W * 0.68, sy = H * 0.46;
  const sg = g.createRadialGradient(sx, sy, 4, sx, sy, 240);
  sg.addColorStop(0, 'rgba(255,244,214,.95)'); sg.addColorStop(0.12, 'rgba(255,214,150,.55)'); sg.addColorStop(1, 'rgba(255,190,120,0)');
  g.fillStyle = sg; g.fillRect(0, 0, W, H);
  const r = mulberry32(2024);
  for (let k = 0; k < 46; k++) {
    const x = r() * W, y = H * (0.12 + r() * 0.3), w = 60 + r() * 190, h = 8 + r() * 22;
    const cg = g.createRadialGradient(x, y, 2, x, y, w); cg.addColorStop(0, `rgba(255,255,255,${0.08 + r() * 0.12})`); cg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = cg; g.save(); g.translate(x, y); g.scale(1, h / w); g.beginPath(); g.arc(0, 0, w, 0, 6.3); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
