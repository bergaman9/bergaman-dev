'use client';
import { useMemo } from 'react';
import { Box, Cyl, Cable, Hot } from './parts';
import { TEX, pbr } from './textures';

/** Asfalt yol: kaldırım, bordür, şerit çizgileri. Yol x ekseni boyunca uzanır, z merkezli. */
export function Street({ z = 0, length = 320, width = 7 }) {
  const asphalt = useMemo(() => TEX.asphalt(length / 4, width / 4), [length, width]);
  const walk = useMemo(() => TEX.pavement(length / 2, 1), [length]);
  const dashes = Math.floor(length / 5);
  return (
    <group position={[0, 0, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[length, width]} />
        <meshStandardMaterial {...pbr(asphalt, { r: 0.92, n: 1.6 })} />
      </mesh>
      {[-1, 1].map((k) => (
        <group key={k}>
          <Box size={[length, 0.16, 0.18]} position={[0, 0.08, k * (width / 2 + 0.09)]} color="#bdbdb8" mat={pbr(walk, { r: 0.9 })} />
          <Box size={[length, 0.14, 2.4]} position={[0, 0.07, k * (width / 2 + 1.38)]} color="#ffffff" mat={pbr(walk, { r: 0.88, n: 1.2 })} />
          <Box size={[length, 0.012, 0.1]} position={[0, 0.02, k * (width / 2 - 0.3)]} color="#e9e6dc" shadow={false} />
        </group>
      ))}
      {Array.from({ length: dashes }, (_, i) => (
        <Box key={i} size={[2, 0.012, 0.14]} position={[-length / 2 + 2.5 + i * 5, 0.02, 0]} color="#efe9c9" shadow={false} />
      ))}
    </group>
  );
}

export function Lamp({ position, rot = 0 }) {
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <Cyl r={0.07} rb={0.1} h={6.2} position={[0, 3.1, 0]} color="#6c7076" mat={{ metalness: 0.6, roughness: 0.5 }} seg={12} />
      <Box size={[1.4, 0.08, 0.08]} position={[0.65, 6.1, 0]} color="#6c7076" mat={{ metalness: 0.6 }} />
      <Box size={[0.55, 0.1, 0.25]} position={[1.3, 6.02, 0]} color="#f7f3dd" mat={{ emissive: '#fff1c4', emissiveIntensity: 0.6 }} shadow={false} />
    </group>
  );
}

const CAR_COL = ['#b23a3a', '#2f5d8a', '#d9d9d6', '#2a2d31', '#7a8a4a', '#c9a227'];
export function Car({ position, rotation = 0, color = CAR_COL[0] }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box size={[4.3, 0.65, 1.8]} position={[0, 0.62, 0]} color={color} mat={{ metalness: 0.55, roughness: 0.3, envMapIntensity: 1.5 }} />
      <Box size={[2.3, 0.6, 1.62]} position={[-0.2, 1.22, 0]} color={color} mat={{ metalness: 0.55, roughness: 0.3 }} />
      <Box size={[2.32, 0.46, 1.64]} position={[-0.2, 1.24, 0]} color="#1b2733" mat={{ metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.8, depthWrite: false }} shadow={false} />
      {[[-1.35, -0.9], [-1.35, 0.9], [1.35, -0.9], [1.35, 0.9]].map(([x, z], i) => (
        <Cyl key={i} r={0.34} h={0.26} position={[x, 0.34, z]} rotation={[Math.PI / 2, 0, 0]} color="#1a1a1c" mat={{ roughness: 0.9 }} seg={20} />
      ))}
    </group>
  );
}
export const carColor = (i) => CAR_COL[i % CAR_COL.length];

