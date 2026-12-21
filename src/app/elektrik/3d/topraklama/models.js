'use client';
import { useMemo } from 'react';
import { Box, Cable, Cyl, Tag } from '../parts';
import { Flow, Part, Person, RodElectrode, SoilBlock, Spark } from './parts';
import { useTop } from './store';
import { bodyCurrent, coordination, electrode, fmt, potential, rcd, systemCalc, wenner } from './data';

const PI = Math.PI;
const PE = '#7ac74f', PHASE = '#c0392b', NEUTRAL = '#3b82c4', CU = '#c8753a';
const METAL = { metalness: 0.7, roughness: 0.3 };

/** Her sahnenin altındaki ince, koyu plaka. */
const Slab = ({ w = 8, d = 6, x = 0, z = 0, color = '#2b333a' }) => <Box size={[w, 0.1, d]} position={[x, 0.05, z]} color={color} mat={{ roughness: 0.9 }} />;

/** Çamaşır makinesi: gövde, kapak, panel. */
function Appliance({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <Box size={[1.3, 1.5, 1.1]} position={[0, 0.85, 0]} color="#dfe3e6" mat={{ metalness: 0.3, roughness: 0.4 }} />
      <Cyl r={0.4} h={0.06} position={[0, 0.8, 0.56]} rotation={[PI / 2, 0, 0]} color="#27323d" mat={{ metalness: 0.4, roughness: 0.3 }} />
      <Cyl r={0.29} h={0.08} position={[0, 0.8, 0.57]} rotation={[PI / 2, 0, 0]} color="#8fb7cc" mat={{ roughness: 0.2 }} />
      <Box size={[1.1, 0.22, 0.04]} position={[0, 1.45, 0.56]} color="#3a4048" shadow={false} />
    </group>
  );
}

/** Dağıtım panosu: kapak, sigorta sırası ve kaçak akım rölesi. */
function Panel({ position = [0, 0, 0], big = false }) {
  const s = big ? 1.4 : 1;
  return (
    <group position={position} scale={s}>
      <Box size={[1.2, 1.8, 0.35]} position={[0, 1, 0]} color="#aeb4ba" mat={{ metalness: 0.45, roughness: 0.45 }} />
      <Box size={[1.0, 1.55, 0.05]} position={[0, 1, 0.2]} color="#2b3138" />
      {[-0.3, -0.1, 0.1, 0.3].map((x, i) => <Box key={x} size={[0.16, 0.5, 0.07]} position={[x, 1.2, 0.25]} color={i === 0 ? '#3a78c2' : '#e8e6e1'} shadow={false} />)}
      <Box size={[0.9, 0.12, 0.07]} position={[0, 0.7, 0.25]} color={PE} shadow={false} />
    </group>
  );
}

/** Trafo: gövde ve üç geçit. */
function Trafo({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <Box size={[1.6, 1.4, 1.1]} position={[0, 0.75, 0]} color="#5b6b60" mat={{ metalness: 0.35, roughness: 0.55 }} />
      {[-0.45, 0, 0.45].map((x) => <Cyl key={x} r={0.06} h={0.4} position={[x, 1.65, 0]} color="#7a3b24" mat={{ roughness: 0.2 }} seg={12} />)}
    </group>
  );
}

/** Bir sahnede kullanılan yerle bağlantı: ayrı, küçük çubuk. */
const Earth = ({ x, z, len = 1 }) => <RodElectrode x={x} z={z} len={len} top={0.5} />;
const Pad = ({ children, at }) => <group position={at}>{children}</group>;

