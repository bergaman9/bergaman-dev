'use client';
import { useMemo } from 'react';
import { Box, Cable, Cyl, Tag } from '../parts';
import { gBox } from '../geo';
import { usePanelStore } from './store';
import { M, Part } from './parts';

const PI = Math.PI;
const H = 2.2, D = 0.62;
const L1 = '#7a4a2a', L2 = '#23272c', L3 = '#8a9096', NN = '#2f6fb5', PE = '#7ac74f', CU = '#d98a52';
const METAL = { metalness: 0.7, roughness: 0.3 };

/** Gövde, açık kapı ve montaj plakası. Röntgende gövde ve kapı saydamlaşır. */
function Cab({ w = 2.4, children, door }) {
  const xray = usePanelStore((s) => s.xray);
  const shell = useMemo(() => {
    const t = 0.03;
    return [gBox([t, H, D], [-w / 2, H / 2, 0]), gBox([t, H, D], [w / 2, H / 2, 0]), gBox([w, t, D], [0, H, 0]), gBox([w, t, D], [0, 0.1, 0]), gBox([w, H, t], [0, H / 2, -D / 2])];
  }, [w]);
  return (
    <group>
      <Box size={[w + 0.1, 0.1, D + 0.1]} position={[0, 0.05, 0]} color="#23272c" />
      {shell.map((g, i) => <M key={i} g={g} m={{ color: '#c9cdd0', metalness: 0.35, roughness: 0.55 }} ghost={xray} opacity={0.12} />)}
      <Box size={[w - 0.12, H - 0.3, 0.02]} position={[0, H / 2 + 0.03, -D / 2 + 0.04]} color="#d98a2b" mat={{ metalness: 0.3, roughness: 0.6 }} />
      {/* kapı: sol menteşeden dışa doğru açık */}
      <group position={[-w / 2, 0, D / 2]} rotation={[0, xray ? -2.2 : -2.05, 0]}>
        <Part k="kapi" at={[w / 2 - 0.1, H / 2 + 0.1, 0.05]}>
          <Box size={[w - 0.04, H - 0.04, 0.03]} position={[(w - 0.04) / 2, H / 2, 0]} color="#c9cdd0" mat={{ metalness: 0.35, roughness: 0.55, transparent: xray, opacity: xray ? 0.15 : 1, depthWrite: !xray }} />
          {door}
        </Part>
      </group>
      {children}
    </group>
  );
}

/** Üç faz bara takımı (L1, L2, L3, N, PE) — yatay, ön plakadan yukarıda. */
function Bars({ y = 1.95, len = 2.1, z = -0.2, label = true }) {
  const rows = [[L1, 0], [L2, 0.06], [L3, 0.12], [NN, 0.18]];
  return (
    <Part k="bara" at={label ? [len / 2 - 0.1, y + 0.2, z + 0.1] : undefined}>
      {rows.map(([c, dz], i) => <Box key={i} size={[len, 0.05, 0.03]} position={[0, y + (i % 2) * 0.0, z + dz + 0.0]} color={c} mat={METAL} />)}
      <Box size={[len, 0.035, 0.03]} position={[0, y - 0.12, z + 0.06]} color={PE} mat={METAL} />
      {[-0.5, 0.2, 0.9].map((x) => <Box key={x} size={[0.05, 0.12, 0.22]} position={[x * len / 2, y, z + 0.1]} color="#3a3f45" shadow={false} />)}
    </Part>
  );
}

/** Kompakt şalter: siyah gövde, kol, etiket. */
function Mccb({ x, y, w = 0.26, h = 0.32, on = true, k = 'kesici', tag, at }) {
  return (
    <Part k={k} at={at}>
      <Box size={[w, h, 0.16]} position={[x, y, -0.18]} color="#272c32" mat={{ roughness: 0.5 }} />
      <Box size={[w * 0.35, h * 0.35, 0.05]} position={[x, y + (on ? 0.03 : -0.03), -0.08]} color={on ? '#d62828' : '#e8e6e1'} />
      <Box size={[w * 0.8, h * 0.18, 0.02]} position={[x, y - h * 0.3, -0.095]} color="#e8e6e1" shadow={false} />
      {tag && <Tag position={[x, y - h * 0.3, -0.083]} size={0.03} color="#23272c">{tag}</Tag>}
    </Part>
  );
}

