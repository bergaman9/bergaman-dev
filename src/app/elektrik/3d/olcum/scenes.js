'use client';
import { Box, Cable, Cyl, Tag } from '../parts';
import { Part, useGuide } from '../rehber/GuidedViewer';
import { calcDongu, calcWenner, fmt } from './data';

const CU = '#c8753a', PE = '#7ac74f', PHASE = '#c0392b', NEUTRAL = '#3498db', DARK = '#23272c';

function SoilSlab({ w = 20, d = 8, h = 1.5 }) {
  return (
    <group>
      <Box size={[w, h, d]} position={[0, -h / 2 + 0.03, 0]} color="#6b5138" mat={{ roughness: 1 }} />
      {[0.45, 0.9, 1.3].map((y, i) => (
        <Box key={i} size={[w - 0.02, 0.035, 0.02]} position={[0, -y + 0.03, d / 2 + 0.012]} color="#8a6b47" shadow={false} />
      ))}
    </group>
  );
}

function Stake({ x, z = 3.4, top = 0.62, len = 1.1, color = CU, name, tagColor = '#ffe9a0', nameY = 1.55 }) {
  return (
    <group>
      <Cyl r={0.055} h={top + len} position={[x, top - (top + len) / 2, z]} color={color} mat={{ metalness: 0.7, roughness: 0.3 }} seg={10} />
      <Box size={[0.22, 0.15, 0.22]} position={[x, top + 0.02, z]} color="#8d949a" mat={{ metalness: 0.6, roughness: 0.4 }} />
      {name && <Tag position={[x, nameY, z]} size={0.34} color={tagColor}>{name}</Tag>}
    </group>
  );
}

function Tester({ position = [-7.2, 0.03, 2.8], label = 'Ölçüm cihazı', color = '#2f6b4f', readout }) {
  return (
    <group position={position}>
      <Box size={[2.2, 1.35, 1.25]} position={[0, 0.68, 0]} color={color} mat={{ metalness: 0.3, roughness: 0.5 }} />
      <Box size={[1.45, 0.68, 0.06]} position={[0, 0.98, 0.66]} color="#bfe8d8" mat={{ emissive: '#7fd8b8', emissiveIntensity: 0.55 }} shadow={false} />
      {readout && <Tag position={[0, 0.98, 0.72]} size={0.26} color="#123527">{readout}</Tag>}
      {[-0.6, -0.2, 0.2, 0.6].map((x) => (
        <Cyl key={x} r={0.08} h={0.12} position={[x, 0.38, 0.66]} rotation={[Math.PI / 2, 0, 0]} color="#23272c" seg={12} />
      ))}
      <Tag position={[0, 1.75, 0.1]} size={0.36} color="#c8f5c8">{label}</Tag>
    </group>
  );
}

/* 1. Wenner */
export function Wenner() {
  const { v } = useGuide();
  const r = calcWenner(v);
  const xs = [-3.6, -1.2, 1.2, 3.6];
  const names = ['P1 (akım)', 'P2 (gerilim)', 'P3 (gerilim)', 'P4 (akım)'];
  const testX = -7.1;
  return (
    <group>
      <SoilSlab w={19} d={8} h={1.6} />
      <Part k="toprak" at={[0, 0.55, 5.6]} />
      <Part k="cihaz" at={[-7.1, 2.05, 2.9]}>
        <Tester position={[testX, 0.02, 2.7]} readout={`ρ ≈ ${fmt(r.rho, 0)} Ωm`} />
      </Part>
      <Part k="cubuk" at={[3.6, 1.75, 3.4]}>
        {xs.map((x, i) => <Stake key={x} x={x} z={3.4} color={i === 0 || i === 3 ? PHASE : '#8d949a'} name={names[i]} />)}
      </Part>
      <Cable pts={[[testX + 1.1, 0.55, 3.0], [-5.4, 0.4, 3.25], [-3.65, 0.62, 3.4]]} r={0.04} color={PHASE} />
      <Cable pts={[[testX + 1.1, 0.5, 2.7], [-5.6, 0.3, 2.9], [-1.2, 0.6, 3.4]]} r={0.04} color="#e8c547" />
      <Cable pts={[[testX + 1.1, 0.6, 3.2], [-4.0, 0.55, 3.9], [1.2, 0.38, 3.9], [1.25, 0.62, 3.4]]} r={0.04} color="#3498db" />
      <Cable pts={[[testX + 1.1, 0.45, 2.4], [-3.6, 0.25, 2.2], [3.6, 0.55, 3.4]]} r={0.04} color="#e8c547" />
      <Box size={[2.4, 0.05, 0.05]} position={[0, 0.14, 4.2]} color="#ff5a4a" shadow={false} />
      <Tag position={[0, 0.62, 4.2]} size={0.36} color="#ffd0c8">{`a = ${String(v.aWen).replace('.', ',')} m · R = ${String(v.Rw).replace('.', ',')} Ω`}</Tag>
    </group>
  );
}