/* ---------- 1. Neden topraklarız ---------- */
function Case({ x, pe }) {
  const { body } = useTop.getState();
  const b = bodyCurrent({ U: 230, body });
  const path = pe
    ? [[0, 1.2, 0.4], [-1.4, 0.8, 1.6], [-3.2, 0.3, 1.6], [-3.4, 0.3, -1.6], [-3.6, 1.2, -1.8]]
    : [[0.6, 1.5, 0.6], [1.6, 1.6, 0.6], [2, 1.3, 0.8], [2, 0.3, 0.8], [3.4, 0.2, 0.8]];
  return (
    <group position={[x, 0, 0]}>
      <Slab w={10} d={7} />
      <Panel position={[-3.6, 0.1, -2]} />
      <Appliance position={[0, 0.1, 0]} />
      <Cable pts={[[-3.6, 1.7, -1.7], [-2, 2.1, -0.6], [-0.6, 1.5, 0.1], [0.3, 1.45, 0.4]]} r={0.04} color={PHASE} />
      <Part k="ariza" at={[0.45, 2.25, 0.6]}><Spark position={[0.4, 1.45, 0.6]} s={0.16} /></Part>
      {pe && (
        <Part k="pe" at={[-1.7, 1.3, 1.6]}>
          <Cable pts={[[-0.5, 0.35, 0.1], [-1.4, 0.2, 1.6], [-3.2, 0.2, 1.6], [-3.4, 0.2, -1.6], [-3.6, 0.7, -1.8]]} r={0.05} color={PE} />
        </Part>
      )}
      {!pe && <Part k="toprak" at={[3.5, 1.1, 0.8]}><Earth x={3.4} z={0.8} /></Part>}
      {pe && <Part k="toprak" at={[-3.2, 1.1, 1.6]}><Earth x={-3.2} z={1.6} /></Part>}
      <Person position={[2, 0.1, 0.7]} rot={-1.2} />
      <Flow pts={path} color={pe ? '#b6ff8a' : '#ffd54a'} count={4} r={0.08} />
      <Tag position={[0, 3.3, 0]} size={0.5} color={pe ? '#c8f5c8' : '#ffd0c8'}>{pe ? 'PE VAR: gövde ≈ 0 V' : 'PE YOK: gövde 230 V'}</Tag>
      <Tag position={[0, 2.75, 0]} size={0.34} color="#f4f4f0">{pe ? 'Akım PE\'den döner, sigorta atar' : `Akım kişiden geçer: ${fmt(b.I, 0)} mA`}</Tag>
    </group>
  );
}
export function Neden() {
  return <group><Case x={-5.7} pe={false} /><Case x={5.7} pe /></group>;
}

/* ---------- 2. TN / TT / IT ---------- */
function Sys({ x, k, on }) {
  const r = systemCalc({ ...useTop.getState(), system: k });
  return (
    <group position={[x, 0, 0]}>
      <Slab w={8} d={6} color={on ? '#4a4320' : '#2b333a'} />
      <Part k={k.toLowerCase()} at={[0, 3.6, 0]}>
        <Trafo position={[-2.6, 0.1, 0]} />
        <Appliance position={[2.2, 0.1, 0]} />
      </Part>
      <Cable pts={[[-1.9, 1.6, 0.2], [0, 2.1, 0.2], [1.6, 1.7, 0.2]]} r={0.04} color={PHASE} />
      <Spark position={[2.2, 1.55, 0.6]} s={0.14} />
      {k === 'TN' && <Cable pts={[[2.2, 0.4, 0.3], [0.5, 0.15, 1.6], [-2.2, 0.15, 1.6], [-2.6, 0.5, 0.6]]} r={0.05} color={PE} />}
      {k !== 'IT' && <Earth x={-2.6} z={1.5} />}
      {k !== 'TN' && <Earth x={2.2} z={1.5} />}
      {k === 'IT' && <Tag position={[-2.6, 3.1, 0]} size={0.3} color="#ffe9a0">Kaynak yalıtılmış</Tag>}
      {k === 'TT' && <Box size={[4.4, 0.04, 0.05]} position={[-0.2, 0.12, 1.5]} color="#e8c547" mat={{ transparent: true, opacity: 0.6 }} />}
      <Flow pts={k === 'TN' ? [[2.2, 1.5, 0.6], [2.2, 0.4, 0.3], [0.5, 0.15, 1.6], [-2.2, 0.15, 1.6], [-2.6, 0.9, 0.2]] : [[2.2, 1.5, 0.6], [2.2, 0.3, 1.5], [-0.2, 0.15, 1.5], [-2.6, 0.3, 1.5]]} color={k === 'IT' ? '#7fb2ff' : '#ffd54a'} count={k === 'IT' ? 1 : 4} r={0.08} />
      <Tag position={[0, 4.2, 0]} size={0.9} color={on ? '#ffe27a' : '#cfd6dc'}>{k}</Tag>
      <Tag position={[0, 2.9, 0]} size={0.28} color="#f4f4f0">{k === 'IT' ? `Arıza akımı ≈ ${fmt(r.If * 1000, 0)} mA` : `Arıza akımı ≈ ${fmt(r.If, 0)} A`}</Tag>
    </group>
  );
}
export function Sistemler() {
  const sys = useTop((s) => s.system);
  return <group>{['TN', 'TT', 'IT'].map((k, i) => <Sys key={k} x={(i - 1) * 9} k={k} on={sys === k} />)}</group>;
}

