'use client';
import { useMemo } from 'react';
import { BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, SRGBColorSpace, TubeGeometry, Vector3 } from 'three';
import { merge, rng } from './geo';
import { TEX, pbr } from './textures';

/** Yaprak kümesi dokusu (saydam zeminli dal + yapraklar). */
let leafTex;
function leafTexture() {
  if (leafTex) return leafTex;
  const S = 512, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d'), r = rng(5);
  const leaf = (x, y, a, l) => {
    g.save(); g.translate(x, y); g.rotate(a);
    const hue = 88 + r() * 22, li = 26 + r() * 20;
    const gr = g.createLinearGradient(0, -l * 0.3, 0, l * 0.3);
    gr.addColorStop(0, `hsl(${hue} 42% ${li + 7}%)`); gr.addColorStop(0.5, `hsl(${hue} 45% ${li}%)`); gr.addColorStop(1, `hsl(${hue} 45% ${li - 7}%)`);
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.25, -l * 0.36, l * 0.75, -l * 0.3, l, 0); g.bezierCurveTo(l * 0.75, l * 0.3, l * 0.25, l * 0.36, 0, 0); g.fill();
    g.strokeStyle = `hsl(${hue} 35% ${li + 14}%)`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.92, 0); g.stroke();
    g.restore();
  };
  for (let b = 0; b < 11; b++) {
    const a = (b / 11) * Math.PI * 2 + r() * 0.4, len = S * (0.3 + r() * 0.12);
    g.strokeStyle = '#4a3b26'; g.lineWidth = 4; g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(S / 2 + Math.cos(a) * len, S / 2 + Math.sin(a) * len); g.stroke();
    for (let i = 1; i <= 8; i++) {
      const d = (len * i) / 8, px = S / 2 + Math.cos(a) * d, py = S / 2 + Math.sin(a) * d;
      leaf(px, py, a + 0.75 + r() * 0.4, 44 + r() * 22); leaf(px, py, a - 0.75 - r() * 0.4, 44 + r() * 22);
    }
  }
  leafTex = new CanvasTexture(cv);
  leafTex.colorSpace = SRGBColorSpace; leafTex.anisotropy = 4;
  return leafTex;
}

/** Elipsoit kümelere serpilen yaprak kartları; normaller taç merkezinden dışa bakar, iç kısım koyulaşır. */
function cards(blobs, perBlob, size, seed, center) {
  const r = rng(seed), pos = [], nor = [], uv = [], col = [];
  const n = new Vector3(), u = new Vector3(), v = new Vector3(), p = new Vector3(), o = new Vector3(), tmp = new Vector3(), sh = new Vector3();
  blobs.forEach(([bx, by, bz, rx, ry, rz]) => {
    for (let i = 0; i < perBlob; i++) {
      const th = r() * Math.PI * 2, cz = r() * 2 - 1, sn = Math.sqrt(1 - cz * cz), k = 0.55 + 0.45 * Math.sqrt(r());
      o.set(Math.cos(th) * sn, cz, Math.sin(th) * sn);
      p.set(bx + o.x * rx * k, by + o.y * ry * k, bz + o.z * rz * k);
      n.set(o.x + (r() - 0.5) * 1.3, o.y + (r() - 0.5) * 1.3 + 0.2, o.z + (r() - 0.5) * 1.3).normalize();
      tmp.set(r() - 0.5, r() - 0.5, r() - 0.5); u.crossVectors(n, tmp).normalize(); v.crossVectors(n, u);
      const s = size * (0.7 + r() * 0.6) * 0.5;
      sh.set(p.x - center[0], (p.y - center[1]) * 1.1 + 0.25, p.z - center[2]).normalize();
      const shade = (0.5 + 0.5 * k) * (0.82 + r() * 0.3) * (0.78 + 0.22 * (o.y * 0.5 + 0.5)), warm = 0.94 + r() * 0.12;
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [p.x + (u.x * a + v.x * b) * s, p.y + (u.y * a + v.y * b) * s, p.z + (u.z * a + v.z * b) * s]);
      [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2].forEach((m) => {
        pos.push(...q[m]); nor.push(sh.x, sh.y, sh.z); uv.push(m === 1 || m === 2 ? 1 : 0, m > 1 ? 1 : 0); col.push(shade * warm, shade, shade * 0.92);
      });
    }
  });
  const g = new BufferGeometry();
  [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]].forEach(([k, a, c]) => g.setAttribute(k, new BufferAttribute(new Float32Array(a), c)));
  return g;
}