/* 2. Düşüm yöntemi */
export function Dusum() {
  const { v } = useGuide();
  const D = 14, xE = -6.6, xC = 6.9, xP = xE + D * v.sPos;
  const pts = [];
  for (let i = 0; i <= 40; i++) { const s = i / 40; pts.push([xE + D * s, 0.28 + 1.6 * (1 + 0.5 * Math.tanh((0.62 - s) * 4))]); }
  return (
    <group>
      <SoilSlab w={20} d={8} h={1.6} />
      <Part k="elektrot" at={[xE, 2.05, 3.2]}>
        <Stake x={xE} z={3.2} color={CU} name="Test elektrodu (E)" />
        <Cable pts={[[xE, 0.7, 2.9], [xE - 1.2, 0.55, 1.9], [xE - 2.2, 0.65, 1.1]]} r={0.045} color={CU} />
      </Part>
      <Part k="cihaz" at={[-7.6, 2.15, 1.1]}>
        <Tester position={[-7.8, 0.02, 0.9]} readout="R = ?" />
      </Part>
      <Part k="akimCubugu" at={[xC, 1.9, 3.2]}>
        <Stake x={xC} z={3.2} color={PHASE} name="Akım çubuğu (C)" />
        <Cable pts={[[-6.7, 0.55, 1.3], [0, 0.35, 4.0], [xC, 0.6, 3.25]]} r={0.04} color={PHASE} />
      </Part>
      <Part k="gerilimCubugu" at={[xP, 2.05, 3.3]}>
        <Stake x={xP} z={3.3} color="#3498db" name={`Gerilim çubuğu (P, %${Math.round(v.sPos * 100)})`} tagColor="#bfe3ff" />
        <Cable pts={[[-6.7, 0.6, 1.0], [xP - 1.5, 0.3, 2.7], [xP, 0.62, 3.3]]} r={0.04} color="#3498db" />
      </Part>
      <group position={[0, 0.15, 5.35]}>
        <Box size={[14.4, 0.03, 0.03]} position={[0, 0, 0]} color="#6b7a86" shadow={false} />
        {pts.slice(0, -1).map(([x1, y1], i) => {
          const [x2, y2] = pts[i + 1];
          return <Cyl key={i} r={0.045} h={Math.hypot(x2 - x1, y2 - y1)} position={[(x1 + x2) / 2, (y1 + y2) / 2 - 1.15, 0]} rotation={[0, 0, Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2]} color="#e8c547" seg={8} />;
        })}
        <Box size={[0.09, 1.2, 0.09]} position={[xP, 0.6, 0]} color="#3498db" shadow={false} />
        <Tag position={[xE + D * 0.62, 0.98, 0]} size={0.32} color="#c8f5c8">düz bölge ≈ %62</Tag>
        <Tag position={[0, -0.22, 0.2]} size={0.3} color="#bfe3ff">Gerilim çubuğu konumu →</Tag>
      </group>
      <Tag position={[xP, 3.55, 3.3]} size={0.36} color={v.sPos >= 0.52 && v.sPos <= 0.72 ? '#c8f5c8' : '#ffd0c8'}>{`Hata ≈ %${fmt((1 + 0.5 * Math.tanh((0.62 - v.sPos) * 4) - 1) * 100, 0)}`}</Tag>
    </group>
  );
}

