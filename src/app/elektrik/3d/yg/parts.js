'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CatmullRomCurve3, Vector3 } from 'three';
import { Box, Cyl, Hot, Label, Tag } from '../parts';
import { useYg } from './store';
import { PARTS } from './data';

export const MAT = {
  copper: { color: '#c8753a', metalness: 0.7, roughness: 0.3 },
  steel: { color: '#aab3bb', metalness: 0.75, roughness: 0.35 },
  cabinet: { color: '#9aa5ad', metalness: 0.55, roughness: 0.45 },
  cabinetDark: { color: '#4c565f', metalness: 0.5, roughness: 0.5 },
  pe: { color: '#7ac74f', metalness: 0.05, roughness: 0.55 },
  phase: { color: '#c0392b', metalness: 0.05, roughness: 0.55 },
  soil: { color: '#6b5138', metalness: 0, roughness: 1 },
  gravel: { color: '#b8b4ac', metalness: 0, roughness: 1 },
  dark: { color: '#23272c', metalness: 0.35, roughness: 0.5 },
  amber: { color: '#e8c547', metalness: 0.1, roughness: 0.5 },
};

/** Tıklanınca açıklaması açılan parça; etiketi de buradan gelir. */
export function Part({ k, at, when = true, children, ...p }) {
  const labels = useYg((s) => s.labels);
  const { show, setHint } = useYg.getState();
  return (
    <group {...p}>
      <Hot onClick={(e) => show(k, e.point.toArray())} onHint={setHint} hint={`${PARTS[k].t}: bilgi için tıklayın`}>{children}</Hot>
      {at && labels && when && <Label position={at} near={220} front>{PARTS[k].t}</Label>}
    </group>
  );
}

/** Kablo boyunca akan işaret noktaları. */
export function Flow({ pts, color = '#ffd54a', count = 3, r = 0.07, speed = 0.16 }) {
  const curve = useMemo(() => new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, 'catmullrom', 0.03), [pts]);
  const refs = useRef([]);
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return;
      const t = (clock.elapsedTime * speed + i / count) % 1;
      m.position.copy(curve.getPoint(t));
    });
  });
  return (
    <group>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i} ref={(el) => { refs.current[i] = el; }}>
          <sphereGeometry args={[r, 12, 8]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Titreyen arıza kıvılcımı. */
export function Spark({ position = [0, 1, 0], s = 0.22 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m) return;
    m.scale.setScalar(0.8 + 0.35 * Math.sin(clock.elapsedTime * 18));
    m.rotation.z = clock.elapsedTime * 1.4;
  });
  return (
    <mesh ref={ref} position={position}>
      <octahedronGeometry args={[s, 0]} />
      <meshBasicMaterial color="#ffd54a" toneMapped={false} />
    </mesh>
  );
}

/** Toprak/saha bloğu: üst yüzeyi y=0.03. */
export function SoilSlab({ w = 18, d = 13, h = 1.4, position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <Box size={[w, h, d]} position={[0, -h / 2 + 0.03, 0]} color="#6b5138" mat={{ roughness: 1 }} />
      {[0.4, 0.85, 1.25].map((y, i) => (
        <Box key={i} size={[w - 0.02, 0.035, 0.02]} position={[0, -y + 0.03, d / 2 + 0.012]} color="#8a6b47" shadow={false} />
      ))}
    </group>
  );
}

/** Temsili kişi (basitleştirilmiş). */
export function Person({ position = [0, 0.03, 0], rot = 0, color = '#3a6ea5' }) {
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <Cyl r={0.16} h={0.85} position={[-0.14, 0.43, 0]} color="#2c3540" seg={10} />
      <Cyl r={0.16} h={0.85} position={[0.14, 0.43, 0]} color="#2c3540" seg={10} />
      <Cyl r={0.3} h={0.95} position={[0, 1.35, 0]} color={color} seg={14} />
      <Cyl r={0.09} h={0.75} position={[-0.42, 1.3, 0]} rotation={[0, 0, 0.35]} color={color} seg={10} />
      <Cyl r={0.09} h={0.75} position={[0.42, 1.3, 0]} rotation={[0, 0, -0.35]} color={color} seg={10} />
      <mesh position={[0, 2.05, 0]} castShadow>
        <sphereGeometry args={[0.22, 18, 14]} />
        <meshStandardMaterial color="#d9b08c" roughness={0.6} />
      </mesh>
    </group>
  );
}

export { Tag };