/** Ray üzerinde minyatür otomatik sigorta sırası. */
function Din({ x, y, n = 8, w = 0.1, c = '#e8e6e1' }) {
  return (
    <Part k="sigorta">
      <Box size={[n * w + 0.06, 0.04, 0.03]} position={[x + (n * w) / 2 - w / 2, y - 0.12, -0.23]} color="#b8bec4" mat={METAL} />
      {Array.from({ length: n }, (_, i) => (
        <group key={i}>
          <Box size={[w * 0.92, 0.22, 0.1]} position={[x + i * w, y, -0.18]} color={c} />
          <Box size={[w * 0.5, 0.05, 0.03]} position={[x + i * w, y + 0.02, -0.12]} color="#23272c" shadow={false} />
        </group>
      ))}
    </Part>
  );
}

const Duct = ({ x, y, w, h }) => <Box size={[w, h, 0.07]} position={[x, y, -0.2]} color="#9aa0a6" mat={{ roughness: 0.8 }} />;
const Led = ({ x, y, z = -0.1, c = '#3ddc6a', on = true }) => <Cyl r={0.012} h={0.012} position={[x, y, z]} rotation={[PI / 2, 0, 0]} color={on ? c : '#2a2a2a'} mat={on ? { emissive: c, emissiveIntensity: 1.5 } : {}} seg={10} />;

/** Kontaktör + aşırı yük rölesi. */
function Starter({ x, y, k1 = 'kontaktor' }) {
  return (
    <group>
      <Part k={k1}><Box size={[0.2, 0.26, 0.13]} position={[x, y, -0.18]} color="#303b45" /><Box size={[0.14, 0.05, 0.02]} position={[x, y + 0.04, -0.1]} color="#d8dadc" shadow={false} /></Part>
      <Part k="termik"><Box size={[0.17, 0.12, 0.1]} position={[x, y - 0.2, -0.2]} color="#c5cbd0" /><Box size={[0.06, 0.05, 0.02]} position={[x + 0.03, y - 0.2, -0.14]} color="#3da35d" shadow={false} /></Part>
    </group>
  );
}

/* ---------- 1. Ana dağıtım ---------- */
export function AnaDP() {
  const breaker = usePanelStore((s) => s.breaker), trip = usePanelStore((s) => s.trip);
  return (
    <Cab w={2.4} door={<><Box size={[0.3, 0.3, 0.04]} position={[0.5, 1.7, 0.04]} color="#1a252b" /><Tag position={[0.5, 1.7, 0.065]} size={0.05} color="#9fffa0">400 V</Tag><Led x={0.9} y={1.7} z={0.05} c="#3ddc6a" /><Led x={1.0} y={1.7} z={0.05} c="#e8c547" /></>}>
      <Bars y={1.95} len={2.15} />
      {/* ana şalter (ACB) */}
      <Part k="kesici" at={[-0.8, 1.75, -0.1]}>
        <Box size={[0.52, 0.6, 0.22]} position={[-0.8, 1.4, -0.14]} color="#272c32" mat={{ roughness: 0.5 }} />
        <Box size={[0.3, 0.16, 0.03]} position={[-0.8, 1.52, -0.025]} color={trip ? '#d94838' : breaker ? '#c0392b' : '#3da35d'} />
        <Box size={[0.4, 0.08, 0.03]} position={[-0.8, 1.28, -0.025]} color="#e8e6e1" shadow={false} />
        <Tag position={[-0.8, 1.28, -0.008]} size={0.03} color="#23272c">ACB 630 A</Tag>
        <Led x={-0.62} y={1.62} z={-0.02} c={breaker ? '#ff4040' : '#3ddc6a'} />
      </Part>
      {/* akım trafoları */}
      <Part k="ct" at={[-0.2, 1.7, -0.1]}>{[-0.3, -0.1, 0.1].map((x) => <Box key={x} size={[0.14, 0.15, 0.1]} position={[x, 1.7, -0.14]} color="#d6b25e" />)}</Part>
      {/* çıkış şalterleri */}
      {[-0.65, -0.3, 0.05, 0.4, 0.75].map((x, i) => <Mccb key={x} x={x} y={0.98} w={0.26} on={i !== 3 || breaker} tag={`${[160, 125, 100, 63, 63][i]} A`} />)}
      {[-0.65, -0.3, 0.05, 0.4, 0.75].map((x, i) => <Box key={x} size={[0.04, 0.34, 0.03]} position={[x, 1.45, -0.2]} color={[L1, L2, L3, L1, L2][i]} mat={METAL} />)}
      <Din x={-0.95} y={0.48} n={10} />
      <Duct x={0} y={0.25} w={2.0} h={0.08} />
      <Part k="toprak" at={[0.9, 0.25, -0.1]}><Box size={[2.0, 0.03, 0.03]} position={[0, 0.14, -0.2]} color={PE} mat={METAL} /></Part>
      <Cable pts={[[-0.65, 0.78, -0.18], [-0.65, 0.4, -0.15], [-0.9, 0.1, -0.1]]} r={0.015} color="#23272c" />
    </Cab>
  );
}

