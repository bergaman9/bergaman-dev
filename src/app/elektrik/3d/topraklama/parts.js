'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CatmullRomCurve3, Vector3 } from 'three';
import { Box, Cyl, Hot, Label } from '../parts';
import { useTop } from './store';
import { PARTS } from './data';

export const MAT = {
  copper: { color: '#c8753a', metalness: 0.7, roughness: 0.3 },
  steel: { color: '#aab3bb', metalness: 0.75, roughness: 0.35 },
  pe: { color: '#7ac74f', metalness: 0.05, roughness: 0.55 },
  phase: { color: '#c0392b', metalness: 0.05, roughness: 0.55 },
  neutral: { color: '#3498db', metalness: 0.05, roughness: 0.55 },
  concrete: { color: '#b8b4ac', metalness: 0, roughness: 0.95 },
  soil: { color: '#6b5138', metalness: 0, roughness: 1 },
  dark: { color: '#23272c', metalness: 0.35, roughness: 0.5 },
  amber: { color: '#e8c547', metalness: 0.1, roughness: 0.5 },
};

/** Tıklanınca açıklaması açılan parça; etiketi de buradan gelir. */
export function Part({ k, at, when = true, children, ...p }) {
  const labels = useTop((s) => s.labels);
  const { show, setHint } = useTop.getState();
  return (
    <group {...p}>
      <Hot onClick={(e) => show(k, e.point.toArray())} onHint={setHint} hint={`${PARTS[k].t}: bilgi için tıklayın`}>{children}</Hot>
      {at && labels && when && <Label position={at} near={220} front>{PARTS[k].t}</Label>}
    </group>
  );
}

/** Kesit gibi gösterilen toprak bloğu: üst yüzeyi y=0.03, ön yüzünde katmanlar görünür. */
export function SoilBlock({ w = 16, d = 7, h = 1.6, position = [0, 0, 0] }) {
  const layers = [[0.35, '#8a6b47'], [0.65, '#73573a'], [1.05, '#5d4630'], [1.4, '#4a3826']];
  return (
    <group position={position}>
      <Box size={[w, h, d]} position={[0, -h / 2 + 0.03, 0]} color="#6b5138" mat={{ roughness: 1 }} />
      {layers.map(([y, c], i) => (
        <Box key={i} size={[w - 0.02, 0.035, 0.02]} position={[0, -y + 0.03, d / 2 + 0.012]} color={c} shadow={false} />
      ))}
    </group>
  );
}

/** Toprağa çakılan bakır kaplı çubuk; ucu toprak üstünde, gövdesi kesit yüzünde görünür. */
export function RodElectrode({ x = 0, z = 3.6, len = 1.5, top = 0.55 }) {
  const h = len + top;
  return (
    <group position={[x, 0.03, z]}>
      <Cyl r={0.055} h={h} position={[0, top - h / 2, 0]} color="#c8753a" mat={{ metalness: 0.7, roughness: 0.3 }} />
      <Box size={[0.22, 0.16, 0.22]} position={[0, top + 0.02, 0]} color="#8d949a" mat={{ metalness: 0.6, roughness: 0.4 }} />
    </group>
  );
}

/** Titreyen arıza kıvılcımı: iki yönlü küçük yıldız. */
export function Spark({ position = [0, 1, 0], s = 0.22 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m) return;
    const k = 0.8 + 0.35 * Math.sin(clock.elapsedTime * 18);
    m.scale.setScalar(k);
    m.rotation.z = clock.elapsedTime * 1.4;
  });
  return (
    <mesh ref={ref} position={position}>
      <octahedronGeometry args={[s, 0]} />
      <meshBasicMaterial color="#ffd54a" toneMapped={false} />
    </mesh>
  );
}

/** Kablo boyunca akan işaret noktaları: arıza akımının yolunu gösterir. */
export function Flow({ pts, color = '#ffd54a', count = 3, r = 0.065, speed = 0.16 }) {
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

/** Temsili ayakta duran kişi (basitleştirilmiş). */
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
