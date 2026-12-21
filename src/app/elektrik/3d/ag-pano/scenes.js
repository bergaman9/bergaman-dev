'use client';
import { Box, Cable, Cyl, Tag } from '../parts';
import { Part, useGuide } from '../rehber/GuidedViewer';
import { calcCurve, fmt } from './data';

const CU = '#c8753a', PHASE = '#c0392b', DARK = '#23272c';

function Panel({ w = 9 }) {
  return (
    <group>
      <Box size={[w, 5.6, 0.22]} position={[0, 2.9, -0.75]} color="#8d979f" mat={{ metalness: 0.55, roughness: 0.45 }} />
      <Box size={[w + 0.3, 0.22, 1.6]} position={[0, 5.75, 0]} color="#6d777f" mat={{ metalness: 0.55, roughness: 0.45 }} />
      <Box size={[w + 0.3, 0.2, 1.6]} position={[0, 0.1, 0]} color="#6d777f" mat={{ metalness: 0.55, roughness: 0.45 }} />
      <Box size={[w + 0.26, 5.6, 0.18]} position={[0, 2.9, -0.85]} color="#79848d" mat={{ metalness: 0.5, roughness: 0.5 }} />
      <Box size={[w - 0.5, 0.12, 0.3]} position={[0, 1.75, -0.42]} color="#b8bdc2" mat={{ metalness: 0.65, roughness: 0.35 }} />
    </group>
  );
}

function Breaker({ x, y = 1.75, w = 0.62, h = 1.25, color = '#e8e6e1', accent = '#e8c547', label, tagY = 2.75 }) {
  return (
    <group position={[x, y, 0]}>
      <Box size={[w, h, 0.75]} position={[0, 0.4, -0.08]} color={color} mat={{ roughness: 0.45 }} />
      <Box size={[w * 0.55, h * 0.34, 0.08]} position={[0, 0.55, 0.32]} color={DARK} />
      <Box size={[w * 0.62, 0.16, 0.08]} position={[0, 0.12, 0.32]} color={accent} shadow={false} />
      <Cyl r={0.08} h={0.16} position={[0, -0.25, 0.2]} rotation={[Math.PI / 2, 0, 0]} color={CU} seg={12} />
      <Cyl r={0.08} h={0.16} position={[0, 1.06, 0.2]} rotation={[Math.PI / 2, 0, 0]} color={CU} seg={12} />
      {label && <Tag position={[0, tagY - y, 0.45]} size={0.3} color="#12221a">{label}</Tag>}
    </group>
  );
}

function Busbar({ x0 = -3.8, x1 = 3.8, y = 3.35, z = -0.3 }) {
  const len = x1 - x0, c = (x0 + x1) / 2;
  return (
    <group>
      {[-0.4, 0, 0.4].map((dz) => (
        <Cyl key={dz} r={0.085} h={len} position={[c, y, z + dz]} rotation={[0, 0, Math.PI / 2]} color={CU} mat={{ metalness: 0.7, roughness: 0.3 }} seg={16} />
      ))}
    </group>
  );
}

function Spark({ x, y, z, s = 0.22 }) {
  return (
    <mesh position={[x, y, z]}>
      <octahedronGeometry args={[s, 0]} />
      <meshBasicMaterial color="#ffd54a" toneMapped={false} />
    </mesh>
  );
}