/* 3. Döngü empedansı */
export function Dongu() {
  const { v } = useGuide();
  const r = calcDongu(v);
  return (
    <group>
      <Box size={[7.2, 4.6, 0.3]} position={[0, 2.45, -0.75]} color="#cfc9bd" mat={{ roughness: 0.85 }} />
      <Box size={[7.6, 0.18, 1.4]} position={[0, 0.09, 0.05]} color="#9a958c" />
      <Part k="priz" at={[0.2, 2.45, 0.45]}>
        <Box size={[1.4, 1.4, 0.14]} position={[0.2, 1.5, -0.54]} color="#f4f1ea" mat={{ roughness: 0.4 }} />
        <Cyl r={0.12} h={0.1} position={[-0.05, 1.65, -0.45]} rotation={[Math.PI / 2, 0, 0]} color={DARK} seg={12} />
        <Cyl r={0.12} h={0.1} position={[0.45, 1.65, -0.45]} rotation={[Math.PI / 2, 0, 0]} color={DARK} seg={12} />
        <Cyl r={0.1} h={0.1} position={[0.2, 1.28, -0.45]} rotation={[Math.PI / 2, 0, 0]} color={PE} seg={12} />
      </Part>
      <Part k="hat" at={[-2.8, 3.55, 0.3]}>
        <Cable pts={[[-3.4, 4.2, -0.55], [-2.5, 2.8, -0.55], [-2.2, 1.65, -0.55], [-0.05, 1.65, -0.42]]} r={0.055} color={PHASE} />
        <Cable pts={[[-3.4, 4.1, -0.55], [-2.7, 2.5, -0.55], [-2.5, 1.28, -0.55], [0.2, 1.28, -0.42]]} r={0.055} color={PE} />
        <Cable pts={[[-3.4, 4.0, -0.55], [-2.9, 2.4, -0.55], [-2.7, 1.65, -0.55], [0.45, 1.65, -0.42]]} r={0.055} color={NEUTRAL} />
      </Part>
      <Part k="donguCihaz" at={[2.5, 2.25, 0.85]}>
        <group position={[2.35, 0.1, 0.35]}>
          <Box size={[2, 2.7, 1]} position={[0, 1.35, 0]} color="#2f6b4f" mat={{ metalness: 0.3, roughness: 0.5 }} />
          <Box size={[1.4, 0.8, 0.06]} position={[0, 2.2, 0.53]} color="#bfe8d8" mat={{ emissive: '#7fd8b8', emissiveIntensity: 0.55 }} shadow={false} />
          <Tag position={[0, 2.2, 0.6]} size={0.27} color="#123527">{`Zs = ${fmt(r.Zs, 2)} Ω`}</Tag>
          {[-0.45, 0, 0.45].map((dx) => (
            <mesh key={dx} position={[dx, 1.55, 0.53]}>
              <sphereGeometry args={[0.1, 12, 10]} />
              <meshBasicMaterial color={dx === 0 ? '#e8c547' : '#34d399'} toneMapped={false} />
            </mesh>
          ))}
          <Cable pts={[[0, 1.0, 0.1], [-0.7, 0.55, -0.2], [-1.6, 0.6, -0.35], [-2.1, 1.1, -0.5]]} r={0.04} color={DARK} />
        </group>
      </Part>
      <Tag position={[0.2, 4.55, -0.5]} size={0.44} color="#ffe9a0">Duvardaki prizden ölçüm</Tag>
      <Tag position={[-2.55, 4.75, -0.4]} size={0.34} color="#ffb3ab">L</Tag>
      <Tag position={[-2.85, 4.55, -0.4]} size={0.34} color="#bfe3ff">N</Tag>
      <Tag position={[-3.1, 4.35, -0.4]} size={0.34} color="#c8f5c8">PE</Tag>
      <Tag position={[2.5, 0.5, 0.85]} size={0.34} color="#c8f5c8">{`Değerlendirme: Zs ${r.ok ? 'uygun' : 'yüksek'}`}</Tag>
    </group>
  );
}