/** Uca doğru incelen dal. */
function limb(pts, r0, r1) {
  const c = new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), seg = 10, rad = 9;
  const g = new TubeGeometry(c, seg, 1, rad, false), P = g.attributes.position, q = new Vector3();
  for (let i = 0; i <= seg; i++) {
    c.getPointAt(i / seg, q);
    const k = r0 + (r1 - r0) * Math.pow(i / seg, 0.8);
    for (let j = 0; j <= rad; j++) { const m = i * (rad + 1) + j; P.setXYZ(m, q.x + (P.getX(m) - q.x) * k, q.y + (P.getY(m) - q.y) * k, q.z + (P.getZ(m) - q.z) * k); }
  }
  return g;
}

const trees = {};
function treeGeo(v) {
  if (trees[v]) return trees[v];
  const r = rng(v + 3), blobs = [];
  const wood = [limb([[0, -0.05, 0], [0.04, 0.8, 0.02], [-0.03, 1.7, 0.03], [0.02, 2.9, 0]], 0.15, 0.05)];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + r() * 0.5, out = 0.75 + r() * 0.45, y = 2.15 + r() * 0.9, y0 = 1.35 + r() * 0.5;
    const e = [Math.cos(a) * out, y, Math.sin(a) * out], s = 0.55 + r() * 0.22;
    wood.push(limb([[0, y0, 0], [e[0] * 0.45, y0 + (y - y0) * 0.65, e[2] * 0.45], e], 0.055, 0.015));
    blobs.push([...e, s, s * 0.8, s]);
  }
  blobs.push([0, 3.15, 0, 0.85, 0.7, 0.85], [0.2, 3.65, -0.1, 0.55, 0.5, 0.55], [0, 2.6, 0, 0.9, 0.6, 0.9]);
  return (trees[v] = { wood: merge(wood), leaf: cards(blobs, 62, 0.62, v + 11, [0, 2.6, 0]) });
}

function Leaves({ geometry, tint = '#ffffff' }) {
  const map = useMemo(() => leafTexture(), []);
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial map={map} color={tint} alphaTest={0.42} vertexColors roughness={0.85} envMapIntensity={0.6} />
    </mesh>
  );
}

export function Tree({ position, s = 1 }) {
  const v = Math.abs(Math.round(position[0] * 3 + position[2] * 5)) % 3;
  const g = useMemo(() => treeGeo(v), [v]);
  const bark = useMemo(() => TEX.bark(), []);
  return (
    <group position={position} scale={s * 1.15} rotation={[0, (position[0] * 7 + position[2] * 3) % 6.28, 0]}>
      <mesh geometry={g.wood} castShadow receiveShadow><meshStandardMaterial {...pbr(bark)} /></mesh>
      <Leaves geometry={g.leaf} tint={['#c3cfae', '#cdd3a6', '#b2c4a0'][v]} />
    </group>
  );
}

/** Budanmış çit bitkisi / saksı dolgusu: w x h x d ölçüsünde yaprak kütlesi. */
export function Hedge({ position, size = [2, 0.7, 0.5], rotation = 0 }) {
  const [w, h, d] = size;
  const g = useMemo(() => {
    const n = Math.max(1, Math.round(w / 0.5));
    return cards(Array.from({ length: n }, (_, i) => [-w / 2 + (w / n) * (i + 0.5), h * 0.5, 0, (w / n) * 0.72, h * 0.5, d * 0.5]), 46, 0.3, Math.round(w * 10 + h * 7), [0, -0.2, 0]);
  }, [w, h, d]);
  return <group position={position} rotation={[0, rotation, 0]}><Leaves geometry={g} tint="#a9bb92" /></group>;
}