/* ---------- 2. Kompanzasyon ---------- */
export function Kompanzasyon() {
  const stages = usePanelStore((s) => s.stages);
  const n = Math.min(8, Math.max(2, stages));
  return (
    <Cab w={2.8} door={<><Part k="regulator" at={[1.2, 1.7, 0.1]}><Box size={[0.34, 0.34, 0.05]} position={[1.2, 1.65, 0.05]} color="#1a252b" /><Tag position={[1.2, 1.7, 0.08]} size={0.06} color="#9fffa0">cos φ 0,98</Tag><Tag position={[1.2, 1.58, 0.08]} size={0.04} color="#cfd6dc">{`${n} kademe`}</Tag></Part></>}>
      <Bars y={1.98} len={2.5} />
      <Mccb x={-1.1} y={1.55} w={0.3} h={0.36} tag="400 A" />
      <Part k="ct" at={[-0.75, 1.55, -0.1]}>{[0, 1, 2].map((i) => <Box key={i} size={[0.14, 0.15, 0.1]} position={[-0.8 + i * 0.16, 1.55, -0.14]} color="#d6b25e" />)}</Part>
      {Array.from({ length: n }, (_, i) => {
        const x = -0.8 + (i + 0.5) * (2.1 / n), on = i < Math.ceil(n * 0.6);
        return (
          <group key={i}>
            <Box size={[0.06, 0.8, 0.03]} position={[x, 1.65, -0.2]} color={L1} mat={METAL} />
            <Part k="sigorta"><Box size={[0.12, 0.2, 0.1]} position={[x, 1.42, -0.18]} color="#c0392b" /></Part>
            <Part k="kontaktor"><Box size={[0.14, 0.2, 0.12]} position={[x, 1.18, -0.18]} color="#303b45" /><Led x={x} y={1.1} z={-0.1} c="#3ddc6a" on={on} /></Part>
            <Part k="kondansator" at={i === 0 ? [x, 0.45, -0.05] : undefined}>
              <Cyl r={0.07} h={0.42} position={[x, 0.68, -0.15]} color="#b8c0c5" mat={METAL} seg={18} />
              <Cyl r={0.03} h={0.03} position={[x, 0.91, -0.15]} color="#232830" seg={10} />
            </Part>
          </group>
        );
      })}
      <Duct x={0} y={0.3} w={2.4} h={0.09} />
      <Part k="toprak"><Box size={[2.4, 0.03, 0.03]} position={[0, 0.16, -0.2]} color={PE} mat={METAL} /></Part>
    </Cab>
  );
}

/* ---------- 3. Motor kontrol merkezi ---------- */
export function MKK() {
  const trip = usePanelStore((s) => s.trip);
  const xs = [-0.9, -0.3, 0.3, 0.9];
  return (
    <Cab w={2.8} door={<>{xs.map((x, i) => <group key={i}><Led x={x + 1.4} y={1.9} z={0.05} c={i === 2 && trip ? '#ff4040' : '#3ddc6a'} /><Led x={x + 1.4} y={1.82} z={0.05} c="#e8c547" on={false} /></group>)}</>}>
      <Bars y={2.0} len={2.5} />
      {xs.map((x, i) => (
        <group key={i}>
          <Box size={[0.04, 0.7, 0.03]} position={[x - 0.1, 1.55, -0.2]} color={L1} mat={METAL} />
          <Mccb x={x} y={1.55} w={0.22} h={0.3} on={!(i === 2 && trip)} k="kesici" tag={`${[32, 32, 63, 100][i]} A`} />
          <Starter x={x} y={1.1} />
          <Cable pts={[[x, 0.9, -0.15], [x, 0.7, -0.12], [x, 0.5, -0.1]]} r={0.015} color="#23272c" />
          <Part k="klemens"><Box size={[0.22, 0.07, 0.07]} position={[x, 0.45, -0.2]} color="#b8bec4" /></Part>
        </group>
      ))}
      <Part k="surucu" at={[1.25, 0.9, -0.1]}><Box size={[0.3, 0.55, 0.2]} position={[1.25, 1.15, -0.16]} color="#2a4d69" /><Box size={[0.18, 0.1, 0.03]} position={[1.25, 1.3, -0.06]} color="#1a252b" /></Part>
      <Duct x={0} y={0.25} w={2.4} h={0.09} />
      <Part k="toprak"><Box size={[2.4, 0.03, 0.03]} position={[0, 0.14, -0.2]} color={PE} mat={METAL} /></Part>
    </Cab>
  );
}