/* 4. RCD testleri */
export function Rcd() {
  const { v } = useGuide();
  return (
    <group>
      <Box size={[7.4, 4.4, 0.3]} position={[0, 2.35, -0.75]} color="#79848d" mat={{ metalness: 0.55, roughness: 0.45 }} />
      <Box size={[6.8, 0.14, 0.4]} position={[0, 1.7, -0.42]} color="#b8bdc2" mat={{ metalness: 0.65, roughness: 0.35 }} />
      <Part k="karCihaz" at={[-2.1, 3.65, 0.5]}>
        <group position={[-2.1, 0, 0]}>
          <Box size={[1.8, 2.0, 0.8]} position={[0, 2.72, -0.05]} color="#dfe7ee" mat={{ roughness: 0.45 }} />
          <Box size={[0.95, 0.5, 0.08]} position={[0, 2.95, 0.38]} color={DARK} />
          <Box size={[1.05, 0.2, 0.08]} position={[0, 2.3, 0.38]} color="#e8c547" shadow={false} />
          <Tag position={[0, 2.56, 0.45]} size={0.28} color="#12221a">{`${v.Idn} mA`}</Tag>
        </group>
      </Part>
      <Part k="toroid" at={[-0.55, 2.7, 0.35]}>
        <mesh position={[-0.55, 2.72, -0.35]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.62, 0.17, 14, 36]} />
          <meshStandardMaterial color="#39434d" metalness={0.5} roughness={0.4} />
        </mesh>
      </Part>
      <Cable pts={[[-1.2, 2.72, -0.35], [-0.55, 2.72, -0.35], [0.2, 2.72, -0.2]]} r={0.06} color={PHASE} />
      <Cable pts={[[-1.2, 2.25, -0.35], [-0.55, 2.25, -0.35], [0.2, 2.25, -0.2]]} r={0.06} color={NEUTRAL} />
      <Part k="testCihazi" at={[2.3, 2.05, 0.85]}>
        <group position={[2.3, 0.1, 0.3]}>
          <Box size={[2.1, 2.8, 1.05]} position={[0, 1.35, 0]} color="#2f6b4f" mat={{ metalness: 0.3, roughness: 0.5 }} />
          <Box size={[1.55, 0.85, 0.06]} position={[0, 2.2, 0.56]} color="#bfe8d8" mat={{ emissive: '#7fd8b8', emissiveIntensity: 0.55 }} shadow={false} />
          <Tag position={[0, 2.2, 0.63]} size={0.26} color="#123527">{`t = ${fmt(v.t1, 0)} ms`}</Tag>
          <Cyl r={0.28} h={0.12} position={[0, 1.28, 0.6]} rotation={[Math.PI / 2, 0, 0]} color="#e8c547" mat={{ roughness: 0.4 }} seg={18} />
          <Cyl r={0.17} h={0.14} position={[0, 1.28, 0.64]} rotation={[Math.PI / 2, 0, 0]} color={DARK} seg={16} />
          <Cable pts={[[-0.9, 1.0, 0.1], [-1.7, 0.5, -0.25], [-2.4, 0.9, -0.45]]} r={0.045} color={DARK} />
        </group>
      </Part>
      <Tag position={[0, 4.4, -0.4]} size={0.42} color="#ffe9a0">RCD test prizi</Tag>
      <Tag position={[2.35, 0.75, 0.75]} size={0.34} color={v.t1 <= 300 ? '#c8f5c8' : '#ffd0c8'}>{`1× : ${fmt(v.t1, 0)} ms (≤ 300)`}</Tag>
      <Tag position={[2.35, 0.42, 0.75]} size={0.34} color={v.t5 <= 40 ? '#c8f5c8' : '#ffd0c8'}>{`5× : ${fmt(v.t5, 0)} ms (≤ 40)`}</Tag>
    </group>
  );
}

/* 5. Saha raporu */
export function Rapor() {
  const { v } = useGuide();
  const d = calcDongu(v);
  const rho = 2 * Math.PI * v.aWen * v.Rw;
  const rows = [
    [`ρ = ${fmt(rho, 0)} Ωm`, 3.45, rho <= 500],
    [`Rg = ${String(v.RgMeas).replace('.', ',')} Ω`, 2.9, v.RgMeas <= 10],
    [`Zs = ${fmt(d.Zs, 2)} Ω`, 2.35, d.ok],
    [`RCD 1× = ${fmt(v.t1, 0)} ms`, 1.8, v.t1 <= 300],
    [`RCD 5× = ${fmt(v.t5, 0)} ms`, 1.25, v.t5 <= 40],
    [`0,5× = ${fmt(v.halfLeak, 0)} mA açmadı`, 0.7, v.halfLeak < v.Idn],
  ];
  return (
    <group>
      <Box size={[8.2, 5.2, 0.4]} position={[0, 2.75, -0.6]} color="#2b3138" mat={{ metalness: 0.35, roughness: 0.5 }} />
      <Box size={[7.3, 4.4, 0.08]} position={[0, 2.8, -0.36]} color="#f2efe8" mat={{ roughness: 0.75 }} />
      <Tag position={[-0.4, 4.55, -0.25]} size={0.44} color="#12221a">ÖLÇÜM TUTANAĞI</Tag>
      {rows.map(([txt, y, ok]) => (
        <group key={txt}>
          <Tag position={[-0.15, y + 0.25, -0.22]} size={0.4} color="#12221a">{txt}</Tag>
          <mesh position={[3.1, y + 0.25, -0.22]}>
            <sphereGeometry args={[0.15, 12, 10]} />
            <meshBasicMaterial color={ok ? '#22c55e' : '#ef4444'} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <Part k="rapor" at={[0, 5.85, -0.3]} />
    </group>
  );
}

export const MODELS = { wenner: Wenner, dusum: Dusum, dongu: Dongu, rcd: Rcd, rapor: Rapor };
