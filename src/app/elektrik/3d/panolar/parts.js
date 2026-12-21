'use client';

import { useEffect, useMemo } from 'react';
import { Curve, DoubleSide, LatheGeometry, TubeGeometry, Vector2, Vector3 } from 'three';
import { Hot, Label } from '../parts';
import { gBox, merge, disposeObject } from '../geo';
import { usePanelStore } from './store';
import { PARTS } from './data';

// Trafo modülündeki palet aynen korunmuştur; pano parçaları bu kartları kullanır.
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

export function M({ g, m, ghost = false, opacity = 0.14, ...props }) {
  return <mesh geometry={g} castShadow={!ghost} receiveShadow {...props}>
    <meshStandardMaterial {...m} side={DoubleSide} transparent={ghost} opacity={ghost ? opacity : 1} depthWrite={!ghost} />
  </mesh>;
}

// Tıklanabilir parça ve 3B konuma bağlı açıklama etiketi.
export function Part({ k, at, when = true, children, ...props }) {
  const labels = usePanelStore((s) => s.labels);
  const { show, setHint } = usePanelStore.getState();
  return <group {...props}>
    <Hot onClick={(e) => show(k, e.point.toArray())} onHint={setHint} hint={`${PARTS[k]?.t || k}: bilgi için tıklayın`}>{children}</Hot>
    {at && labels && when && <Label position={at} near={60} front>{PARTS[k]?.t || k}</Label>}
  </group>;
}

// İnce sac dilimleriyle lamine bara/çekirdek geometrisi üretmek için genel yardımcı.
export function coreGeometry({ limbs = [{ x: 0, w: 0.2 }], H = 1, yoke = 0.12, depth = 0.3, n = 18 }) {
  const t = depth / n, out = [];
  const x0 = Math.min(...limbs.map((l) => l.x - l.w / 2)), x1 = Math.max(...limbs.map((l) => l.x + l.w / 2));
  for (let i = 0; i < n; i++) {
    const z = -depth / 2 + (i + 0.5) * t;
    limbs.forEach((l) => out.push(gBox([l.w, H, t * 0.86], [l.x, 0, z])));
    [-1, 1].forEach((q) => out.push(gBox([x1 - x0, yoke, t * 0.86], [(x0 + x1) / 2, q * (H / 2 + yoke / 2), z])));
  }
  return merge(out);
}

class Helix extends Curve {
  constructor({ a, b, h, turns }) { super(); Object.assign(this, { a, b, h, turns }); }
  getPoint(t, v = new Vector3()) { const q = t * this.turns * Math.PI * 2; return v.set(this.a * Math.cos(q), (t - 0.5) * this.h, this.b * Math.sin(q)); }
}
export function Winding({ a, b, h, turns = 12, m = MAT.enamel, ...props }) {
  const g = useMemo(() => { const d = Math.min(h / Math.max(1, turns) * 0.82, 0.045); return new TubeGeometry(new Helix({ a, b, h: h - d, turns }), Math.max(48, Math.round(turns * 24)), d / 2, 7); }, [a, b, h, turns]);
  useEffect(() => () => g.dispose(), [g]);
  return <M g={g} m={m} {...props} />;
}

export function RingWinding({ R, a, b, from = 0, to = Math.PI * 2, turns = 12, d = 0.025, m = MAT.copper, ...props }) {
  const g = useMemo(() => {
    class Ring extends Curve { getPoint(t, v = new Vector3()) { const q = from + t * (to - from), f = t * turns * Math.PI * 2, r = R + a * Math.cos(f); return v.set(r * Math.cos(q), b * Math.sin(f), r * Math.sin(q)); } }
    return new TubeGeometry(new Ring(), Math.max(48, Math.round(turns * 20)), d / 2, 6);
  }, [R, a, b, from, to, turns, d]);
  useEffect(() => () => g.dispose(), [g]);
  return <M g={g} m={m} {...props} />;
}

// Pano içindeki bobin, bara geçişi ve izolatörler için geometrik yardımcılar.
export function coilGeometry({ radius = 0.12, height = 0.3, turns = 8, tube = 0.012 }) {
  const pts = [];
  for (let i = 0; i <= turns * 20; i++) { const t = i / (turns * 20), a = t * turns * Math.PI * 2; pts.push([radius * Math.cos(a), (t - 0.5) * height, radius * Math.sin(a)]); }
  const curve = new (class extends Curve { getPoint(t, v = new Vector3()) { const p = pts[Math.min(pts.length - 1, Math.floor(t * (pts.length - 1)))]; return v.set(...p); } })();
  return new TubeGeometry(curve, turns * 20, tube, 6, false);
}
export function bushingGeometry({ radius = 0.045, height = 0.2, ribs = 5 } = {}) {
  const pts = [[radius * 0.7, 0], [radius, height * 0.12]];
  for (let i = 0; i < ribs; i++) { const y = height * (0.2 + i * 0.14); pts.push([radius * 1.45, y], [radius, y + height * 0.07]); }
  pts.push([radius * 0.7, height]);
  return new LatheGeometry(pts.map((p) => new Vector2(...p)), 20);
}
export const lathe = (pts, seg = 32, from = 0, len = Math.PI * 2) => new LatheGeometry(pts.map((p) => new Vector2(...p)), seg, from, len);

// Flux animasyonu: panodaki bara akımını görsel olarak temsil eder; ölçüm yerine geçmez.
export function Flux({ path = [[-1, 0, 0], [1, 0, 0]], n = 12, size = 0.025, amp = 1 }) {
  const points = useMemo(() => path.map((p) => new Vector3(...p)), [path]);
  const g = useMemo(() => new TubeGeometry(new (class extends Curve { getPoint(t, v = new Vector3()) { const x = t * (points.length - 1), i = Math.min(points.length - 2, Math.floor(x)); return v.copy(points[i]).lerp(points[i + 1], x - i); } })(), 48, size, 6, false), [points, size]);
  useEffect(() => () => g.dispose(), [g]);
  return <group>{Array.from({ length: n }, (_, i) => <mesh key={i} geometry={g} position={[0, 0, 0]} scale={amp > 0 ? 1 : 0.001}><meshStandardMaterial color="#e8c547" emissive="#e8a92f" emissiveIntensity={0.7} transparent opacity={0.22 + 0.5 * Math.abs(Math.sin(i))} depthWrite={false} /></mesh>)}</group>;
}

// Özel geometri ağaçları için cleanup gerektiğinde çağrılabilir; paylaşılan yardımcı kullanılır.
export { disposeObject };