/* ---------- 3. Elektrotlar ---------- */
export function Elektrot() {
  const rho = useTop((s) => s.rho), Lr = useTop((s) => s.Lr), n = useTop((s) => s.n), sp = useTop((s) => s.sp);
  const e = electrode({ rho, L: Lr, n, spacing: sp });
  const depth = Math.max(3.4, Lr + 1);
  const bar = (len, pos, rot) => <Cyl r={0.04} h={len} position={pos} rotation={rot} color={CU} mat={METAL} seg={10} />;
  return (
    <group>
      <SoilBlock w={26} d={7} h={depth} position={[0, 0, 0]} />
      {/* çubuklar */}
      <Part k="cubuk" at={[-9, 1.2, 3.6]}>
        {Array.from({ length: n }, (_, i) => <RodElectrode key={i} x={-9 + (i - (n - 1) / 2) * Math.min(sp, 2.2)} z={3.6} len={Lr} top={0.5} />)}
      </Part>
      {/* halka */}
      <Part k="halka" at={[-3, 1.2, 3.6]}>
        {bar(3.4, [-3, -0.8, 2], [0, 0, PI / 2])}{bar(3.4, [-3, -0.8, -1.4], [0, 0, PI / 2])}
        {bar(3.4, [-4.7, -0.8, 0.3], [PI / 2, 0, 0])}{bar(3.4, [-1.3, -0.8, 0.3], [PI / 2, 0, 0])}
        {bar(0.9, [-3, -0.35, 2], [0, 0, 0])}
        <Box size={[3.4, 0.7, 0.05]} position={[-3, 0.35, 3.52]} color="#8a8f94" mat={{ transparent: true, opacity: 0.0 }} />
      </Part>
      {/* temel */}
      <Part k="temel" at={[3, 1.2, 3.6]}>
        <Box size={[3.6, 0.9, 3.4]} position={[3, -0.45, 0.3]} color="#b8b4ac" mat={{ roughness: 0.95 }} />
        {[-1.4, -0.7, 0, 0.7, 1.4].map((x) => <Cyl key={x} r={0.03} h={3.2} position={[3 + x, -0.6, 0.3]} rotation={[PI / 2, 0, 0]} color="#7d4a2a" mat={METAL} seg={8} />)}
        {[-1.2, -0.4, 0.4, 1.2].map((z) => <Cyl key={z} r={0.03} h={3.4} position={[3, -0.3, 0.3 + z]} rotation={[0, 0, PI / 2]} color="#7d4a2a" mat={METAL} seg={8} />)}
      </Part>
      {/* levha */}
      <Part k="levha" at={[9, 1.2, 3.6]}>
        <Box size={[1.6, 1.6, 0.05]} position={[9, -1.4, 3.3]} color="#aab3bb" mat={METAL} />
        {bar(1.5, [9, -0.6, 3.3], [0, 0, 0])}
      </Part>
      <Tag position={[-9, 2.6, 3.6]} size={0.4} color="#ffe9a0">{`R ≈ ${fmt(e.R, 1)} Ω`}</Tag>
      <Tag position={[-9, 3.2, 3.6]} size={0.3} color="#f4f4f0">{n} çubuk, {Lr} m</Tag>
    </group>
  );
}

