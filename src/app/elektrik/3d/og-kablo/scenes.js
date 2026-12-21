'use client';
import { Box, Cable, Cyl, Tag } from '../parts';
import { Part, useGuide } from '../rehber/GuidedViewer';
import { calcAkim, calcGerilim, calcIsil, calcKilif, fmt } from './data';

const CU = '#c8753a', SCREEN = '#e0a96d', XLPE = '#e9edf0', SHEATH = '#2f3439', SOIL = '#6b5138', PE = '#7ac74f';

function SoilSlab({ w = 20, d = 8, h = 1.5 }) {
  return (
    <group>
      <Box size={[w, h, d]} position={[0, -h / 2 + 0.03, 0]} color={SOIL} mat={{ roughness: 1 }} />
      {[0.45, 0.9, 1.3].map((y, i) => (
        <Box key={i} size={[w - 0.02, 0.035, 0.02]} position={[0, -y + 0.03, d / 2 + 0.012]} color="#8a6b47" shadow={false} />
      ))}
    </group>
  );
}

/* 1. Kablo yapısı */
export function Yapi() {
  const { v } = useGuide();
  const L = 9;
  const layers = [
    [0.34, L, 0, CU, 'iletken'],
    [0.42, L - 1.5, 0.75, '#3f4650', 'yaricap'],
    [0.68, L - 3.0, 1.5, XLPE, 'yalitim'],
    [0.75, L - 4.5, 2.25, SCREEN, 'ekran'],
    [0.9, L - 6.0, 3.0, SHEATH, 'kilif'],
  ];
  return (
    <group position={[0, 1.45, 0]}>
      {layers.map(([r, h, x, color, k], i) => (
        <Part key={k} k={k} at={[x - h / 2 + 0.9, 1.25 + i * 0.16, 0]}>
          <Cyl r={r} h={h} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} color={color} mat={{ roughness: 0.55, metalness: k === 'iletken' || k === 'ekran' ? 0.7 : i === 4 ? 0.2 : 0 }} seg={28} />
        </Part>
      ))}
      <Tag position={[0, 2.2, 0.6]} size={0.44} color="#ffe9a0">{`1×${v.S} mm² OG kablosu (kesit görünüm)`}</Tag>
      <Tag position={[-3.5, -1.1, 0.4]} size={0.34} color="#ffd9b0">İletken</Tag>
      <Tag position={[-1.5, -1.1, 0.4]} size={0.34} color="#e8f2ff">XLPE yalıtım</Tag>
      <Tag position={[0.7, -1.1, 0.4]} size={0.34} color="#ffe2c2">Bakır ekran</Tag>
      <Tag position={[3.3, -1.1, 0.4]} size={0.34} color="#d6dde4">Dış kılıf</Tag>
    </group>
  );
}