/* ---------- 4. PLC ve otomasyon ---------- */
export function Otomasyon() {
  return (
    <Cab w={2.6} door={<Part k="hmi" at={[1.0, 1.5, 0.1]}><Box size={[0.55, 0.38, 0.04]} position={[1.0, 1.5, 0.04]} color="#161c22" /><Box size={[0.5, 0.33, 0.02]} position={[1.0, 1.5, 0.065]} color="#1f5f8b" mat={{ emissive: '#1f5f8b', emissiveIntensity: 0.6 }} /><Tag position={[1.0, 1.55, 0.08]} size={0.05} color="#e6f7ff">PROSES</Tag></Part>}>
      <Din x={-1.1} y={1.85} n={8} />
      <Part k="ps"><Box size={[0.36, 0.34, 0.14]} position={[-0.1, 1.82, -0.18]} color="#33404a" /><Tag position={[-0.1, 1.82, -0.105]} size={0.04} color="#e6f7ff">24 V DC</Tag><Led x={0.02} y={1.92} c="#3ddc6a" /></Part>
      <Part k="plc" at={[-0.2, 1.4, -0.1]}>
        <Box size={[0.32, 0.4, 0.14]} position={[-1.0, 1.35, -0.18]} color="#526c78" />
        <Led x={-1.05} y={1.45} c="#3ddc6a" /><Led x={-1.0} y={1.45} c="#e8c547" on={false} /><Led x={-0.95} y={1.45} c="#3b82c4" />
        {Array.from({ length: 6 }, (_, i) => (
          <group key={i}><Box size={[0.17, 0.4, 0.14]} position={[-0.7 + i * 0.19, 1.35, -0.18]} color={i < 3 ? '#e8e6e1' : '#a9c4d6'} />{[0, 1, 2, 3].map((j) => <Led key={j} x={-0.7 + i * 0.19} y={1.5 - j * 0.04} c="#3ddc6a" on={(i + j) % 2 === 0} />)}</group>
        ))}
      </Part>
      <Part k="role">{Array.from({ length: 8 }, (_, i) => <Box key={i} size={[0.1, 0.2, 0.1]} position={[-1.0 + i * 0.11, 0.95, -0.18]} color={i % 2 ? '#d8d2c4' : '#c8b46a'} />)}</Part>
      <Part k="klemens" at={[0, 0.5, -0.1]}>{Array.from({ length: 16 }, (_, i) => <Box key={i} size={[0.07, 0.16, 0.08]} position={[-1.05 + i * 0.1, 0.55, -0.2]} color={['#c8c4b8', '#3b82c4', '#7ac74f'][i % 3 === 0 ? 0 : i % 3]} />)}</Part>
      <Duct x={0} y={1.1} w={2.2} h={0.07} />
      <Duct x={0} y={0.28} w={2.2} h={0.08} />
      <Cable pts={[[-1.0, 1.15, -0.1], [-1.0, 0.7, -0.1], [-1.05, 0.58, -0.12]]} r={0.012} color="#3b82c4" />
    </Cab>
  );
}

