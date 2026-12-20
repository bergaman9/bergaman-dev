'use client';
import { useMemo } from 'react';
import { ExtrudeGeometry, Shape } from 'three';
import { gBox, gCyl, merge } from './geo';

/** DIN raylı cihaz yan profili: geride klemens omuzları, önde çıkıntılı kol bölümü (z derinlik, y yükseklik). */
function profile(h, w) {
  const a = h / 2, p = [[-0.03, -a], [0.012, -a], [0.02, -a + 0.006], [0.02, -0.018], [0.031, -0.014], [0.031, 0.014], [0.02, 0.018], [0.02, a - 0.006], [0.012, a], [-0.03, a]];
  const sh = new Shape(); p.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y))); sh.closePath();
  const g = new ExtrudeGeometry(sh, { depth: w - 0.004, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 2 });
  g.translate(0, 0, -(w - 0.004) / 2); g.rotateY(-Math.PI / 2);
  return g;
}

/** Otomatik sigorta / şalter / KAR: kutup başına modül, klemens vidaları, kol ve durum penceresi. */
export function Breaker({ w, h, poles = 1, on, trip = false, lever = '#1f2a44', leverX = 0, stripe }) {
  const g = useMemo(() => {
    const m = w / poles, xs = Array.from({ length: poles }, (_, i) => -w / 2 + m * (i + 0.5)), dark = [], screw = [];
    xs.forEach((x) => [-1, 1].forEach((k) => {
      dark.push(gCyl(0.0062, 0.0062, 0.002, [x, k * (h / 2 - 0.014), 0.0208], [Math.PI / 2, 0, 0], 18), gBox([0.013, 0.003, 0.012], [x, k * (h / 2 + 0.0005), 0.008]));
      screw.push(gCyl(0.0048, 0.0048, 0.002, [x, k * (h / 2 - 0.014), 0.0216], [Math.PI / 2, 0, 0], 18));
    }));
    return { body: merge(xs.map((x) => { const b = profile(h, m); b.translate(x, 0, 0); return b; })), dark: merge([...dark, gBox([Math.min(0.03, w * 0.5), 0.02, 0.002], [leverX, 0, 0.0316])]), screw: merge(screw), slot: merge(xs.flatMap((x) => [-1, 1].map((k) => gBox([0.007, 0.0012, 0.001], [x, k * (h / 2 - 0.014), 0.0228])))) };
  }, [w, h, poles, leverX]);
  const a = on ? -0.55 : trip ? 0.1 : 0.55;
  return (
    <group>
      <mesh geometry={g.body} castShadow receiveShadow><meshStandardMaterial color="#eef0ee" roughness={0.42} /></mesh>
      <mesh geometry={g.dark}><meshStandardMaterial color="#1c1f23" roughness={0.6} /></mesh>
      <mesh geometry={g.screw}><meshStandardMaterial color="#c9ccd0" metalness={0.9} roughness={0.3} /></mesh>
      <mesh geometry={g.slot}><meshStandardMaterial color="#33373b" roughness={0.6} /></mesh>
      <group position={[leverX, 0, 0.031]} rotation={[a, 0, 0]}>
        <mesh position={[0, 0, 0.008]} castShadow><boxGeometry args={[Math.min(0.024, w * 0.42), 0.011, 0.018]} /><meshStandardMaterial color={trip ? '#ef4444' : lever} roughness={0.4} /></mesh>
      </group>
      <mesh position={[leverX, -0.0125, 0.0332]}><boxGeometry args={[0.012, 0.004, 0.001]} /><meshStandardMaterial color={on ? '#d62828' : '#2f9e44'} /></mesh>
      {stripe && <mesh position={[0, -0.0235, 0.0214]}><boxGeometry args={[w - 0.012, 0.006, 0.001]} /><meshStandardMaterial color={stripe} /></mesh>}
    </group>
  );
}

/** Delikli (taraklı) kablo kanalı ve kapağı. */
export function Duct({ position, length, h = 0.036 }) {
  const g = useMemo(() => {
    const n = Math.round(length / 0.014), fin = [];
    for (let i = 0; i < n; i++) [-1, 1].forEach((k) => fin.push(gBox([0.008, 0.003, 0.04], [-length / 2 + 0.007 + i * 0.014, k * (h / 2 - 0.0015), 0])));
    return { fin: merge(fin), lid: merge([gBox([length, h + 0.002, 0.004], [0, 0, 0.021]), gBox([length, h, 0.003], [0, 0, -0.0195])]) };
  }, [length, h]);
  return (
    <group position={position}>
      <mesh geometry={g.fin}><meshStandardMaterial color="#8b939b" roughness={0.6} /></mesh>
      <mesh geometry={g.lid} receiveShadow><meshStandardMaterial color="#9aa2a9" roughness={0.55} /></mesh>
    </group>
  );
}
