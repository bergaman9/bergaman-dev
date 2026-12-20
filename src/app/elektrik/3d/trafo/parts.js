'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Curve, DoubleSide, LatheGeometry, Object3D, TubeGeometry, Vector2, Vector3 } from 'three';
import { Hot, Label } from '../parts';
import { gBox, merge } from '../geo';
import { useTrafo } from './store';
import { PARTS } from './data';

export const MAT = {
  steel: { color: '#9aa4ae', metalness: 0.35, roughness: 0.48 },
  galv: { color: '#a9b0b5', metalness: 0.75, roughness: 0.4 },
  dark: { color: '#23272c', metalness: 0.3, roughness: 0.55 },
  copper: { color: '#d98a52', metalness: 0.5, roughness: 0.34 },
  enamel: { color: '#a8401c', metalness: 0.45, roughness: 0.35 },
  paper: { color: '#c9a873', metalness: 0, roughness: 0.9 },
  wood: { color: '#b98d58', metalness: 0, roughness: 0.8 },
  tank: { color: '#7f887b', metalness: 0.25, roughness: 0.48 },
  porcelain: { color: '#5a2a18', metalness: 0.05, roughness: 0.14 },
  resin: { color: '#74332a', metalness: 0, roughness: 0.55 },
  brass: { color: '#d6b25e', metalness: 0.5, roughness: 0.3 },
};

/** Tek geometri + malzeme; saydam verilirse röntgen görünümüne geçer. */
export function M({ g, m, ghost = false, opacity = 0.13, ...p }) {
  return (
    <mesh geometry={g} castShadow={!ghost} receiveShadow {...p}>
      <meshStandardMaterial key={ghost ? 'saydam' : 'dolu'} {...m} side={DoubleSide} transparent={ghost} opacity={ghost ? opacity : 1} depthWrite={!ghost} />
    </mesh>
  );
}

/** Tıklanınca açıklaması açılan parça; etiketi de buradan gelir. */
export function Part({ k, at, when = true, children, ...p }) {
  const labels = useTrafo((s) => s.labels);
  const { show, setHint } = useTrafo.getState();
  return (
    <group {...p}>
      <Hot onClick={(e) => show(k, e.point.toArray())} onHint={setHint} hint={`${PARTS[k].t}: bilgi için tıklayın`}>{children}</Hot>
      {at && labels && when && <Label position={at} near={60} front>{PARTS[k].t}</Label>}
    </group>
  );
}

/** Silisli sac paketi: her sac ayrı dilimdir. round verilirse bacak kesiti daireye yaklaşan kademeli kesittir. */
export function coreGeometry({ limbs, H, yoke, depth, round = false, n = 30 }) {
  const t = depth / n, out = [];
  const x0 = Math.min(...limbs.map((l) => l.x - l.w / 2)), x1 = Math.max(...limbs.map((l) => l.x + l.w / 2));
  for (let i = 0; i < n; i++) {
    const z = -depth / 2 + (i + 0.5) * t;
    const k = round ? Math.ceil(Math.sqrt(Math.max(0.12, 1 - (2 * z / (depth * 1.04)) ** 2)) * 8) / 8 : 1;
    limbs.forEach((l) => out.push(gBox([l.w * k, H, t * 0.84], [l.x, 0, z])));
    const cut = round ? (limbs[0].w * (1 - k)) : 0;
    [-1, 1].forEach((s) => out.push(gBox([x1 - x0 - cut, yoke * k, t * 0.84], [(x0 + x1) / 2, s * (H / 2 + yoke / 2), z])));
  }
  return merge(out);
}

const sp = (v) => Math.sign(v) * Math.sqrt(Math.abs(v));
class HelixCurve extends Curve {
  constructor(a, b, h, turns) { super(); Object.assign(this, { a, b, h, turns }); }
  getPoint(t, v = new Vector3()) {
    const q = Math.PI / 2 + t * this.turns * Math.PI * 2;
    return v.set(this.a * sp(Math.cos(q)), (t - 0.5) * this.h, this.b * sp(Math.sin(q)));
  }
}
/** Bacağın çevresine sarılı gerçek tel: sarım sayısı arttıkça tel incelir. Uçları ön yüzdedir (z = b). */
export function Winding({ a, b, h, turns, m = MAT.enamel, ...p }) {
  const g = useMemo(() => {
    const d = Math.min((h / turns) * 0.94, 0.06);
    return new TubeGeometry(new HelixCurve(a, b, h - d, turns), Math.round(turns * 40), d / 2, 8);
  }, [a, b, h, turns]);
  useEffect(() => () => g.dispose(), [g]);
  return <M g={g} m={m} {...p} />;
}

