'use client';
import { Box, Cable, Cyl, Tag } from '../parts';
import { Flow, Part, Person, SoilSlab, Spark } from './parts';
import { useYg } from './store';

const PE = '#7ac74f', PHASE = '#c0392b', CU = '#c8753a';

/** Metal-clad hücre: önü açık gövde, bara/kesici/CT/ayırıcı/toprak bölmeleri. */
function Cell({ earthClosed = true, doorAjar = false }) {
  return (
    <group>
      <Box size={[4.3, 5, 0.18]} position={[0, 2.5, -0.95]} color="#8d979f" mat={{ metalness: 0.55, roughness: 0.45 }} />
      <Box size={[0.18, 5, 2]} position={[-2.15, 2.5, 0]} color="#9aa5ad" mat={{ metalness: 0.55, roughness: 0.45 }} />
      <Box size={[0.18, 5, 2]} position={[2.15, 2.5, 0]} color="#9aa5ad" mat={{ metalness: 0.55, roughness: 0.45 }} />
      <Box size={[4.5, 0.22, 2.2]} position={[0, 5.05, 0]} color="#6d777f" mat={{ metalness: 0.55, roughness: 0.45 }} />
      <Box size={[4.5, 0.28, 2.2]} position={[0, 0.14, 0]} color="#6d777f" mat={{ metalness: 0.55, roughness: 0.45 }} />
      <Box size={[4.1, 0.12, 1.9]} position={[0, 3.65, -0.05]} color="#4c565f" />
      <Box size={[4.1, 0.12, 1.9]} position={[0, 1.55, -0.05]} color="#4c565f" />

      <Part k="bara" at={[0, 5.35, 0.4]}>
        <group>
          {[-0.55, 0, 0.55].map((z) => (
            <Cyl key={z} r={0.09} h={3.7} position={[0, 4.45, z]} rotation={[0, 0, Math.PI / 2]} color={CU} mat={{ metalness: 0.7, roughness: 0.3 }} seg={16} />
          ))}
        </group>
      </Part>

      <Part k="kesici" at={[-1.15, 2.9, 0.85]}>
        <group>
          <Box size={[1.9, 1.45, 1.55]} position={[-0.55, 2.6, -0.15]} color="#37505c" mat={{ metalness: 0.45, roughness: 0.45 }} />
          <Box size={[1.6, 1.15, 0.08]} position={[-0.55, 2.6, 0.68]} color="#22282e" />
          <mesh position={[-1.05, 2.95, 0.75]}>
            <sphereGeometry args={[0.09, 12, 10]} />
            <meshBasicMaterial color="#34d399" toneMapped={false} />
          </mesh>
          <mesh position={[-0.72, 2.95, 0.75]}>
            <sphereGeometry args={[0.09, 12, 10]} />
            <meshBasicMaterial color="#5b636b" toneMapped={false} />
          </mesh>
          <Box size={[0.55, 0.18, 0.1]} position={[-1.05, 2.65, 0.75]} color="#e8c547" shadow={false} />
        </group>
      </Part>

      <Part k="akimTrafosu" at={[1.35, 3.65, 0.6]}>
        <group>
          <Cyl r={0.07} h={1.3} position={[1.25, 3.95, 0.3]} color={PHASE} seg={12} />
          <mesh position={[1.25, 3.35, 0.3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.42, 0.16, 14, 32]} />
            <meshStandardMaterial color="#39434d" metalness={0.5} roughness={0.4} />
          </mesh>
        </group>
      </Part>

      <Part k="ayirici" at={[-1.55, 4.15, 0.7]}>
        <group>
          {[3.2, 3.45, 3.7].map((y) => (
            <Cyl key={y} r={0.16} h={0.14} position={[-1.25, y, 0.3]} color="#e8e2d4" seg={16} />
          ))}
          <Box size={[0.1, 1.15, 0.05]} position={[-1.02, 3.95, 0.38]} rotation={[0, 0, -0.55]} color={CU} />
        </group>
      </Part>

      <Part k="kablo" at={[0, 1.25, 0.95]}>
        <group>
          <Box size={[4.05, 1.25, 1.75]} position={[0, 0.92, -0.08]} color="#79848d" mat={{ metalness: 0.5, roughness: 0.5 }} />
          {[-1.2, 0, 1.2].map((x) => (
            <Cyl key={x} r={0.14} h={0.4} position={[x, 0.32, 0.55]} color="#23272c" seg={14} />
          ))}
        </group>
      </Part>

      <Part k="toprakAnahtar" at={[1.55, 0.95, 1.05]}>
        <group>
          <Box size={[2.7, 0.18, 0.16]} position={[0.5, 0.48, 0.8]} color={PE} />
          <Box size={[0.1, 1.05, 0.05]} position={[1.45, 0.85, 0.85]} rotation={[0, 0, earthClosed ? -0.12 : -1.05]} color={CU} />
          <Cable pts={[[1.45, 1.5, 0.55], [1.45, 1.0, 0.8]]} r={0.045} color={PE} />
        </group>
      </Part>

      {doorAjar && (
        <Part k="hucre" at={[3.35, 4.4, 1.5]}>
          <group>
            <Box size={[2.1, 4.6, 0.08]} position={[3.05, 2.5, 1.25]} rotation={[0, -0.55, 0]} color="#a7b0b8" mat={{ metalness: 0.55, roughness: 0.45 }} />
            <Box size={[0.12, 0.5, 0.12]} position={[3.85, 2.5, 1.85]} rotation={[0, -0.55, 0]} color="#23272c" />
          </group>
        </Part>
      )}
    </group>
  );
}