/* ---------- 4. Adım ve temas gerilimi ---------- */
export function Potansiyel() {
  const I = useTop((s) => s.Ipot), rho = useTop((s) => s.rho), rf = useTop((s) => s.rfoot);
  const p = potential({ I, rho, r: rf });
  const rs = [1, 2, 3, 4, 6, 8], V = (r) => (I * rho) / (2 * PI * r), Vm = V(1);
  const kv = (v) => (v >= 1000 ? `${fmt(v / 1000, 1)} kV` : `${fmt(v, 0)} V`);
  const col = (r) => { const t = Math.min(1, V(r) / Vm); return `rgb(${Math.round(60 + 190 * t)},${Math.round(110 + 90 * t - 80 * t * t)},${Math.round(60 - 20 * t)})`; };
  return (
    <group>
      <SoilBlock w={22} d={18} h={2.4} position={[0, 0, 0]} />
      <Part k="toprak" at={[0, 1.4, 0]}><RodElectrode x={0} z={0} len={2} top={0.7} /></Part>
      <Part k="potansiyel" at={[7, 0.4, 5]}>
        {[...rs].reverse().map((r) => (
          <mesh key={r} rotation={[-PI / 2, 0, 0]} position={[0, 0.06 + 0.002 * (9 - r), 0]}><circleGeometry args={[r + 0.5, 64]} /><meshBasicMaterial color={col(r)} transparent opacity={0.8} /></mesh>
        ))}
      </Part>
      {/* profil: yükseklik gerilimle orantılı */}
      {rs.map((r) => {
        const h = Math.max(0.15, (V(r) / Vm) * 4.2);
        return (
          <group key={r}>
            <Box size={[0.5, h, 0.5]} position={[r + 0.5, h / 2, -2.2]} color={col(r)} mat={{ roughness: 0.5 }} />
            <Tag position={[r + 0.5, h + 0.45, -2.2]} size={0.28} color="#f4f4f0">{kv(V(r))}</Tag>
            <Tag position={[r + 0.5, -0.25, -1.6]} size={0.25} color="#cfd6dc">{`${r} m`}</Tag>
          </group>
        );
      })}
      <Person position={[rf + 0.3, 0.1, 2.4]} rot={-0.4} color="#3a6ea5" />
      {[rf, rf + 1].map((r, i) => <mesh key={i} position={[r + 0.5 - 0.6, 0.12, 2.4]} rotation={[-PI / 2, 0, 0]}><ringGeometry args={[0.18, 0.28, 24]} /><meshBasicMaterial color="#ffe27a" toneMapped={false} /></mesh>)}
      <Tag position={[rf + 0.5, 3.5, 2.4]} size={0.45} color={p.ok ? '#c8f5c8' : '#ffd0c8'}>{`Adım gerilimi ≈ ${kv(p.step)}`}</Tag>
      <Tag position={[0, 5.2, 0]} size={0.4} color="#ffe9a0">{`Elektrot gerilimi (1 m): ${kv(Vm)}`}</Tag>
    </group>
  );
}