class RingCurve extends Curve {
  constructor(o) { super(); Object.assign(this, o); }
  getPoint(t, v = new Vector3()) {
    const q = this.from + t * (this.to - this.from), f = t * this.turns * Math.PI * 2, r = this.R + this.a * sp(Math.cos(f));
    return v.set(r * Math.cos(q), this.b * sp(Math.sin(f)), r * Math.sin(q));
  }
}
/** Halka çekirdeğe sarılı tel. */
export function RingWinding({ R, a, b, from, to, turns, d, m = MAT.enamel, ...p }) {
  const g = useMemo(() => new TubeGeometry(new RingCurve({ R, a, b, from, to, turns }), Math.round(turns * 22), d / 2, 6), [R, a, b, from, to, turns, d]);
  useEffect(() => () => g.dispose(), [g]);
  return <M g={g} m={m} {...p} />;
}

export const lathe = (pts, seg = 48, from = 0, len = Math.PI * 2) => new LatheGeometry(pts.map((q) => new Vector2(...q)), seg, from, len);

/** Silindirik bobin: dış yüzü tel tel, istenirse içi görünsün diye dilim kesilmiş. */
export function coilGeometry({ ri, ro, h, rows = 36, cut = 0, at = 0 }) {
  const pts = [], p = h / rows, bump = Math.min(p * 0.35, 0.006);
  for (let i = 0; i < rows; i++) { const y = -h / 2 + i * p; pts.push([ro - bump, y], [ro, y + p * 0.3], [ro, y + p * 0.7]); }
  pts.push([ro - bump, h / 2], [ri, h / 2], [ri, -h / 2], [ro - bump, -h / 2]);
  const from = at + cut / 2, list = [lathe(pts, 56, from, Math.PI * 2 - cut)];
  if (cut) [from, from + Math.PI * 2 - cut].forEach((q) => list.push(gBox([ro - ri, h, 0.002], [Math.sin(q) * (ri + ro) / 2, 0, Math.cos(q) * (ri + ro) / 2], [0, q - Math.PI / 2, 0])));
  return merge(list);
}

/** Porselen geçit izolatörü: etekli gövde. */
export function bushingGeometry({ h, r = 0.032, R = 0.062, n = 7 }) {
  const pts = [[0.001, 0], [r * 1.5, 0], [r * 1.5, h * 0.06]], p = (h * 0.86) / n;
  for (let i = 0; i < n; i++) { const y = h * 0.08 + i * p, k = 1 - i * 0.025; pts.push([r, y], [R * k, y + p * 0.22], [R * k, y + p * 0.32], [r * 1.05, y + p * 0.72]); }
  pts.push([r, h * 0.95], [r * 0.8, h], [0.001, h]);
  return lathe(pts, 36);
}

/** Çekirdekteki manyetik akı: alternatif akımla yön değiştirir (gösterim için saniyede 50 yerine çok daha yavaş). */
const _o = new Object3D(), _t = new Vector3(), UP = new Vector3(0, 1, 0);
export function Flux({ path, closed = true, n = 18, phase = 0, size = 0.05, amp = 1 }) {
  const on = useTrafo((s) => s.flux);
  const ref = useRef(), shift = useRef(0);
  const { pts, len } = useMemo(() => {
    const v = path.map((q) => new Vector3(...q)); if (closed) v.push(v[0].clone());
    const len = [0]; for (let i = 1; i < v.length; i++) len.push(len[i - 1] + v[i].distanceTo(v[i - 1]));
    return { pts: v, len };
  }, [path, closed]);
  useFrame(({ clock }, dt) => {
    const mesh = ref.current; if (!mesh) return;
    const w = Math.sin(clock.elapsedTime * 1.5 + phase), L = len[len.length - 1];
    shift.current += w * Math.min(dt, 0.05) * size * 9;
    for (let i = 0; i < n; i++) {
      const d = (((i / n) * L + shift.current) % L + L) % L;
      let j = 1; while (j < len.length - 1 && len[j] < d) j++;
      _o.position.lerpVectors(pts[j - 1], pts[j], (d - len[j - 1]) / (len[j] - len[j - 1]));
      _t.subVectors(pts[j], pts[j - 1]).normalize().multiplyScalar(w < 0 ? -1 : 1);
      _o.quaternion.setFromUnitVectors(UP, _t);
      const k = Math.abs(w) * amp; _o.scale.set(0.5 + k * 0.5, 0.15 + k, 0.5 + k * 0.5).multiplyScalar(k < 0.04 ? 0.001 : 1);
      _o.updateMatrix(); mesh.setMatrixAt(i, _o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  if (!on) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false} renderOrder={5} raycast={() => null}>
      <coneGeometry args={[size * 0.42, size * 1.5, 14]} />
      <meshBasicMaterial color="#45c8ff" depthTest={false} transparent opacity={0.92} toneMapped={false} />
    </instancedMesh>
  );
}