/* ---------- 5. Ölçüm ve sayaç ---------- */
export function Sayac() {
  return (
    <Cab w={2.4} door={<Box size={[1.2, 0.5, 0.02]} position={[1.0, 1.5, 0.03]} color="#2d3339" mat={{ transparent: true, opacity: 0.5 }} />}>
      <Bars y={1.98} len={2.0} />
      {[-0.7, 0, 0.7].map((x, i) => (
        <Part key={i} k="sayac" at={i === 1 ? [x, 1.85, -0.1] : undefined}>
          <Box size={[0.42, 0.5, 0.14]} position={[x, 1.4, -0.17]} color="#d8dadc" />
          <Box size={[0.28, 0.1, 0.02]} position={[x, 1.5, -0.095]} color="#17252b" />
          <Tag position={[x, 1.5, -0.083]} size={0.04} color="#9fffa0">{['12 345,6', '0 987,2', '3 410,8'][i]}</Tag>
          <Tag position={[x, 1.32, -0.095]} size={0.03} color="#23272c">{['kWh', 'kvarh', 'kW'][i]}</Tag>
          <Led x={x + 0.15} y={1.2} c="#e8c547" />
        </Part>
      ))}
      <Part k="ct" at={[0, 0.8, -0.1]}>
        {[-0.5, 0, 0.5].map((x, i) => <group key={i}><Box size={[0.2, 0.22, 0.12]} position={[x, 0.82, -0.17]} color="#d6b25e" /><Box size={[0.07, 0.07, 0.14]} position={[x, 0.82, -0.17]} color="#23272c" /><Box size={[0.04, 0.5, 0.03]} position={[x, 1.15, -0.22]} color={[L1, L2, L3][i]} mat={METAL} /></group>)}
      </Part>
      <Part k="klemens" at={[0.9, 0.55, -0.1]}><Box size={[0.4, 0.14, 0.1]} position={[0.9, 0.7, -0.19]} color="#3b82c4" /><Tag position={[0.9, 0.7, -0.135]} size={0.03} color="#e6f7ff">TEST</Tag></Part>
      <Duct x={0} y={0.3} w={2.0} h={0.08} />
    </Cab>
  );
}

/* ---------- 6. Şebeke-jeneratör transfer ---------- */
const Big = ({ x, on, name }) => (
  <Part k="kesici" at={[x, 1.85, -0.1]}>
    <Box size={[0.55, 0.65, 0.22]} position={[x, 1.4, -0.14]} color="#272c32" mat={{ roughness: 0.5 }} />
    <Box size={[0.3, 0.14, 0.03]} position={[x, 1.55, -0.025]} color={on ? '#c0392b' : '#3da35d'} />
    <Box size={[0.42, 0.08, 0.03]} position={[x, 1.3, -0.025]} color="#e8e6e1" shadow={false} />
    <Tag position={[x, 1.3, -0.008]} size={0.03} color="#23272c">{name}</Tag>
    <Led x={x + 0.2} y={1.6} z={-0.02} c={on ? '#ff4040' : '#3ddc6a'} />
  </Part>
);
export function ATS() {
  const source = usePanelStore((s) => s.source);
  const gen = source === 'gen' || source === 'jenerator';
  return (
    <Cab w={2.7} door={<Part k="atsKontrol" at={[1.1, 1.65, 0.1]}><Box size={[0.4, 0.28, 0.04]} position={[1.1, 1.6, 0.04]} color="#1a252b" /><Tag position={[1.1, 1.62, 0.065]} size={0.05} color="#9fffa0">{gen ? 'JENERATÖR' : 'ŞEBEKE'}</Tag></Part>}>
      <Bars y={2.0} len={2.3} />
      <Big x={-0.65} on={!gen} name="ŞEBEKE" />
      <Big x={0.65} on={gen} name="JENERATÖR" />
      <Part k="kilit" at={[0, 1.15, -0.05]}>
        <Box size={[1.1, 0.05, 0.05]} position={[0, 1.02, -0.15]} color="#d6b25e" mat={METAL} />
        <Cyl r={0.04} h={0.05} position={[-0.55, 1.02, -0.15]} rotation={[PI / 2, 0, 0]} color="#d6b25e" mat={METAL} seg={14} />
        <Cyl r={0.04} h={0.05} position={[0.55, 1.02, -0.15]} rotation={[PI / 2, 0, 0]} color="#d6b25e" mat={METAL} seg={14} />
      </Part>
      <Part k="bara"><Box size={[1.5, 0.08, 0.06]} position={[0, 0.8, -0.2]} color={CU} mat={METAL} /></Part>
      <Box size={[0.04, 0.6, 0.03]} position={[-0.65, 1.05, -0.22]} color={L1} mat={METAL} />
      <Box size={[0.04, 0.6, 0.03]} position={[0.65, 1.05, -0.22]} color={L2} mat={METAL} />
      <Mccb x={-0.6} y={0.55} w={0.3} h={0.3} tag="YÜK" />
      <Din x={0.1} y={0.55} n={8} />
      <Duct x={0} y={0.25} w={2.2} h={0.08} />
    </Cab>
  );
}

export const MODELS = { anaDP: AnaDP, kompanzasyon: Kompanzasyon, mkk: MKK, otomasyon: Otomasyon, sayac: Sayac, ats: ATS };