/* ---------- 5. Eşpotansiyel bağlama ---------- */
export function Esit() {
  const bar = [0, 1.4, -1.7];
  const link = (pts, k) => <Cable key={k} pts={pts} r={0.04} color={PE} />;
  return (
    <group>
      <Slab w={16} d={6} />
      <Box size={[16, 5, 0.2]} position={[0, 2.55, -2.2]} color="#9b9a94" mat={{ roughness: 0.95 }} />
      <Panel position={[-6, 0.1, -1.9]} big />
      <Part k="met" at={[0, 2.1, -1.5]}>
        <Box size={[2.6, 0.12, 0.14]} position={bar} color={CU} mat={METAL} />
        {[-1.1, -0.4, 0.3, 1.1].map((x) => <Cyl key={x} r={0.05} h={0.12} position={[x, 1.4, -1.58]} rotation={[PI / 2, 0, 0]} color="#d8d2c4" mat={METAL} seg={10} />)}
      </Part>
      {/* su */}
      <Part k="su" at={[-3.6, 4.2, -1.6]}><Cyl r={0.12} h={4.4} position={[-3.6, 2.3, -1.8]} color="#2f6fb5" mat={{ metalness: 0.4 }} /></Part>
      {link([[-1.1, 1.4, -1.6], [-2.4, 1.0, -1.5], [-3.5, 0.8, -1.7]], 'su')}
      {/* gaz */}
      <Part k="gaz" at={[3.6, 4.2, -1.6]}><Cyl r={0.1} h={4.4} position={[3.6, 2.3, -1.8]} color="#d8b020" mat={{ metalness: 0.3 }} /></Part>
      {link([[1.1, 1.4, -1.6], [2.4, 1.0, -1.5], [3.5, 0.8, -1.7]], 'gaz')}
      {/* ısıtma */}
      <Part k="isitma" at={[6.6, 3.2, -1.6]}>
        <Box size={[1.8, 1.4, 0.18]} position={[6.6, 1.5, -1.95]} color="#e6e3dc" mat={{ metalness: 0.3, roughness: 0.4 }} />
        {[-0.6, -0.2, 0.2, 0.6].map((x) => <Box key={x} size={[0.04, 1.2, 0.2]} position={[6.6 + x, 1.5, -1.95]} color="#cfcac0" shadow={false} />)}
      </Part>
      {link([[0.3, 1.4, -1.6], [3, 0.2, -1.2], [5.6, 0.7, -1.7]], 'isi')}
      {link([[-6, 0.7, -1.7], [-3, 0.15, -1.3], [-1.1, 1.4, -1.6]], 'pano')}
      <Appliance position={[-1.6, 0.1, 0.6]} />
      <Spark position={[-1.0, 1.55, 1.2]} s={0.14} />
      <Person position={[1.4, 0.1, 0.8]} rot={-1.1} />
      <Tag position={[0, 4.8, 0]} size={0.5} color="#ffe9a0">Tüm metaller aynı potansiyelde</Tag>
      <Tag position={[0.2, 3.5, 0]} size={0.3} color="#f4f4f0">Su borusu ile gövde arasındaki fark ≈ 0 V</Tag>
    </group>
  );
}