/* 1. Kısa devre akımı */
export function KisaDevre() {
  const { v } = useGuide();
  return (
    <group>
      <Panel />
      <Part k="anaKesici" at={[-3.3, 4.35, 0.3]}>
        <Breaker x={-3.3} w={1.1} h={1.65} label="Ana kesici" tagY={3.55} accent="#e8c547" />
      </Part>
      <Part k="bara" at={[0, 4.75, -0.3]}>
        <Busbar />
      </Part>
      {[-1.9, -0.3, 1.3, 2.9].map((x, i) => (
        <Part key={x} k="cikisKesici" at={[x, 4.15, 0.5]}>
          <Breaker x={x} w={0.62} h={1.25} accent={i === 2 ? '#c0392b' : '#e8c547'} label={`C${i + 1}`} tagY={3.2} />
        </Part>
      ))}
      <Cable pts={[[-3.3, 3.55, -0.2], [-3.3, 3.35, -0.3]]} r={0.06} color={CU} />
      {[-1.9, -0.3, 1.3, 2.9].map((x) => <Cable key={x} pts={[[x, 3.35, -0.3], [x, 2.75, -0.25]]} r={0.05} color={CU} />)}
      <Part k="kablo" at={[1.3, 0.3, 0.7]}>
        <Cable pts={[[1.3, 1.72, 0.2], [1.3, 0.5, 0.35], [1.9, 0.28, 0.7]]} r={0.08} color={PHASE} />
        <Spark x={2.0} y={0.35} z={0.75} />
      </Part>
      <Part k="ariza" at={[2.6, 1.25, 0.75]}>
        <Tag position={[2.65, 1.05, 0.75]} size={0.34} color="#ffd0c8">Kısa devre</Tag>
      </Part>
      <Tag position={[-3.3, 0.55, 0.35]} size={0.36} color="#ffe9a0">{`Ik ≈ ${fmt(v.Ik, 1)} kA · ip ≈ ${fmt(v.ip, 1)} kA`}</Tag>
      <Tag position={[0, 5.25, 0.4]} size={0.42} color="#c8f5c8">AG dağıtım panosu</Tag>
    </group>
  );
}