/* 2. Akım taşıma */
export function Akis() {
  const { v } = useGuide();
  const n = Math.max(1, Math.round(v.group));
  const r = calcAkim(v);
  const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * 1.35);
  return (
    <group>
      <SoilSlab w={20} d={8} h={1.6} />
      {xs.map((x, i) => (
        <group key={x}>
          <Cyl r={0.34} h={10} position={[0, 0.36, x]} rotation={[0, 0, Math.PI / 2]} color={SHEATH} mat={{ roughness: 0.6 }} seg={20} />
          {i === 0 && [-2.4, -1.2, 0, 1.2, 2.4].map((dx) => (
            <mesh key={dx} position={[dx, 0.36, x]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.48, 0.05, 8, 28]} />
              <meshBasicMaterial color="#ff8a4a" transparent opacity={0.75} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
      <Part k="kablo" at={[0, 1.75, 3.9]}>
        <Tag position={[0, 1.55, 3.95]} size={0.36} color="#ffe9a0">{`${n} kablo yan yana · grup katsayısı ${fmt(r.k, 2)}`}</Tag>
      </Part>
      <Part k="isi" at={[-4.6, 1.15, 2.6]}>
        <mesh position={[-4.4, 0.75, 2.7]}>
          <sphereGeometry args={[0.36, 16, 12]} />
          <meshStandardMaterial color="#ff6b3d" emissive="#ff5a2a" emissiveIntensity={0.7} roughness={0.4} />
        </mesh>
      </Part>
      <Part k="toprak" at={[5.6, 0.85, 4.3]}>
        <Tag position={[5.3, 0.75, 4.35]} size={0.36} color="#ffd9b0">{`Toprak ${v.soilT} °C`}</Tag>
      </Part>
      <Tag position={[0, 2.35, 2.2]} size={0.42} color="#c8f5c8">{`I_b = ${fmt(v.Ib, 0)} A · I_z(düzeltilmiş) = ${fmt(r.Iz, 0)} A`}</Tag>
    </group>
  );
}

/* 3. Gerilim düşümü */
export function Gerilim() {
  const { v } = useGuide();
  const r = calcGerilim(v);
  return (
    <group>
      <Box size={[2.4, 1.9, 1.8]} position={[-6.6, 1.0, 0]} color="#4b5a52" mat={{ metalness: 0.35, roughness: 0.55 }} />
      <Tag position={[-6.6, 2.35, 0]} size={0.4} color="#c8f5c8">Besleme {fmt(v.Un / 1000, 1)} kV</Tag>
      <Box size={[2.2, 1.7, 1.7]} position={[6.6, 0.9, 0]} color="#5b6b7a" mat={{ metalness: 0.45, roughness: 0.5 }} />
      <Tag position={[6.6, 2.25, 0]} size={0.4} color="#bfe3ff">{`Yük ucu ${fmt(v.Un - r.dU, 0)} V`}</Tag>
      <Part k="kaynak" at={[-6.6, 3.0, 0]} />
      <Part k="yuk" at={[6.6, 2.85, 0]} />
      <Part k="kablo" at={[0, 1.35, 0.6]}>
        <Cable pts={[[-5.4, 0.95, 0.3], [-2.4, 0.35, 0.45], [0, 0.28, 0.45], [2.4, 0.35, 0.45], [5.45, 0.95, 0.3]]} r={0.2} color={SHEATH} />
        <Cable pts={[[-5.4, 0.95, 0.3], [-2.4, 0.35, 0.45], [0, 0.28, 0.45], [2.4, 0.35, 0.45], [5.45, 0.95, 0.3]]} r={0.05} color={CU} />
      </Part>
      <group position={[0, 2.1, -0.4]}>
        <Box size={[11, 0.36, 0.12]} position={[0, 0, 0]} color="#141a20" />
        <Box size={[11 * Math.min(1, r.pct / 2), 0.22, 0.14]} position={[-5.5 + 5.5 * Math.min(1, r.pct / 2), 0, 0.02]} color={r.ok ? '#e8c547' : '#ef4444'} shadow={false} />
        <Tag position={[0, 0.55, 0.12]} size={0.38} color={r.ok ? '#ffe9a0' : '#ffd0c8'}>{`ΔU = ${fmt(r.dU, 0)} V  (%${fmt(r.pct, 2)})`}</Tag>
      </group>
      <Tag position={[0, -0.1, 3.2]} size={0.34} color="#d6dde4">{`L = ${String(v.Lkm).replace('.', ',')} km · I = ${fmt(v.Ib, 0)} A · cosφ = ${String(v.cosphi).replace('.', ',')}`}</Tag>
    </group>
  );
}

/* 4. Isıl kapasite */
export function Isil() {
  const { v } = useGuide();
  const r = calcIsil(v);
  return (
    <group>
      <SoilSlab w={20} d={8} h={1.6} />
      <Cyl r={0.42} h={11} position={[0, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} color={SHEATH} mat={{ roughness: 0.55 }} seg={24} />
      <Cyl r={0.16} h={11.05} position={[0, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} color={r.ok ? CU : '#ff5a3c'} mat={{ metalness: 0.5, roughness: 0.4, emissive: r.ok ? '#000000' : '#ff3b1f', emissiveIntensity: r.ok ? 0 : 0.8 }} seg={16} />
      {[-4, -2.5, -1, 0.5, 2, 3.5, 4.8].map((x, i) => (
        <mesh key={x} position={[x, 0.4, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.62 + i * 0.11, 0.035, 8, 30]} />
          <meshBasicMaterial color={['#6fb7ff', '#8fd0c8', '#e8c547', '#ffb45a', '#ff8a4a', '#ff6b3d', '#ff4d2e'][i]} transparent opacity={0.8} toneMapped={false} />
        </mesh>
      ))}
      <Part k="kablo" at={[3.8, 1.85, 0.8]}>
        <Tag position={[3.6, 1.6, 0.85]} size={0.36} color="#ffe9a0">{`S = ${v.S} mm² · I_k = ${String(v.Ik).replace('.', ',')} kA · t = ${String(v.t).replace('.', ',')} sn`}</Tag>
      </Part>
      <group position={[0, 2.65, 0]}>
        <Box size={[6.6, 1.25, 0.14]} position={[0, 0, -0.3]} color="#141a20" />
        <Tag position={[0, 0.22, -0.2]} size={0.36} color={r.ok ? '#c8f5c8' : '#ffd0c8'}>{`Gerekli kesit ≈ ${fmt(r.req, 0)} mm² · ${r.ok ? 'uygun' : 'yetersiz'}`}</Tag>
        <Tag position={[0, -0.25, -0.2]} size={0.3} color="#bfe3ff">{`Bu kesitle en uzun arıza süresi ≈ ${fmt(Math.min(r.tmax, 99), 2)} sn`}</Tag>
      </group>
      <Tag position={[0, -0.15, 4.2]} size={0.34} color="#d6dde4">Adiabatik ısınma: S ≥ √(I²t) / k (Cu–XLPE, k = 143)</Tag>
    </group>
  );
}

/* 5. Ekran topraklama ve şarj akımı */
export function Kilif() {
  const { v } = useGuide();
  const r = calcKilif(v);
  const both = v.bond === 'both';
  return (
    <group>
      <Cyl r={0.42} h={9} position={[0, 1.7, 0]} rotation={[0, 0, Math.PI / 2]} color={SHEATH} mat={{ roughness: 0.55 }} seg={24} />
      <Cyl r={0.36} h={7.6} position={[0.7, 1.7, 0]} rotation={[0, 0, Math.PI / 2]} color={SCREEN} mat={{ metalness: 0.7, roughness: 0.35 }} seg={24} />
      <Cyl r={0.22} h={9.1} position={[0, 1.7, 0]} rotation={[0, 0, Math.PI / 2]} color={CU} mat={{ metalness: 0.7, roughness: 0.3 }} seg={20} />
      <Part k="ekran" at={[0.8, 3.15, 0.5]}>
        <Tag position={[0.8, 2.85, 0.55]} size={0.34} color="#ffe2c2">Metal ekran (açık)</Tag>
      </Part>
      <Part k="ekranToprak" at={[-4.9, 2.85, 0.3]}>
        <Box size={[1.05, 0.32, 0.85]} position={[-4.85, 0.38, 0.25]} color={PE} mat={{ metalness: 0.1, roughness: 0.6 }} />
        <Cable pts={[[-4.2, 1.7, 0.1], [-4.5, 1.0, 0.2], [-4.75, 0.5, 0.25]]} r={0.06} color={PE} />
      </Part>
      {both && (
        <Part k="ekranToprak" at={[4.9, 2.85, 0.3]}>
          <Box size={[1.05, 0.32, 0.85]} position={[4.85, 0.38, 0.25]} color={PE} mat={{ metalness: 0.1, roughness: 0.6 }} />
          <Cable pts={[[4.2, 1.7, 0.1], [4.5, 1.0, 0.2], [4.75, 0.5, 0.25]]} r={0.06} color={PE} />
        </Part>
      )}
      <Part k="ariza" at={[3.9, 0.95, 0.9]}>
        <Tag position={[4.1, 1.05, 0.95]} size={0.32} color="#ffd0c8">Toprak arızası</Tag>
      </Part>
      {both && [-2.6, -0.9, 0.9, 2.6].map((x) => (
        <mesh key={x} position={[x, 2.28, 0.42]}>
          <sphereGeometry args={[0.11, 12, 8]} />
          <meshBasicMaterial color="#ffd54a" toneMapped={false} />
        </mesh>
      ))}
      <Tag position={[0, 3.55, 0]} size={0.42} color="#ffe9a0">{both ? 'Çift uç topraklama · dolaşım akımı yolu' : 'Tek uç topraklama · kılıf gerilimi boyla artar'}</Tag>
      <Tag position={[0, 2.65, 0]} size={0.34} color="#bfe3ff">{`Şarj akımı Ic ≈ ${fmt(r.Ic, 1)} A · Q ≈ ${fmt(r.Q, 1)} kVAr`}</Tag>
      <Tag position={[0, 0.3, 2.4]} size={0.32} color={r.ok ? '#c8f5c8' : '#ffd0c8'}>{r.ok ? 'Ekran bağlantısı uygun' : 'Uzun hat: çift uç ya da özel bağlantı gerekir'}</Tag>
    </group>
  );
}

export const MODELS = { yapi: Yapi, akis: Akis, gerilim: Gerilim, isil: Isil, kilif: Kilif };