/* ---------- 6. Kaçak akım rölesi ---------- */
export function Kar() {
  const Idn = useTop((s) => s.Idn), imbal = useTop((s) => s.imbal);
  const r = rcd({ Idn, imbal, Ra: 20 });
  const live = !r.trips;
  const ph = [[-6, 2.3, 0.18], [-1.4, 2.3, 0.18], [1.4, 2.3, 0.18], [6, 2.3, 0.18]], nu = [[-6, 1.7, -0.18], [-1.4, 1.7, -0.18], [1.4, 1.7, -0.18], [6, 1.7, -0.18]];
  return (
    <group>
      <Slab w={16} d={6} />
      <Box size={[16, 4.6, 0.2]} position={[0, 2.4, -1.4]} color="#2d3339" mat={{ roughness: 0.9 }} />
      <Part k="mcb" at={[-4.4, 3.6, 0]}><Box size={[0.7, 1.4, 0.7]} position={[-4.4, 2, 0]} color="#e8e6e1" /><Box size={[0.2, 0.34, 0.1]} position={[-4.4, 2.2, 0.4]} color={live ? '#c0392b' : '#3a4048'} /></Part>
      <Part k="toroid" at={[0, 4, 0]}>
        <mesh position={[0, 2, 0]} rotation={[0, PI / 2, 0]} castShadow><torusGeometry args={[0.9, 0.32, 18, 48]} /><meshStandardMaterial color="#8a8f94" metalness={0.6} roughness={0.35} /></mesh>
        <mesh position={[0, 2, 0]} rotation={[0, PI / 2, 0]}><torusGeometry args={[0.9, 0.34, 8, 48, 1.2]} /><meshStandardMaterial color={CU} metalness={0.7} roughness={0.3} /></mesh>
      </Part>
      <Part k="karCihaz" at={[4.2, 3.6, 0]}><Box size={[1.2, 1.6, 0.7]} position={[4.2, 2, 0]} color="#d8dadc" /><Cyl r={0.12} h={0.1} position={[4.2, 2.4, 0.4]} rotation={[PI / 2, 0, 0]} color={live ? '#3ddc6a' : '#ff3b30'} mat={{ emissive: live ? '#16a34a' : '#b00000', emissiveIntensity: 1.2 }} seg={14} /></Part>
      <Cable pts={ph} r={0.06} color={PHASE} />
      <Cable pts={nu} r={0.06} color={NEUTRAL} />
      {live && <Flow pts={ph} color="#ff9a8a" count={5} r={0.1} />}
      {live && <Flow pts={nu.slice().reverse()} color="#8fc4ff" count={5} r={0.1} speed={0.16 * (1 - imbal / 400)} />}
      <Part k="hat" at={[4.8, 1.1, 0.6]}>
        <Cable pts={[[2.4, 2.3, 0.18], [3.2, 1.2, 0.8], [4.6, 0.4, 1.4], [5.6, 0.15, 1.4]]} r={0.04} color={PHASE} />
        <Earth x={5.6} z={1.4} />
      </Part>
      {live && <Flow pts={[[2.4, 2.3, 0.18], [3.2, 1.2, 0.8], [4.6, 0.4, 1.4], [5.6, 0.15, 1.4]]} color="#ffd54a" count={2} r={0.07} />}
      <Tag position={[0, 4.9, 0]} size={0.5} color={live ? '#c8f5c8' : '#ffd0c8'}>{live ? 'Faz ve nötr akımı eşit: net akı 0' : `Fark ${imbal} mA ≥ ${Idn} mA: röle açtı`}</Tag>
      <Tag position={[0, 0.7, 1.4]} size={0.3} color="#cfd6dc">Kaçak akım: {imbal} mA</Tag>
    </group>
  );
}

/* ---------- 7. Otomatik açma ve sigorta ---------- */
export function Acma() {
  const curve = useTop((s) => s.curve), In = useTop((s) => s.In), z = useTop((s) => s.zCoord);
  const c = coordination({ curve, In, Zs: z });
  const sc = 5 / Math.max(c.If, c.hi * In * 2.4, 1) * 20;
  const bars = [['B', 5], ['C', 10], ['D', 20]];
  const hi = (m) => Math.max(0.1, m * In * sc / 4);
  return (
    <group>
      <Slab w={16} d={7} />
      <Part k="mcb" at={[-5.8, 2.8, 0]}><Box size={[1, 1.8, 0.8]} position={[-5.8, 1, 0]} color="#e8e6e1" /><Tag position={[-5.8, 1.3, 0.45]} size={0.3} color="#23272c">{curve}{In}</Tag></Part>
      <Part k="hat" at={[-5.8, 3.6, 0]}><Cable pts={[[-5.8, 1.9, 0], [-5.8, 3.0, 0], [-3, 3.2, 0]]} r={0.04} color={PHASE} /></Part>
      {bars.map(([k, m], i) => (
        <group key={k}>
          <Box size={[1.4, hi(m), 1.4]} position={[-2.2 + i * 2.2, hi(m) / 2, 0]} color={k === curve ? '#e8c547' : '#667078'} mat={{ roughness: 0.5 }} />
          <Tag position={[-2.2 + i * 2.2, hi(m) + 0.5, 0.8]} size={0.3} color="#f4f4f0">{`${k}: ${fmt(m * In, 0)} A`}</Tag>
          <Tag position={[-2.2 + i * 2.2, -0.3, 0.8]} size={0.3} color="#cfd6dc">{`Eğri ${k}`}</Tag>
        </group>
      ))}
      <Part k="pano" at={[5.2, 4, 0]}>
        <Box size={[1.6, Math.max(0.1, c.If * sc / 4), 1.6]} position={[5.2, Math.max(0.1, c.If * sc / 4) / 2, 0]} color={c.ok ? '#3da35d' : '#c0392b'} mat={{ roughness: 0.5 }} />
      </Part>
      <Tag position={[5.2, Math.max(0.1, c.If * sc / 4) + 0.6, 0.9]} size={0.34} color={c.ok ? '#c8f5c8' : '#ffd0c8'}>{`Arıza akımı ${fmt(c.If, 0)} A`}</Tag>
      <Tag position={[0, 5.4, 0]} size={0.5} color={c.ok ? '#c8f5c8' : '#ffd0c8'}>{c.ok ? 'Arıza akımı > anlık açma eşiği: sigorta açar' : 'Arıza akımı eşiğin altında: açma gecikir'}</Tag>
    </group>
  );
}