/* 2. MCB eğrileri */
function CurveLine({ pts, color }) {
  return (
    <group>
      {pts.slice(0, -1).map(([x1, y1, z1], i) => {
        const [x2, y2, z2] = pts[i + 1];
        const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
        return <Box key={i} size={[len, 0.06, 0.04]} position={[(x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2]} rotation={[0, 0, Math.atan2(dy, dx)]} color={color} shadow={false} />;
      })}
    </group>
  );
}
export function Egri() {
  const { v } = useGuide();
  const curve = v.curve, r = calcCurve({ In: v.In, curve: v.curve, If: v.If });
  return (
    <group>
      <group position={[-3.7, 0, 0]}>
        <Box size={[2.4, 4.2, 0.22]} position={[0, 2.4, -0.7]} color="#8d979f" mat={{ metalness: 0.55, roughness: 0.45 }} />
        <Box size={[2.7, 0.2, 1.3]} position={[0, 4.6, 0]} color="#6d777f" />
        <Box size={[2.7, 0.2, 1.3]} position={[0, 0.1, 0]} color="#6d777f" />
        <Breaker x={0} y={1.55} w={1.35} h={2.05} label={`${curve}${v.In}`} tagY={1.62} accent="#e8c547" />
        <Cable pts={[[-1.6, 3.7, -0.2], [-0.5, 3.35, -0.2], [-0.3, 2.9, 0.1]]} r={0.07} color={CU} />
        <Cable pts={[[1.6, 3.7, -0.2], [0.5, 3.35, -0.2], [0.3, 2.9, 0.1]]} r={0.07} color={CU} />
      </group>
      <Part k="egri" at={[-0.6, 5.05, 0.4]}>
        <group position={[-0.6, 2.5, 0]}>
          <Box size={[5.2, 4, 0.16]} position={[0, 0, 0]} color="#141a20" />
          <Box size={[4.5, 0.05, 0.06]} position={[0.2, -1.45, 0.14]} color="#8b97a2" shadow={false} />
          <Box size={[0.05, 3.2, 0.06]} position={[-1.85, 0.05, 0.14]} color="#8b97a2" shadow={false} />
          {[['B', '#6fb7ff', 0.15], ['C', '#e8c547', 0.85], ['D', '#ff7b5e', 1.55]].map(([n, col, x]) => (
            <group key={n}>
              <CurveLine color={col} pts={[[x, 1.45, 0.18], [x, 0.6, 0.18], [x + 0.15, 0.15, 0.18], [x + 0.35, -0.25, 0.18], [x + 0.55, -1.55, 0.18]]} />
              <Tag position={[x + 0.38, 1.68, 0.22]} size={0.34} color={col}>{n}</Tag>
            </group>
          ))}
          <Box size={[0.08, 0.08, 0.08]} position={[2.05, 0.8, 0.2]} color="#ff3b30" shadow={false} />
          <Tag position={[-0.45, 1.75, 0.2]} size={0.3} color="#bfe3ff">t</Tag>
          <Tag position={[2.1, -1.68, 0.2]} size={0.3} color="#bfe3ff">I</Tag>
        </group>
      </Part>
      <Tag position={[0.2, 0.12, 0.5]} size={0.42} color="#ffe9a0">{`Ia = ${fmt(r.Ia, 0)} A · If = ${fmt(v.If, 0)} A`}</Tag>
    </group>
  );
}

/* 3. Seçicilik */
export function Secicilik() {
  const { v } = useGuide();
  const feeder = [[2.0, 1.7, 0.2], [2.8, 1.2, 0.45], [3.6, 0.6, 0.65], [4.3, 0.28, 0.85]];
  return (
    <group>
      <Panel />
      <Part k="mccb" at={[-2.9, 4.45, 0.35]}>
        <Breaker x={-2.9} w={1.5} h={2.05} label={`MCCB ${v.InUp} A`} tagY={3.35} accent="#e8c547" />
      </Part>
      <Busbar x0={-3.6} x1={3.5} y={3.35} />
      <Part k="cikisKesici" at={[1.1, 4.3, 0.5]}>
        <Breaker x={1.1} w={0.8} h={1.45} label={`MCB ${v.InDn} A`} tagY={3.22} accent="#6fb7ff" />
      </Part>
      <Cable pts={[[-2.9, 3.55, -0.2], [-2.9, 3.35, -0.3]]} r={0.06} color={CU} />
      <Cable pts={[[1.1, 3.35, -0.3], [1.1, 2.75, -0.25]]} r={0.05} color={CU} />
      <Part k="kablo" at={[3.2, 0.35, 0.7]}>
        <Cable pts={feeder} r={0.07} color={PHASE} />
        <Spark x={4.35} y={0.4} z={0.9} />
        <Tag position={[3.9, 1.15, 0.9]} size={0.34} color="#ffd0c8">Çıkış arızası</Tag>
      </Part>
      <Tag position={[-2.9, 0.55, 0.3]} size={0.36} color="#c8f5c8">{`Ana ${v.InUp} A`}</Tag>
      <Tag position={[1.35, 0.55, 0.3]} size={0.36} color="#ffe9a0">{`Çıkış ${v.InDn} A (C eğrisi Ia = ${fmt(v.InDn * 10, 0)} A)`}</Tag>
      <Tag position={[0, 5.25, 0.4]} size={0.42} color="#c8f5c8">Kademeli dağıtım</Tag>
    </group>
  );
}

/* 4. Kaskad */
export function Kaskad() {
  const { v } = useGuide();
  const wave = [[-2.4, 1.8, 0.5], [-1.6, 2.3, 0.5], [-0.8, 1.5, 0.5], [0, 2.2, 0.5], [0.8, 1.7, 0.5], [1.6, 2.0, 0.5], [2.4, 1.85, 0.5]];
  return (
    <group>
      <Panel />
      <Part k="sinirlama" at={[-2.7, 4.45, 0.3]}>
        <group position={[-2.7, 0, 0]}>
          <Breaker x={0} w={1.6} h={2.1} color="#dfe7ee" label="Sınırlayıcı MCCB" tagY={3.35} accent="#ff7b5e" />
        </group>
      </Part>
      <Busbar x0={-3.6} x1={3.5} y={3.35} />
      {[-0.6, 0.6, 2.0].map((x, i) => (
        <Part key={x} k="cikisKesici" at={[x, 4.2, 0.5]}>
          <Breaker x={x} w={0.7} h={1.4} label={`MCB ${i + 1}`} tagY={3.15} accent="#6fb7ff" />
        </Part>
      ))}
      <Cable pts={[[-2.7, 3.55, -0.2], [-2.7, 3.35, -0.3]]} r={0.06} color={CU} />
      {[-0.6, 0.6, 2.0].map((x) => <Cable key={x} pts={[[x, 3.35, -0.3], [x, 2.75, -0.25]]} r={0.05} color={CU} />)}
      <group position={[0.6, 1.2, 0.9]}>
        {wave.slice(0, -1).map(([x1, y1], i) => {
          const [x2, y2] = wave[i + 1];
          return <Cyl key={i} r={0.045} h={Math.hypot(x2 - x1, y2 - y1)} position={[(x1 + x2) / 2 - 0.6, (y1 + y2) / 2 - 1.2, 0]} rotation={[0, 0, Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2]} color="#e8c547" seg={8} />;
        })}
        <Tag position={[-0.6, 0.4, 0.1]} size={0.32} color="#ffe9a0">sınırlanmış I²t</Tag>
      </group>
      <Tag position={[0, 5.25, 0.4]} size={0.42} color="#c8f5c8">{`Baradaki Ik ≈ ${fmt(v.Ik, 1)} kA · kombinasyon sınırı ${fmt(v.Klimit, 0)} kA`}</Tag>
    </group>
  );
}

/* 5. KAR seçiciliği */
export function Kar() {
  const { v } = useGuide();
  const subPts = [[1.2, 2.25, 0.2], [1.2, 1.2, 0.5], [2.1, 0.5, 0.75], [2.9, 0.25, 0.9]];
  return (
    <group>
      <Panel w={8} />
      <group position={[-2.4, 0, 0]}>
        <Box size={[2.4, 1.8, 0.62]} position={[0, 3.05, 0.02]} color="#dfe7ee" mat={{ roughness: 0.45 }} />
        <Box size={[1.1, 0.42, 0.08]} position={[0, 3.35, 0.35]} color="#23272c" />
        <Box size={[1.4, 0.18, 0.08]} position={[0, 2.72, 0.35]} color={v.mainType === 'S' ? '#e8c547' : '#c0392b'} shadow={false} />
        <Tag position={[0, 2.35, 0.42]} size={0.3} color="#12221a">{`${v.mainRm} mA ${v.mainType}`}</Tag>
        <mesh position={[0, 3.05, -0.25]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.62, 0.16, 14, 36]} />
          <meshStandardMaterial color="#39434d" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
      <group position={[1.2, 0, 0]}>
        <Box size={[1.5, 1.5, 0.62]} position={[0, 3.05, 0.02]} color="#dfe7ee" mat={{ roughness: 0.45 }} />
        <Box size={[0.8, 0.38, 0.08]} position={[0, 3.3, 0.35]} color="#23272c" />
        <Box size={[0.95, 0.16, 0.08]} position={[0, 2.72, 0.35]} color="#6fb7ff" shadow={false} />
        <Tag position={[0, 2.38, 0.42]} size={0.3} color="#12221a">{`${v.sub} mA`}</Tag>
        <mesh position={[0, 3.05, -0.25]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.5, 0.14, 14, 36]} />
          <meshStandardMaterial color="#39434d" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
      <Busbar x0={-3.4} x1={3.4} y={4.35} />
      <Cable pts={[[-2.4, 4.1, -0.2], [-2.4, 4.35, -0.3]]} r={0.06} color={CU} />
      <Cable pts={[[1.2, 4.35, -0.3], [1.2, 4.15, -0.2]]} r={0.06} color={CU} />
      <Part k="kablo" at={[2.5, 0.2, 0.85]}>
        <Cable pts={subPts} r={0.07} color={PHASE} />
        <Spark x={2.95} y={0.35} z={0.95} s={0.18} />
      </Part>
      <Tag position={[-2.4, 5.05, 0.35]} size={0.34} color="#c8f5c8">Ana koruma (yangın)</Tag>
      <Tag position={[1.2, 5.05, 0.35]} size={0.34} color="#bfe3ff">Çıkış koruması (kişi)</Tag>
      <Tag position={[2.7, 1.35, 0.9]} size={0.32} color="#ffd0c8">30 mA kaçak</Tag>
    </group>
  );
}

export const MODELS = { 'kisa-devre': KisaDevre, egri: Egri, secicilik: Secicilik, kaskad: Kaskad, kar: Kar };