/** Komşu bina: bitişik evler/apartmanlar. */
export function Block({ position, size = [7, 6, 6], floors = 2, color = '#d9cdb5', roof = '#8f4a3c', seed = 1 }) {
  const facade = useMemo(() => TEX.facade(size[0] / 3, size[1] / 3), [size]);
  const [w, h, d] = size;
  const win = [];
  for (let f = 0; f < floors; f++) for (let i = 0; i < 3; i++) win.push([-w / 2 + (w / 3) * (i + 0.5), 1.5 + (h / floors) * f, d / 2 + 0.03, (seed + f * 3 + i) % 4 === 0]);
  return (
    <group position={position}>
      <Box size={size} position={[0, h / 2, 0]} color={color} mat={pbr(facade, { r: 0.92, n: 1.2 })} />
      {win.map(([x, y, z, lit], i) => (
        <Box key={i} size={[1.0, 1.2, 0.06]} position={[x, y, z]} color="#9fc2e0" mat={{ transparent: true, opacity: 0.6, roughness: 0.05, depthWrite: false, emissive: lit ? '#ffd9a0' : '#000', emissiveIntensity: lit ? 0.9 : 0 }} shadow={false} />
      ))}
      <mesh position={[0, h + 0.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[Math.max(w, d) * 0.78, 1.8, 4]} />
        <meshStandardMaterial color={roof} roughness={0.85} flatShading />
      </mesh>
    </group>
  );
}

/** Demir parmaklıklı çit (x veya z ekseninde). */
export function Fence({ from, to, h = 1.2 }) {
  const dx = to[0] - from[0], dz = to[1] - from[1];
  const len = Math.hypot(dx, dz), n = Math.max(1, Math.round(len / 1.4));
  const ang = Math.atan2(-dz, dx);
  return (
    <group position={[from[0], 0, from[1]]} rotation={[0, ang, 0]}>
      {Array.from({ length: n + 1 }, (_, i) => <Box key={i} size={[0.05, h, 0.05]} position={[(len / n) * i, h / 2, 0]} color="#2f3438" shadow={false} />)}
      {[0.25, h - 0.1].map((y) => <Box key={y} size={[len, 0.04, 0.04]} position={[len / 2, y, 0]} color="#2f3438" shadow={false} />)}
    </group>
  );
}

/**
 * Türkiye tipi alçak gerilim direk hattı: betonarme direk, travers, 3 faz + 1 nötr (4 iletken).
 * xs: direklerin x konumları; hat x ekseni boyunca.
 */
export function PoleLine({ xs, z, h = 8, onPole, onHint }) {
  const conc = useMemo(() => TEX.concrete(1, 4), []);
  const offs = [-0.55, -0.18, 0.18, 0.55];
  const cols = ['#d62828', '#d9b81f', '#2d5fd0', '#15181c']; // L1 kırmızı, L2 sarı, L3 mavi, nötr siyah
  return (
    <group>
      {xs.map((x) => (
        <Hot key={x} onClick={onPole} onHint={onHint} hint="Şebeke direği: bilgi için tıklayın">
          <Cyl r={0.1} rb={0.17} h={h} position={[x, h / 2, z]} color="#ffffff" mat={pbr(conc, { r: 0.95 })} seg={16} />
          <Box size={[0.1, 0.12, 1.5]} position={[x, h - 0.3, z]} color="#7b7f84" mat={{ metalness: 0.5 }} />
          {offs.map((o, i) => <Cyl key={i} r={0.035} h={0.16} position={[x, h - 0.18, z + o]} color="#d9d3c4" mat={{ roughness: 0.2 }} seg={10} />)}
        </Hot>
      ))}
      {xs.slice(0, -1).map((x, k) => offs.map((o, i) => (
        <Cable key={`${k}-${i}`} pts={[[x, h - 0.1, z + o], [(x + xs[k + 1]) / 2, h - 0.75, z + o], [xs[k + 1], h - 0.1, z + o]]} r={0.012} color={cols[i]} />
      )))}
    </group>
  );
}

/** Yol/kaldırım yüksekliği: karakterin ayağı kaldırıma gömülmesin diye. streets: [{z, width}] */
export function makeGround(streets) {
  return (x, z) => {
    for (const st of streets) {
      const d = Math.abs(z - st.z) - st.width / 2;
      if (d > -0.001 && d < 0) return 0.012;
      if (d >= 0 && d < 0.18) return 0.16;
      if (d >= 0.18 && d < 2.58) return 0.14;
    }
    return 0;
  };
}

/** İki ayrı çit parçası ve kapı direkleri: from-to arası kapı boşluğu bırakır. */
export function GateFence({ from, to, gap = [-1, 1], h = 1.2 }) {
  const horiz = from[1] === to[1];
  const a = horiz ? from[0] : from[1], b = horiz ? to[0] : to[1], c = horiz ? from[1] : from[0];
  const pt = (v) => (horiz ? [v, c] : [c, v]);
  return (
    <group>
      <Fence from={pt(a)} to={pt(gap[0])} h={h} />
      <Fence from={pt(gap[1])} to={pt(b)} h={h} />
      {gap.map((g) => <Box key={g} size={[0.14, h + 0.35, 0.14]} position={[pt(g)[0], (h + 0.35) / 2, pt(g)[1]]} color="#8d9096" mat={{ roughness: 0.8 }} />)}
    </group>
  );
}

/** Dikdörtgen engel: merkez + boyut. */
export const obs = (cx, cz, w, d) => ({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2 });