/* ---------- 8. Ölçüm: Wenner ---------- */
export function Olcme() {
  const a = useTop((s) => s.aWen), R = useTop((s) => s.Rmeas);
  const w = wenner({ a, R });
  const u = 0.7, d = a * u, xs = [-1.5, -0.5, 0.5, 1.5].map((k) => k * d);
  const W = Math.max(20, 3 * d + 8);
  const arc = (x0, x1, depth) => Array.from({ length: 13 }, (_, i) => { const t = i / 12, a2 = PI * t; return [(x0 + x1) / 2 + ((x0 - x1) / 2) * Math.cos(a2), 0.03 - Math.sin(a2) * depth, 3.62]; });
  const flow = useMemo(() => arc(xs[0], xs[3], Math.min(3.4, d * 1.1)), [d]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      <SoilBlock w={W} d={7} h={4} position={[0, 0, 0]} />
      <Part k="pinler" at={[xs[1], 1.5, 3.2]}>
        {xs.map((x, i) => <RodElectrode key={i} x={x} z={3.2} len={0.9} top={0.7} />)}
      </Part>
      <Part k="tester" at={[0, 2.6, 5.4]}>
        <Box size={[2.2, 0.9, 1.4]} position={[0, 0.55, 5.4]} color="#e8c547" mat={{ roughness: 0.5 }} />
        <Box size={[1.2, 0.35, 0.05]} position={[0, 0.7, 6.12]} color="#1a2a1a" shadow={false} />
        <Tag position={[0, 0.7, 6.16]} size={0.14} color="#9fffa0">{`${fmt(R, 1)} Ω`}</Tag>
      </Part>
      {xs.map((x, i) => <Cable key={i} pts={[[x, 0.7, 3.2], [x * 0.5, 0.5, 4.4], [(i - 1.5) * 0.4, 0.8, 5.4]]} r={0.03} color={i === 0 || i === 3 ? '#c0392b' : '#3b82c4'} />)}
      <Flow pts={flow} color="#ffd54a" count={4} r={0.09} />
      {[0, 1, 2].map((i) => <Cable key={i} pts={[[xs[i], 0.05, 3.62], [xs[i + 1], 0.05, 3.62]]} r={0.012} color="#9fb4c8" />)}
      <Tag position={[(xs[1] + xs[2]) / 2, -0.4, 3.62]} size={0.35} color="#cfd6dc">{`a = ${a} m`}</Tag>
      <Tag position={[0, 2.5, 3.2]} size={0.5} color="#ffe9a0">{`ρ ≈ ${fmt(w.rho, 0)} Ωm`}</Tag>
    </group>
  );
}

export const MODELS = { neden: Neden, sistemler: Sistemler, elektrot: Elektrot, potansiyel: Potansiyel, esit: Esit, kar: Kar, acma: Acma, olcme: Olcme };
