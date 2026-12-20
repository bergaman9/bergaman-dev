'use client';
import { DoubleSide } from 'three';
import { Hot, Label, Tag } from '../parts';
import { gBox } from '../geo';
import { merge } from '../geo';
import { useMemo } from 'react';
import { useLp } from './store';
import { PARTS } from './data';

export const MAT = {
  steel: { color: '#aab3bb', metalness: 0.75, roughness: 0.35 },
  copper: { color: '#d98a52', metalness: 0.7, roughness: 0.3 },
  dark: { color: '#23272c', metalness: 0.3, roughness: 0.55 },
  concrete: { color: '#bdb9b0', metalness: 0, roughness: 0.92 },
  glass: { color: '#27323d', metalness: 0.6, roughness: 0.2 },
  earth: { color: '#7a6244', metalness: 0, roughness: 1 },
  yg: { color: '#a6b317', metalness: 0.4, roughness: 0.4 },
  amber: { color: '#e8c547', metalness: 0, roughness: 0.5 },
};

export function M({ g, m, ghost = false, opacity = 0.14, ...p }) {
  return (
    <mesh geometry={g} castShadow={!ghost} receiveShadow {...p}>
      <meshStandardMaterial key={ghost ? 'g' : 's'} {...m} side={DoubleSide} transparent={ghost} opacity={ghost ? opacity : 1} depthWrite={!ghost} />
    </mesh>
  );
}

/** Tıklanınca açıklaması açılan parça; etiketi de buradan gelir. */
export function Part({ k, at, when = true, children, ...p }) {
  const labels = useLp((s) => s.labels);
  const { show, setHint } = useLp.getState();
  return (
    <group {...p}>
      <Hot onClick={(e) => show(k, e.point.toArray())} onHint={setHint} hint={`${PARTS[k].t}: bilgi için tıklayın`}>{children}</Hot>
      {at && labels && when && <Label position={at} near={220} front>{PARTS[k].t}</Label>}
    </group>
  );
}

/** Görünmez, tıklanabilir hacim (ince kanallar için). */
export const Hit = ({ args, position }) => (
  <mesh position={position}><boxGeometry args={args} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
);

/** Bina: beton kabuk, çatı ve pencereler. */
export function Bld({ L, W, H, ghost = false }) {
  const g = useMemo(() => {
    const win = [], rows = Math.max(0, Math.floor((H - 1) / 3)), cols = Math.max(1, Math.floor(L / 3.4)), cz = Math.max(1, Math.floor(W / 3.4));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) { const x = -L / 2 + (c + 0.5) * (L / cols), y = 1.9 + r * 3; win.push(gBox([1.5, 1.3, 0.1], [x, y, W / 2 + 0.02]), gBox([1.5, 1.3, 0.1], [x, y, -W / 2 - 0.02])); }
      for (let c = 0; c < cz; c++) { const z = -W / 2 + (c + 0.5) * (W / cz), y = 1.9 + r * 3; win.push(gBox([0.1, 1.3, 1.5], [L / 2 + 0.02, y, z]), gBox([0.1, 1.3, 1.5], [-L / 2 - 0.02, y, z])); }
    }
    return { shell: merge([gBox([L, H, W], [0, H / 2, 0])]), roof: merge([gBox([L + 0.5, 0.3, W + 0.5], [0, H + 0.15, 0])]), win: win.length ? merge(win) : null };
  }, [L, W, H]);
  return (
    <>
      <M g={g.shell} m={MAT.concrete} ghost={ghost} />
      <M g={g.roof} m={{ color: '#8f8c85', roughness: 0.9 }} ghost={ghost} />
      {g.win && <M g={g.win} m={MAT.glass} ghost={ghost} />}
    </>
  );
}

/** Ölçü çizgisi: x ekseninde a'dan b'ye, kırmızı. */
export function Dim({ x0, x1, y, z, text, size = 0.3 }) {
  const len = Math.abs(x1 - x0), c = (x0 + x1) / 2;
  return (
    <group>
      <mesh position={[c, y, z]}><boxGeometry args={[Math.max(len, 0.02), 0.03, 0.03]} /><meshBasicMaterial color="#ff5a4a" toneMapped={false} /></mesh>
      {[x0, x1].map((x) => <mesh key={x} position={[x, y, z]}><boxGeometry args={[0.03, 0.3, 0.03]} /><meshBasicMaterial color="#ff5a4a" toneMapped={false} /></mesh>)}
      <Tag position={[c, y + 0.4, z]} size={size} color="#ffd0c8">{text}</Tag>
    </group>
  );
}