/* ---------- 1. YG hücresi ---------- */
export function Hucre() {
  const feedPts = [[-6.5, 4.45, 0], [-4, 4.45, 0.2], [-1.8, 4.45, 0.3]];
  return (
    <group>
      <Cell />
      <Cable pts={feedPts} r={0.06} color={PHASE} />
      <Flow pts={feedPts} color="#ff8a6a" count={3} />
      <Tag position={[-4.6, 5.25, 0.2]} size={0.42} color="#ffb3ab">Şebeke girişi</Tag>
      <Tag position={[0, 5.85, 0]} size={0.5} color="#ffe9a0">36 kV metal-clad hücre</Tag>
    </group>
  );
}

/* ---------- 2. Kilitleme ve bakım ---------- */
export function Kilitleme() {
  return (
    <group>
      <Cell earthClosed doorAjar />
      <Tag position={[-1.5, 5.55, 0.6]} size={0.42} color="#c8f5c8">Kesici açık</Tag>
      <Tag position={[1.9, 5.55, 0.9]} size={0.42} color="#c8f5c8">Toprak kapalı</Tag>
      <Tag position={[3.6, 1.35, 1.9]} size={0.4} color="#bfe8ff">Kapak şimdi açılabilir</Tag>
    </group>
  );
}

/* ---------- 3. Topraklama ızgarası ---------- */
function GridLines({ y = 0.1, w = 17, d = 12 }) {
  const xs = [-8, -4, 0, 4, 8], zs = [-5.25, -3.5, -1.75, 0, 1.75, 3.5, 5.25];
  return (
    <group>
      {xs.map((x) => <Box key={`x${x}`} size={[0.1, 0.08, d]} position={[x, y, 0]} color={CU} shadow={false} />)}
      {zs.map((z) => <Box key={`z${z}`} size={[w, 0.08, 0.1]} position={[0, y, z]} color={CU} shadow={false} />)}
    </group>
  );
}
export function Izgara() {
  return (
    <group>
      <SoilSlab w={19} d={14} h={1.5} />
      <Part k="izgara" at={[0, 1.15, 5.6]}>
        <GridLines y={0.1} />
      </Part>
      <Box size={[7.5, 0.3, 5.5]} position={[-2, 0.18, -1.5]} color="#b8b4ac" mat={{ roughness: 0.95 }} />
      <Box size={[2.2, 1.9, 1.6]} position={[-6.5, 1.1, -4.5]} color="#4b5a52" mat={{ metalness: 0.35, roughness: 0.55 }} />
      <Tag position={[-6.5, 2.55, -4.5]} size={0.4} color="#c8f5c8">Trafo</Tag>
      <Part k="cubuklar" at={[7.6, 1.0, 6.4]}>
        <group>
          {[[-8, 6.3], [8, 6.3], [-8, -6.3], [8, -6.3], [0, 6.3]].map(([x, z], i) => (
            <group key={i}>
              <Cyl r={0.06} h={1.5} position={[x, -0.25, z]} color={CU} mat={{ metalness: 0.7, roughness: 0.3 }} seg={10} />
              <Box size={[0.2, 0.16, 0.2]} position={[x, 0.55, z]} color="#8d949a" />
            </group>
          ))}
        </group>
      </Part>
      <Tag position={[0, 2.3, 3]} size={0.45} color="#ffe9a0">40 × 30 m ızgara (temsili)</Tag>
    </group>
  );
}

/* ---------- 4. Adım ve dokunma ---------- */
export function Adim() {
  const faultPts = [[-7.5, 1.8, -4], [-7.2, 0.9, 0], [-7, 0.35, 4.2]];
  return (
    <group>
      <SoilSlab w={19} d={14} h={1.5} />
      <Part k="yuzey" at={[-4, 1.05, 6.2]}>
        <Box size={[18.6, 0.16, 13.6]} position={[0, 0.12, 0]} color="#b8b4ac" mat={{ roughness: 1 }} />
      </Part>
      <Part k="izgara" at={[4.5, 0.75, -5.4]}>
        <GridLines y={0.24} />
      </Part>
      <Box size={[2.2, 1.9, 1.6]} position={[-7.5, 1.1, -4]} color="#4b5a52" mat={{ metalness: 0.35, roughness: 0.55 }} />
      <Cable pts={faultPts} r={0.05} color={PHASE} />
      <Spark position={[-7, 0.55, 4.4]} s={0.24} />
      {[1.1, 2, 3, 4.2].map((r, i) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[-7, 0.26, 4.4]}>
          <torusGeometry args={[r, 0.035, 8, 56]} />
          <meshBasicMaterial color={['#ff5a4a', '#ffb45a', '#e8c547', '#6fb7ff'][i]} transparent opacity={0.75 - i * 0.13} toneMapped={false} />
        </mesh>
      ))}
      <Box size={[0.6, 0.13, 0.3]} position={[2.4, 0.28, 3.4]} color="#23272c" />
      <Box size={[0.6, 0.13, 0.3]} position={[3.4, 0.28, 3.4]} color="#23272c" />
      <Person position={[2.9, 0.2, 3.4]} rot={0.15} />
      <Tag position={[2.9, 3.0, 3.4]} size={0.4} color="#ffd0c8">1 m adım</Tag>
      <Tag position={[-7, 1.7, 4.4]} size={0.42} color="#ffe9a0">Arıza noktası</Tag>
    </group>
  );
}

/* ---------- 5. Aşırı akım rölesi ---------- */
export function Role() {
  const busPts = [[-5.5, 2.7, 1.1], [-2, 2.7, 1.1], [2, 2.7, 1.1], [5.5, 2.7, 1.1]];
  const curvePts = [[2.6, 2.5, 0.75], [3.4, 2.0, 0.75], [4.2, 1.68, 0.75], [5, 1.45, 0.75], [5.8, 1.28, 0.75]];
  return (
    <group>
      <Part k="role" at={[-3.2, 4.1, 0.6]}>
        <group>
          <Box size={[3.2, 3.4, 0.4]} position={[-3.2, 1.9, -0.4]} color="#2b3138" mat={{ metalness: 0.4, roughness: 0.45 }} />
          <Box size={[2.3, 1.1, 0.08]} position={[-3.2, 2.75, -0.16]} color="#bfe8d8" mat={{ emissive: '#5fbfa0', emissiveIntensity: 0.5 }} shadow={false} />
          <Tag position={[-3.2, 2.75, -0.05]} size={0.34} color="#123527">51 · IEC</Tag>
          {[-0.6, 0, 0.6].map((dx) => (
            <mesh key={dx} position={[-3.2 + dx, 1.55, -0.16]}>
              <sphereGeometry args={[0.11, 12, 10]} />
              <meshBasicMaterial color={dx === 0 ? '#34d399' : '#e8c547'} toneMapped={false} />
            </mesh>
          ))}
        </group>
      </Part>
      <Cable pts={busPts} r={0.07} color={PHASE} />
      <Flow pts={busPts} color="#ff8a6a" count={3} speed={0.2} />
      <Part k="akimTrafosu" at={[0, 3.9, 1.1]}>
        <mesh position={[0, 2.7, 1.1]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.62, 0.2, 16, 40]} />
          <meshStandardMaterial color="#39434d" metalness={0.5} roughness={0.4} />
        </mesh>
      </Part>
      <Box size={[3.6, 2.5, 0.14]} position={[4.2, 1.65, 0.55]} color="#141a20" />
      <Box size={[3.1, 0.06, 0.05]} position={[4.2, 0.75, 0.66]} color="#6b7a86" shadow={false} />
      <Box size={[0.06, 2.0, 0.05]} position={[2.7, 1.65, 0.66]} color="#6b7a86" shadow={false} />
      <Cable pts={curvePts} r={0.04} color="#e8c547" />
      <Tag position={[4.2, 3.35, 0.6]} size={0.38} color="#ffe9a0">t–I eğrisi</Tag>
      <Tag position={[4.2, 0.45, 0.6]} size={0.3} color="#bfe3ff">I / Ip →</Tag>
    </group>
  );
}

/* ---------- 6-7. Koordinasyon / senaryo sahnesi ---------- */
function FeederScene({ scenario = false }) {
  const loc = useYg((s) => s.loc);
  const busFault = scenario && loc === 'bus';
  const path = busFault
    ? [[-6.5, 2.6, 0], [-3.8, 2.9, 0.4], [-0.5, 3.25, 0.7]]
    : [[-6.5, 2.6, 0], [-3.8, 2.9, 0.4], [0, 3.25, 0.7], [2.4, 2.9, 0.9], [5.6, 1.9, 1.1]];
  return (
    <group>
      <Part k="trafo" at={[-6.5, 3.05, 0]}>
        <group>
          <Box size={[2.3, 2, 1.7]} position={[-6.5, 1.05, 0]} color="#4b5a52" mat={{ metalness: 0.35, roughness: 0.55 }} />
          {[-0.6, 0, 0.6].map((dx) => (
            <Cyl key={dx} r={0.08} h={0.55} position={[-6.5 + dx, 2.25, 0]} color="#d8d2c4" seg={12} />
          ))}
        </group>
      </Part>
      <Cyl r={0.1} h={6.4} position={[-0.8, 3.25, 0.7]} rotation={[0, 0, Math.PI / 2]} color={CU} mat={{ metalness: 0.7, roughness: 0.3 }} seg={16} />
      <Tag position={[-0.8, 3.95, 0.7]} size={0.4} color="#ffe9a0">Bara</Tag>
      {[
        { x: -3.8, label: 'Giriş kesicisi', sub: 'Üst kademe' },
        { x: 2.4, label: 'Çıkış kesicisi', sub: 'Alt kademe' },
      ].map(({ x, label, sub }) => (
        <group key={label}>
          <Box size={[1.7, 2.2, 1.5]} position={[x, 1.15, 0.3]} color="#37505c" mat={{ metalness: 0.45, roughness: 0.45 }} />
          <Box size={[1.1, 0.65, 0.1]} position={[x, 1.65, 1.08]} color="#22282e" />
          <Tag position={[x, 2.75, 0.6]} size={0.34} color="#c8f5c8">{label}</Tag>
          <Tag position={[x, 2.38, 0.6]} size={0.28} color="#bfe3ff">{sub}</Tag>
        </group>
      ))}
      <Part k="yuk" at={[5.9, 2.75, 1.1]}>
        <group>
          <Cyl r={0.7} h={1.7} position={[5.9, 1.25, 1.1]} rotation={[0, 0, Math.PI / 2]} color="#5b6b7a" mat={{ metalness: 0.55, roughness: 0.4 }} seg={24} />
          <Box size={[1.2, 0.5, 0.9]} position={[5.9, 2.05, 1.1]} color="#39434d" />
        </group>
      </Part>
      <Cable pts={path} r={0.055} color={PHASE} />
      <Flow pts={path} color="#ff8a6a" count={4} speed={0.18} />
      {busFault ? (
        <>
          <Spark position={[-0.5, 3.55, 0.85]} s={0.26} />
          <Tag position={[-0.5, 4.35, 0.85]} size={0.42} color="#ffd0c8">Bara arızası</Tag>
        </>
      ) : (
        <>
          <Spark position={[6.1, 2.15, 1.25]} s={0.24} />
          <Tag position={[5.9, 3.35, 1.1]} size={0.4} color="#ffd0c8">Hat sonu arızası</Tag>
        </>
      )}
    </group>
  );
}
export function Koordinasyon() { return <FeederScene />; }
export function Senaryo() { return <FeederScene scenario />; }

export const MODELS = { hucre: Hucre, kilitleme: Kilitleme, izgara: Izgara, adim: Adim, role: Role, koordinasyon: Koordinasyon, senaryo: Senaryo };
