'use client';
import { useMemo } from 'react';
import { ExtrudeGeometry, Path, Shape } from 'three';
import { Box, Cable, Cyl, Ground, Tag } from '../parts';
import { gBox, gCyl, merge } from '../geo';
import { Block } from '../world';
import { TEX, pbr } from '../textures';
import { useTrafo } from './store';
import { fmt, power, single } from './data';
import { Flux, M, MAT, Part, RingWinding, Winding, bushingGeometry, coilGeometry, coreGeometry, lathe } from './parts';

const PI = Math.PI;
/** Sarım sayısını modelde sayılabilir tel sayısına indirger. */
const shown = (n) => Math.max(3, Math.round(n / 30));

function Post({ position, color }) {
  return (
    <group position={position}>
      <Cyl r={0.035} h={0.05} position={[0, 0.025, 0]} color={color} mat={{ roughness: 0.35 }} />
      <Cyl r={0.012} h={0.09} position={[0, 0.08, 0]} color="#c8a24c" mat={{ metalness: 0.9, roughness: 0.25 }} seg={14} />
      <Cyl r={0.022} h={0.02} position={[0, 0.075, 0]} color="#c8a24c" mat={{ metalness: 0.9, roughness: 0.25 }} seg={6} />
    </group>
  );
}

/** Duy ve ampul: parlaklık sekonder gerilimine göre değişir. */
function Bulb({ position, glow }) {
  const glass = useMemo(() => lathe([[0.045, 0], [0.05, 0.05], [0.085, 0.12], [0.1, 0.18], [0.085, 0.245], [0.045, 0.28], [0.001, 0.288]], 32), []);
  return (
    <group position={position}>
      <Cyl r={0.075} h={0.05} position={[0, 0.025, 0]} color="#1d1f22" />
      <Cyl r={0.05} h={0.07} position={[0, 0.085, 0]} color="#c8a24c" mat={{ metalness: 0.9, roughness: 0.3 }} />
      <mesh geometry={glass} position={[0, 0.11, 0]}><meshStandardMaterial color="#fff3d6" emissive="#ffcf7a" emissiveIntensity={glow * 1.6} transparent opacity={0.35 + glow * 0.5} roughness={0.05} depthWrite={false} /></mesh>
      <pointLight position={[0, 0.3, 0.1]} intensity={glow * 1.5} distance={3} color="#ffd28a" />
    </group>
  );
}

const BASE = 0.07;
function Board({ w, d = 1.15 }) {
  const wood = useMemo(() => TEX.wood(1.2, 0.8), []);
  return <Box size={[w, BASE, d]} position={[0, BASE / 2, 0.12]} mat={{ ...pbr(wood), roughness: 0.5 }} />;
}

/* ---------- 1. Çekirdek tipi ---------- */
const T = { x: 0.43, w: 0.24, H: 0.72, y: 0.24, d: 0.24 };
export function Temel() {
  const s = useTrafo(), r = single(s);
  const cy = BASE + 0.02 + T.y + T.H / 2, f = T.d / 2 + 0.012;
  const core = useMemo(() => coreGeometry({ limbs: [{ x: -T.x, w: T.w }, { x: T.x, w: T.w }], H: T.H, yoke: T.y, depth: T.d }), []);
  const bob = useMemo(() => merge([-1, 1].flatMap((k) => [gBox([T.w + 0.03, T.H - 0.04, T.d + 0.03], [k * T.x, 0, 0]), ...[-1, 1].map((q) => gBox([T.w + 0.2, 0.014, T.d + 0.2], [k * T.x, q * (T.H / 2 - 0.02), 0]))])), []);
  const path = useMemo(() => { const Y = T.H / 2 + T.y / 2; return [[-T.x, -Y, f], [-T.x, Y, f], [T.x, Y, f], [T.x, -Y, f]]; }, [f]);
  const n1 = shown(s.N1), n2 = shown(s.N2), a = T.w / 2 + 0.05, b = T.d / 2 + 0.05, h = T.H - 0.09;
  const leads = (x, sign) => [1, -1].map((q) => [[x, cy + q * (h / 2 - 0.02), b], [x + sign * 0.1, cy + q * (h / 2 - 0.02), b + 0.08], [sign * 0.82, cy + q * 0.1 - 0.1, 0.42], [sign * (0.82 + q * 0.07), BASE + 0.1, 0.5]]);
  const L1 = leads(-T.x, -1), L2 = leads(T.x, 1);
  return (
    <group>
      <Board w={2.1} />
      <Part k="cekirdek" at={[0, cy + T.H / 2 + T.y + 0.1, 0]}><M g={core} m={MAT.steel} position={[0, cy, 0]} /></Part>
      <M g={bob} m={MAT.paper} position={[0, cy, 0]} />
      <Part k="primer" at={[-T.x - 0.36, cy + 0.26, 0.1]}><Winding a={a} b={b} h={h} turns={n1} position={[-T.x, cy, 0]} /></Part>
      <Part k="sekonder" at={[T.x + 0.36, cy + 0.26, 0.1]}><Winding a={a} b={b} h={h} turns={n2} m={MAT.copper} position={[T.x, cy, 0]} /></Part>
      <group position={[0, cy, 0]}><Flux path={path} n={22} size={0.06} amp={Math.min(1.3, r.B / 1.2)} /></group>
      {L1.map((p, i) => <Cable key={i} pts={p} r={0.012} color={i ? '#15181c' : '#d62828'} />)}
      {L2.map((p, i) => <Cable key={i} pts={p} r={0.012} color={i ? '#15181c' : '#d62828'} />)}
      <Post position={[-0.89, BASE, 0.5]} color="#b02020" /><Post position={[-0.75, BASE, 0.5]} color="#15181c" />
      <Tag position={[-0.82, BASE + 0.26, 0.52]} size={0.05} color="#f3f4f1">{`${fmt(s.V1, 0)} V`}</Tag>
      <Part k="lamba"><Bulb position={[0.82, BASE, 0.5]} glow={Math.min(1, r.V2 / 230) * 0.8 + 0.2} /></Part>
      <Tag position={[0.82, BASE + 0.5, 0.52]} size={0.05} color="#f3f4f1">{`${fmt(r.V2)} V`}</Tag>
    </group>
  );
}

/* ---------- 2. Mantel tipi ---------- */
export function Mantel() {
  const s = useTrafo(), r = single(s);
  const E = { w: 0.3, o: 0.15, x: 0.49, H: 0.6, y: 0.15, d: 0.4 }, cy = BASE + 0.04 + E.y + E.H / 2, f = E.d / 2 + 0.012;
  const core = useMemo(() => coreGeometry({ limbs: [{ x: -0.49, w: 0.15 }, { x: 0, w: 0.3 }, { x: 0.49, w: 0.15 }], H: 0.6, yoke: 0.15, depth: 0.4, n: 44 }), []);
  const bob = useMemo(() => merge([gBox([0.33, 0.57, 0.43]), gBox([0.64, 0.016, 0.76], [0, 0.285, 0]), gBox([0.64, 0.016, 0.76], [0, -0.285, 0])]), []);
  const frame = useMemo(() => {
    const l = [];
    [-1, 1].forEach((x) => [-1, 1].forEach((y) => { l.push(gCyl(0.016, 0.016, 0.5, [x * 0.49, y * 0.375, 0], [PI / 2, 0, 0], 12)); [-1, 1].forEach((z) => l.push(gCyl(0.032, 0.032, 0.022, [x * 0.49, y * 0.375, z * 0.225], [PI / 2, 0, 0], 6))); }));
    [-1, 1].forEach((z) => l.push(gBox([1.13, 0.05, 0.012], [0, -0.425, z * 0.207]), gBox([1.13, 0.012, 0.12], [0, -0.456, z * 0.26])));
    return merge(l);
  }, []);
  const loops = useMemo(() => { const Y = 0.375; return [[[-0.08, -Y, f], [-0.08, Y, f], [-0.49, Y, f], [-0.49, -Y, f]], [[0.08, -Y, f], [0.08, Y, f], [0.49, Y, f], [0.49, -Y, f]]]; }, [f]);
  return (
    <group>
      <Board w={1.9} />
      <group position={[0, cy, 0]}>
        <Part k="cekirdek" at={[-0.45, 0.6, 0]}><M g={core} m={MAT.steel} /></Part>
        <M g={bob} m={MAT.paper} /><M g={frame} m={MAT.galv} />
        <Part k="primer" at={[-0.02, 0.2, 0.62]}><Winding a={0.2} b={0.25} h={0.52} turns={shown(s.N1)} /></Part>
        <Part k="sekonder" at={[0.02, -0.14, 0.72]}><Winding a={0.265} b={0.325} h={0.26} turns={Math.max(3, Math.round(shown(s.N2) * 0.8))} m={MAT.copper} position={[0, -0.13, 0]} /></Part>
        {loops.map((p, i) => <Flux key={i} path={p} n={14} size={0.045} amp={Math.min(1.3, r.B / 1.2)} />)}
      </group>
      <Cable pts={[[0, cy + 0.24, 0.25], [-0.2, cy + 0.24, 0.42], [-0.7, 0.3, 0.5], [-0.79, BASE + 0.1, 0.5]]} r={0.011} color="#d62828" />
      <Cable pts={[[0, cy + 0.06, 0.25], [-0.2, cy + 0.06, 0.45], [-0.6, 0.24, 0.52], [-0.65, BASE + 0.1, 0.5]]} r={0.011} color="#15181c" />
      <Cable pts={[[0, cy - 0.03, 0.33], [0.25, cy - 0.03, 0.46], [0.6, 0.28, 0.52], [0.65, BASE + 0.1, 0.5]]} r={0.013} color="#d62828" />
      <Cable pts={[[0, cy - 0.24, 0.33], [0.25, cy - 0.22, 0.44], [0.7, 0.22, 0.5], [0.79, BASE + 0.1, 0.5]]} r={0.013} color="#15181c" />
      {[[-0.79, '#b02020'], [-0.65, '#15181c'], [0.65, '#b02020'], [0.79, '#15181c']].map(([x, c]) => <Post key={x} position={[x, BASE, 0.5]} color={c} />)}
      <Tag position={[-0.72, BASE + 0.24, 0.52]} size={0.05} color="#f3f4f1">{`${fmt(s.V1, 0)} V`}</Tag>
      <Tag position={[0.72, BASE + 0.24, 0.52]} size={0.05} color="#f3f4f1">{`${fmt(r.V2)} V`}</Tag>
    </group>
  );
}

/* ---------- 3. Toroid ---------- */
/** Dikdörtgen kesitli, şerit sargılı halka. */
const ringCore = (R, w, h, rows = 16) => {
  const pts = [[R + w, -h], [R + w, h]];
  for (let i = 0; i <= rows; i++) { const x = R + w - (2 * w * i) / rows; pts.push([x, h - (i % 2) * 0.006], [x - w / rows, h - (i % 2) * 0.006]); }
  pts.push([R - w, -h], [R + w, -h]);
  return lathe(pts, 96);
};
export function Toroid() {
  const s = useTrafo(), r = single(s), y = 0.36, R = 0.5;
  const core = useMemo(() => ringCore(0.5, 0.15, 0.16), []);
  const path = useMemo(() => Array.from({ length: 48 }, (_, i) => [0.5 * Math.cos((i / 48) * PI * 2), 0.17, 0.5 * Math.sin((i / 48) * PI * 2)]), []);
  const end = (q, rr, yy) => [rr * Math.cos(q), yy, rr * Math.sin(q)];
  const n1 = Math.round(50 + s.N1 / 9), n2 = Math.max(5, Math.round(s.N2 / 8));
  return (
    <group>
      <Board w={1.9} d={1.7} />
      <Cyl r={0.36} h={0.03} position={[0, BASE + 0.1, 0]} color="#2a2d31" mat={{ roughness: 0.9 }} seg={48} />
      <group position={[0, y, 0]}>
        <Part k="serit" at={[0.5, 0.36, 0.16]}><M g={core} m={MAT.steel} /></Part>
        <Part k="primer" at={[-0.62, 0.36, 0.1]}><RingWinding R={R} a={0.175} b={0.185} from={0.75} to={5.95} turns={n1} d={Math.min(0.022, 1.65 / n1)} /></Part>
        <Part k="sekonder" at={[0.1, 0.36, -0.55]}><RingWinding R={R} a={0.212} b={0.222} from={2.6} to={5.2} turns={Math.min(n2, 60)} d={0.032} m={MAT.copper} /></Part>
        <Flux path={path} n={26} size={0.055} amp={Math.min(1.3, r.B / 1.2)} />
      </group>
      <Cyl r={0.2} h={0.02} position={[0, y + 0.2, 0]} color="#a9b0b5" mat={{ metalness: 0.8, roughness: 0.35 }} seg={40} />
      <Cyl r={0.025} h={0.5} position={[0, y, 0]} color="#c9ced2" mat={{ metalness: 0.9, roughness: 0.25 }} />
      <Cyl r={0.05} h={0.035} position={[0, y + 0.23, 0]} color="#c9ced2" mat={{ metalness: 0.9, roughness: 0.25 }} seg={6} />
      <Cable pts={[end(0.75, 0.68, y), [0.62, 0.2, 0.62], [0.65, BASE + 0.1, 0.8]]} r={0.011} color="#d62828" />
      <Cable pts={[end(5.95, 0.68, y), [0.82, 0.22, 0.2], [0.79, BASE + 0.1, 0.8]]} r={0.011} color="#15181c" />
      <Cable pts={[end(2.6, 0.72, y), [-0.72, 0.2, 0.55], [-0.65, BASE + 0.1, 0.8]]} r={0.014} color="#d62828" />
      <Cable pts={[end(5.2, 0.72, y), [-0.1, 0.12, -0.75], [-0.84, 0.12, -0.5], [-0.84, 0.12, 0.5], [-0.79, BASE + 0.1, 0.8]]} r={0.014} color="#15181c" />
      {[[-0.79, '#15181c'], [-0.65, '#b02020'], [0.65, '#b02020'], [0.79, '#15181c']].map(([x, c]) => <Post key={x} position={[x, BASE, 0.8]} color={c} />)}
      <Tag position={[0.72, BASE + 0.22, 0.82]} size={0.05} color="#f3f4f1">{`${fmt(s.V1, 0)} V`}</Tag>
      <Tag position={[-0.72, BASE + 0.22, 0.82]} size={0.05} color="#f3f4f1">{`${fmt(r.V2)} V`}</Tag>
    </group>
  );
}

/* ---------- 4. Üç fazlı aktif kısım ---------- */
const A = { dx: 0.345, d: 0.15, H: 0.48 };
export function Active({ labels = true, cut = true }) {
  const cy = A.d + A.H / 2 + 0.05;
  const g = useMemo(() => {
    const X = [-A.dx, 0, A.dx], steel = [], bolts = [], wood = [], lv = [], hv = [], paper = [];
    const cuts = cut ? [0, 1.5, 2.7] : [0, 0, 0];
    X.forEach((x, i) => {
      const at = 0.55;
      hv.push(coilGeometry({ ri: 0.128, ro: 0.163, h: A.H - 0.07, rows: 46, cut: cuts[i], at }).translate(x, 0, 0));
      lv.push(coilGeometry({ ri: 0.084, ro: 0.108, h: A.H - 0.03, rows: 16, cut: i === 2 && cut ? 1.2 : 0, at }).translate(x, 0, 0));
      paper.push(lathe([[0.117, -A.H / 2 + 0.005], [0.117, A.H / 2 - 0.005]], 40, at + cuts[i] * 0.4, PI * 2 - cuts[i] * 0.8).translate(x, 0, 0));
      for (let k = 0; k < 8; k++) [-1, 1].forEach((q) => wood.push(gBox([0.05, 0.03, 0.022], [x + Math.cos((k * PI) / 4) * 0.135, q * (A.H / 2 - 0.018), Math.sin((k * PI) / 4) * 0.135], [0, -(k * PI) / 4, 0])));
    });
    [-1, 1].forEach((q) => [-1, 1].forEach((z) => {
      const y = q * (A.H / 2 + A.d / 2), zz = z * (A.d / 2 + 0.014);
      steel.push(gBox([0.98, 0.1, 0.009], [0, y, zz]), gBox([0.98, 0.009, 0.045], [0, y + 0.05, zz + z * 0.022]), gBox([0.98, 0.009, 0.045], [0, y - 0.05, zz + z * 0.022]));
      [-0.45, -0.17, 0.17, 0.45].forEach((x) => bolts.push(gCyl(0.014, 0.014, 0.014, [x, y, zz + z * 0.011], [PI / 2, 0, 0], 6)));
    }));
    [-0.45, 0.45].forEach((x) => [-1, 1].forEach((z) => bolts.push(gCyl(0.008, 0.008, A.H + A.d * 2 + 0.02, [x * 1.04, 0, z * 0.115], [0, 0, 0], 10))));
    [-0.4, 0.4].forEach((x) => steel.push(gBox([0.06, 0.05, 0.3], [x, -A.H / 2 - A.d - 0.025, 0])));
    return { core: coreGeometry({ limbs: X.map((x) => ({ x, w: A.d })), H: A.H, yoke: A.d, depth: A.d, round: true, n: 26 }), steel: merge(steel), bolts: merge(bolts), wood: merge(wood), lv: merge(lv), hv: merge(hv), paper: merge(paper) };
  }, [cut]);
  const paths = useMemo(() => [-A.dx, 0, A.dx].map((x) => [[x, -A.H / 2, 0.175], [x, A.H / 2, 0.175]]), []);
  const top = A.H / 2 - 0.04, zf = 0.175;
  return (
    <group position={[0, cy, 0]}>
      <Part k="cekirdek" at={[-0.52, 0.36, 0.1]} when={labels}><M g={g.core} m={MAT.steel} /></Part>
      <Part k="sikma" at={[0.56, -0.33, 0.12]} when={labels}><M g={g.steel} m={{ color: '#3f5a6b', metalness: 0.4, roughness: 0.5 }} /></Part>
      <M g={g.bolts} m={MAT.galv} /><M g={g.wood} m={MAT.wood} /><M g={g.paper} m={MAT.paper} />
      <Part k="og" at={[-0.6, 0.06, 0.1]} when={labels}><M g={g.hv} m={MAT.enamel} /></Part>
      <Part k="ag" at={[0.6, 0.02, 0.14]} when={labels}><M g={g.lv} m={MAT.copper} /></Part>
      {/* OG üçgen: bir bobinin altı, sonrakinin üstüne */}
      <Part k="ucgen" at={[-0.17, -0.2, 0.3]} when={labels}>
        {[0, 1].map((i) => { const x = (i - 1) * A.dx; return <Cable key={i} pts={[[x, -top, 0.16], [x + 0.03, -top, zf + 0.02], [x + A.dx - 0.03, top, zf + 0.02], [x + A.dx, top, 0.16]]} r={0.006} color="#d9b98a" />; })}
        <Cable pts={[[A.dx, -top, 0.16], [A.dx, -top, zf + 0.045], [-A.dx, top, zf + 0.045], [-A.dx, top, 0.16]]} r={0.006} color="#d9b98a" />
        {[-A.dx, 0, A.dx].map((x) => <Cable key={x} pts={[[x, top, 0.16], [x, top + 0.06, 0.19], [x, A.H / 2 + A.d + 0.1, 0.14]]} r={0.007} color="#d9b98a" />)}
      </Part>
      {/* AG çıkışları ve yıldız noktası (arkada) */}
      {[-A.dx, 0, A.dx].map((x) => <Box key={x} size={[0.05, 0.34, 0.008]} position={[x + 0.05, A.H / 2 + 0.14, -0.125]} {...{ mat: MAT.copper }} />)}
      <Part k="yildiz" at={[0.12, 0.47, -0.14]} when={labels}>
        <Box size={[0.86, 0.05, 0.008]} position={[-0.03, A.H / 2 + 0.2, -0.145]} mat={MAT.copper} />
        {[-A.dx, 0, A.dx].map((x) => <Box key={x} size={[0.04, 0.2, 0.008]} position={[x - 0.04, A.H / 2 + 0.1, -0.135]} mat={MAT.copper} />)}
        <Box size={[0.05, 0.16, 0.008]} position={[-0.44, A.H / 2 + 0.26, -0.145]} mat={MAT.copper} />
      </Part>
      {labels && paths.map((p, i) => <Flux key={i} path={p} closed={false} n={6} size={0.04} phase={(i * 2 * PI) / 3} />)}
    </group>
  );
}

/* ---------- 5. Yağlı hermetik dağıtım trafosu ---------- */
const K = { L: 1.16, W: 0.5, y0: 0.2, H: 0.93 };
export function Oil({ labels = true, plate = true }) {
  const xray = useTrafo((s) => s.xray), S = useTrafo((s) => s.S), U1 = useTrafo((s) => s.U1);
  const r = power({ S, U1, load: 50 }, false);
  const top = K.y0 + K.H;
  const g = useMemo(() => {
    const tank = [], fit = [], bolts = [], base = [], yb = K.y0 + K.H / 2;
    tank.push(gBox([K.L, K.H, K.W], [0, yb, 0]));
    const fin = (n, len, along) => { for (let i = 0; i < n; i++) { const q = -len / 2 + (i + 0.5) * (len / n); [-1, 1].forEach((k) => tank.push(along ? gBox([0.013, 0.72, 0.16], [q, yb - 0.02, k * (K.W / 2 + 0.08)]) : gBox([0.12, 0.72, 0.013], [k * (K.L / 2 + 0.06), yb - 0.02, q]))); } };
    fin(27, K.L - 0.06, true); fin(11, K.W - 0.06, false);
    // dalgaların uçlarını birleştiren takviye çubukları
    [0.24, -0.24].forEach((y) => { [-1, 1].forEach((k) => fit.push(gCyl(0.006, 0.006, K.L - 0.04, [0, yb + y, k * (K.W / 2 + 0.162)], [0, 0, PI / 2], 8), gCyl(0.006, 0.006, K.W - 0.04, [k * (K.L / 2 + 0.122), yb + y, 0], [PI / 2, 0, 0], 8))); });
    tank.push(gBox([K.L + 0.12, 0.014, K.W + 0.12], [0, top - 0.008, 0]), gBox([K.L + 0.12, 0.014, K.W + 0.12], [0, top + 0.01, 0]));
    for (let i = 0; i < 15; i++) [-1, 1].forEach((k) => bolts.push(gCyl(0.011, 0.011, 0.05, [-K.L / 2 + 0.01 + i * ((K.L - 0.02) / 14), top, k * (K.W / 2 + 0.035)], [0, 0, 0], 6)));
    for (let i = 0; i < 6; i++) [-1, 1].forEach((k) => bolts.push(gCyl(0.011, 0.011, 0.05, [k * (K.L / 2 + 0.035), top, -K.W / 2 + 0.05 + i * 0.08], [0, 0, 0], 6)));
    // kaldırma kulakları
    [-1, 1].forEach((x) => [-1, 1].forEach((z) => fit.push(gBox([0.1, 0.09, 0.014], [x * 0.45, top + 0.06, z * 0.2]), gCyl(0.03, 0.03, 0.018, [x * 0.45, top + 0.1, z * 0.2], [PI / 2, 0, 0], 20))));
    // taban profilleri, tekerlekler
    [-1, 1].forEach((z) => base.push(gBox([K.L + 0.1, 0.07, 0.07], [0, 0.165, z * 0.26])));
    [-1, 1].forEach((x) => [-1, 1].forEach((z) => base.push(gCyl(0.065, 0.065, 0.04, [x * 0.4, 0.065, z * 0.26], [PI / 2, 0, 0], 24), gCyl(0.08, 0.08, 0.012, [x * 0.4, 0.068, z * 0.26 - 0.024], [PI / 2, 0, 0], 24), gBox([0.05, 0.1, 0.07], [x * 0.4, 0.11, z * 0.26]))));
    const hv = bushingGeometry({ h: 0.4, r: 0.03, R: 0.062, n: 8 }), lv = bushingGeometry({ h: 0.15, r: 0.026, R: 0.042, n: 3 });
    const HX = [-0.36, 0, 0.36], LX = [-0.36, -0.12, 0.12, 0.36], metal = [], brass = [];
    HX.forEach((x) => {
      metal.push(gCyl(0.07, 0.075, 0.022, [x, top + 0.028, 0.12], [0, 0, 0], 28));
      brass.push(gCyl(0.011, 0.011, 0.1, [x, top + 0.47, 0.12], [0, 0, 0], 12), gCyl(0.02, 0.02, 0.018, [x, top + 0.46, 0.12], [0, 0, 0], 6), gCyl(0.02, 0.02, 0.014, [x, top + 0.49, 0.12], [0, 0, 0], 6));
      // ark boynuzları
      metal.push(gCyl(0.005, 0.005, 0.15, [x, top + 0.39, 0.2], [0.75, 0, 0], 8), gCyl(0.005, 0.005, 0.12, [x, top + 0.09, 0.22], [-0.6, 0, 0], 8));
    });
    LX.forEach((x) => { metal.push(gCyl(0.048, 0.052, 0.016, [x, top + 0.025, -0.15], [0, 0, 0], 24)); brass.push(gCyl(0.016, 0.016, 0.06, [x, top + 0.2, -0.15], [0, 0, 0], 14), gBox([0.05, 0.09, 0.012], [x, top + 0.25, -0.15])); });
    return {
      tank: merge(tank), fit: merge(fit), bolts: merge(bolts), base: merge(base), metal: merge(metal), brass: merge(brass),
      hv: merge(HX.map((x) => hv.clone().translate(x, top + 0.035, 0.12))), lv: merge(LX.map((x) => lv.clone().translate(x, top + 0.03, -0.15))),
    };
  }, [top]);
  return (
    <group>
      <Part k="kazan" at={[-0.86, 0.75, 0.2]} when={labels}><M g={g.tank} m={MAT.tank} ghost={xray} opacity={0.06} /><M g={g.fit} m={MAT.tank} ghost={xray} /></Part>
      <M g={g.bolts} m={MAT.galv} /><M g={g.base} m={MAT.dark} /><M g={g.metal} m={MAT.galv} /><M g={g.brass} m={MAT.brass} />
      <Part k="ogbusing" at={[-0.1, top + 0.64, 0.14]} when={labels}><M g={g.hv} m={MAT.porcelain} /></Part>
      <Part k="agbusing" at={[0.5, top + 0.38, -0.16]} when={labels}><M g={g.lv} m={MAT.porcelain} /></Part>
      {['2N', '2U', '2V', '2W'].map((t, i) => <Tag key={t} position={[-0.36 + i * 0.24, top + 0.255, -0.14]} size={0.022} color="#1b1f24">{t}</Tag>)}
      <Part k="kademe" at={[-0.74, top + 0.2, 0]} when={labels} position={[0, 0, 0]}>
        <Cyl r={0.035} h={0.06} position={[-0.5, top + 0.045, 0]} color="#c8a24c" mat={MAT.brass} /><Cyl r={0.05} h={0.03} position={[-0.5, top + 0.09, 0]} color="#23272c" seg={8} /><Box size={[0.09, 0.016, 0.02]} position={[-0.5, top + 0.112, 0]} color="#e8c547" />
      </Part>
      <Part k="termo" at={[0.79, top + 0.2, 0.1]} when={labels}>
        <Cyl r={0.018} h={0.08} position={[0.52, top + 0.055, 0]} mat={MAT.brass} />
        <Cyl r={0.055} h={0.035} position={[0.52, top + 0.13, 0.012]} rotation={[PI / 2, 0, 0]} color="#1c2024" seg={32} /><Cyl r={0.048} h={0.004} position={[0.52, top + 0.13, 0.031]} rotation={[PI / 2, 0, 0]} color="#f4f5f2" seg={32} />
        <Box size={[0.006, 0.04, 0.003]} position={[0.512, top + 0.14, 0.035]} rotation={[0, 0, 0.6]} color="#d62828" />
      </Part>
      <Part k="emniyet" at={[0.2, top + 0.22, -0.02]} when={false}>
        <Cyl r={0.03} h={0.07} position={[0.18, top + 0.05, -0.02]} mat={MAT.galv} /><Cyl r={0.042} h={0.03} position={[0.18, top + 0.095, -0.02]} color="#b02020" seg={24} />
        <Cyl r={0.028} h={0.12} position={[-0.18, top + 0.075, -0.02]} mat={MAT.tank} /><Cyl r={0.036} h={0.025} position={[-0.18, top + 0.145, -0.02]} mat={MAT.dark} seg={8} />
      </Part>
      {/* boşaltma vanası ve topraklama */}
      <Cyl r={0.02} h={0.12} position={[0.5, 0.25, K.W / 2 + 0.06]} rotation={[PI / 2, 0, 0]} mat={MAT.brass} />
      <Cyl r={0.032} h={0.02} position={[0.5, 0.25, K.W / 2 + 0.12]} rotation={[PI / 2, 0, 0]} color="#b02020" seg={20} />
      {plate && !xray && (
        <Part k="plaka" at={[0.2, 0.62, 0.56]} when={labels}>
          <Box size={[0.34, 0.24, 0.004]} position={[0.2, 0.72, K.W / 2 + 0.172]} color="#d7dadb" mat={{ metalness: 0.7, roughness: 0.35 }} />
          <Tag position={[0.2, 0.72, K.W / 2 + 0.1755]} size={0.029}>{`${r.size} kVA  Dyn11\n${fmt(U1)} / 0,4 kV\n50 Hz  uk %${r.uk}`}</Tag>
        </Part>
      )}
      {xray && <group position={[0, K.y0 + 0.02, 0]}><Active labels={false} /></group>}
      {xray && <mesh position={[0, K.y0 + (K.H - 0.05) / 2, 0]} raycast={() => null}><boxGeometry args={[K.L - 0.02, K.H - 0.05, K.W - 0.02]} /><meshStandardMaterial color="#e0b040" transparent opacity={0.09} depthWrite={false} /></mesh>}
    </group>
  );
}

/* ---------- 6. Kuru tip ---------- */
export function Dry() {
  const xray = useTrafo((s) => s.xray);
  const D = { dx: 0.54, d: 0.22, H: 1.1 }, cy = 0.3 + D.d + D.H / 2;
  const g = useMemo(() => {
    const X = [-0.54, 0, 0.54], steel = [], bolts = [], res = [], boss = [], lv = [], hv = [], block = [], cu = [], brass = [], fan = [], grill = [];
    X.forEach((x) => {
      const h = 0.94, c = 0.03;
      res.push(lathe([[0.185, -h / 2 + 0.01], [0.2, -h / 2], [0.255 - c, -h / 2], [0.255, -h / 2 + c], [0.255, h / 2 - c], [0.255 - c, h / 2], [0.2, h / 2], [0.185, h / 2 - 0.01], [0.185, -h / 2 + 0.01]], 72).translate(x, 0, 0));
      boss.push(gBox([0.12, 0.86, 0.04], [x, 0, 0.255]));
      [0.41, -0.41].forEach((y) => brass.push(gCyl(0.014, 0.014, 0.06, [x, y, 0.3], [PI / 2, 0, 0], 12), gCyl(0.024, 0.024, 0.014, [x, y, 0.315], [PI / 2, 0, 0], 6)));
      for (let i = 0; i < 6; i++) brass.push(gCyl(0.011, 0.011, 0.05, [x + (i % 2 ? 0.032 : -0.032), 0.11 - i * 0.044, 0.295], [PI / 2, 0, 0], 8));
      hv.push(coilGeometry({ ri: 0.2, ro: 0.238, h: 0.86, rows: 60 }).translate(x, 0, 0));
      lv.push(coilGeometry({ ri: 0.128, ro: 0.163, h: 1.02, rows: 12 }).translate(x, 0, 0));
      for (let k = 0; k < 4; k++) [-1, 1].forEach((q) => block.push(gBox([0.07, 0.07, 0.06], [x + Math.cos(PI / 4 + (k * PI) / 2) * 0.2, q * 0.505, Math.sin(PI / 4 + (k * PI) / 2) * 0.2])));
      cu.push(gBox([0.1, 0.5, 0.014], [x + 0.06, D.H / 2 + 0.16, -0.17]), gBox([0.1, 0.014, 0.16], [x + 0.06, D.H / 2 + 0.41, -0.24]));
      cu.push(gBox([0.06, 0.22, 0.012], [x - 0.07, D.H / 2 + 0.06, -0.17]));
    });
    cu.push(gBox([1.32, 0.07, 0.012], [-0.1, D.H / 2 + 0.17, -0.185]), gBox([0.1, 0.27, 0.014], [-0.78, D.H / 2 + 0.28, -0.185]), gBox([0.1, 0.014, 0.16], [-0.78, D.H / 2 + 0.41, -0.255]));
    [-1, 1].forEach((q) => [-1, 1].forEach((z) => {
      const y = q * (D.H / 2 + D.d / 2), zz = z * 0.128;
      steel.push(gBox([1.5, 0.16, 0.012], [0, y, zz]), gBox([1.5, 0.012, 0.07], [0, y + 0.08, zz + z * 0.034]), gBox([1.5, 0.012, 0.07], [0, y - 0.08, zz + z * 0.034]));
      [-0.69, -0.27, 0.27, 0.69].forEach((x) => bolts.push(gCyl(0.02, 0.02, 0.02, [x, y, zz + z * 0.014], [PI / 2, 0, 0], 6)));
    }));
    [-1, 1].forEach((x) => { steel.push(gBox([0.09, 0.09, 0.9], [x * 0.55, -D.H / 2 - D.d - 0.055, 0])); [-1, 1].forEach((z) => bolts.push(gCyl(0.07, 0.07, 0.045, [x * 0.55, -D.H / 2 - D.d - 0.23, z * 0.36], [0, 0, PI / 2], 24), gBox([0.07, 0.14, 0.05], [x * 0.55, -D.H / 2 - D.d - 0.15, z * 0.36]))); });
    [-1, 1].forEach((z) => { fan.push(gBox([1.5, 0.12, 0.13], [0, -D.H / 2 - 0.13, z * 0.3])); [-0.8, 0.8].forEach((x) => fan.push(gCyl(0.05, 0.05, 0.11, [x, -D.H / 2 - 0.13, z * 0.3], [0, 0, PI / 2], 20))); for (let i = 0; i < 40; i++) grill.push(gBox([0.008, 0.07, 0.006], [-0.7 + i * 0.036, -D.H / 2 - 0.13, z * 0.367])); });
    return { core: coreGeometry({ limbs: X.map((x) => ({ x, w: 0.22 })), H: D.H, yoke: 0.22, depth: 0.22, round: true, n: 34 }), steel: merge(steel), bolts: merge(bolts), res: merge(res), boss: merge(boss), lv: merge(lv), hv: merge(hv), block: merge(block), cu: merge(cu), brass: merge(brass), fan: merge(fan), grill: merge(grill) };
  }, [D.H, D.d]);
  return (
    <group position={[0, cy, 0]}>
      <Part k="cekirdek" at={[-0.95, 0.78, 0]}><M g={g.core} m={{ ...MAT.steel, color: '#4d565f' }} /></Part>
      <Part k="sikma" when={false}><M g={g.steel} m={{ color: '#3c4248', metalness: 0.4, roughness: 0.5 }} /></Part>
      <M g={g.bolts} m={MAT.galv} /><M g={g.block} m={MAT.dark} />
      <Part k="recine" at={[-0.98, 0.15, 0.15]}><M g={g.res} m={MAT.resin} ghost={xray} opacity={0.16} /><M g={g.boss} m={MAT.resin} ghost={xray} opacity={0.16} /></Part>
      <Part k="ag" at={[0.95, 0.2, 0.1]} when={xray}><M g={g.lv} m={MAT.copper} /></Part>
      {xray && <Part k="og" at={[0.98, -0.1, 0.2]}><M g={g.hv} m={MAT.enamel} ghost opacity={0.75} /></Part>}
      <Part k="agbara" at={[0.3, 1.12, -0.25]}><M g={g.cu} m={MAT.copper} /></Part>
      <M g={g.brass} m={MAT.brass} />
      <Part k="kopru" at={[0.54, 0.02, 0.5]}>
        {[-0.54, 0, 0.54].map((x) => <Box key={x} size={[0.085, 0.02, 0.008]} position={[x, 0.0, 0.32]} rotation={[0, 0, 0.6]} mat={MAT.brass} />)}
      </Part>
      {/* üçgen bağlantı çubukları */}
      <Part k="ucgen" at={[-0.27, -0.34, 0.5]}>
        {[0, 1].map((i) => { const x = -0.54 + i * 0.54; return <Cable key={i} pts={[[x, -0.41, 0.33], [x + 0.03, -0.41, 0.36], [x + 0.51, 0.41, 0.36], [x + 0.54, 0.41, 0.33]]} r={0.013} color="#2a2d31" />; })}
        <Cable pts={[[0.54, -0.41, 0.33], [0.54, -0.41, 0.41], [-0.54, 0.41, 0.41], [-0.54, 0.41, 0.33]]} r={0.013} color="#2a2d31" />
      </Part>
      <Part k="fan" at={[0.95, -0.72, 0.4]}><M g={g.fan} m={{ color: '#8b9298', metalness: 0.6, roughness: 0.45 }} /><M g={g.grill} m={MAT.dark} /></Part>
      <Box size={[0.2, 0.14, 0.09]} position={[0.52, D.H / 2 + D.d + 0.1, 0.06]} color="#c9cdd0" mat={{ roughness: 0.5 }} />
      <Tag position={[0.52, D.H / 2 + D.d + 0.1, 0.107]} size={0.026}>{'SICAKLIK\nPT100'}</Tag>
      <Box size={[0.3, 0.12, 0.004]} position={[0, D.H / 2 + D.d / 2, 0.138]} color="#f2c417" />
      <Tag position={[0, D.H / 2 + D.d / 2, 0.142]} size={0.032}>{'DOKUNMA\nÖLÜM TEHLİKESİ'}</Tag>
    </group>
  );
}

/* ---------- 7. Direk üstü ---------- */
const P = { x: 1.35, h: 11, plat: 4.1 };
/** Aktif dersteki kritik parçaları işaretleyen sade vurgu halkası (ince, sitenin sarı vurgu rengi). */
const FocusRing = ({ position, radius = 0.6, rotation = [-PI / 2, 0, 0] }) => (
  <mesh position={position} rotation={rotation} raycast={() => null}>
    <torusGeometry args={[radius, 0.022, 8, 48]} />
    <meshBasicMaterial color="#e8c547" transparent opacity={0.7} toneMapped={false} depthWrite={false} />
  </mesh>
);
export function PoleMount() {
  const conc = useMemo(() => TEX.concrete(1, 5), []);
  const tr = [0, P.plat + 0.08, 0], topY = tr[1] + K.y0 + K.H;
  const HX = [-0.36, 0, 0.36], phase = [-0.8, 0, 0.8], yc = 8.1, yt = 10.4;
  const g = useMemo(() => {
    const st = [], ins = [], cut = [], arr = [], br = [];
    // platform ve travers kirişleri
    [-0.42, 0.42].forEach((z) => st.push(gBox([3.2, 0.14, 0.07], [0, P.plat, z])));
    [-1.1, -0.5, 0.5, 1.1].forEach((x) => st.push(gBox([0.07, 0.08, 0.95], [x, P.plat + 0.03, 0])));
    [-1, 1].forEach((k) => st.push(gBox([0.06, 1.1, 0.06], [k * 1.02, P.plat - 0.42, 0], [0, 0, -k * 0.72])));
    [[yt, 0.16], [yc, 0.2], [yc - 1.25, 0.2]].forEach(([y, z]) => st.push(gBox([3.1, 0.1, 0.08], [0, y, z])));
    const pin = bushingGeometry({ h: 0.34, r: 0.04, R: 0.09, n: 4 }), post = bushingGeometry({ h: 0.3, r: 0.03, R: 0.06, n: 5 }), sa = bushingGeometry({ h: 0.42, r: 0.028, R: 0.06, n: 9 });
    phase.forEach((x) => {
      ins.push(pin.clone().translate(x, yt + 0.05, 0.16));
      ins.push(post.clone().rotateX(PI / 2).translate(x, yc + 0.02, 0.24), post.clone().rotateX(PI / 2).translate(x, yc - 0.42, 0.24));
      cut.push(gCyl(0.026, 0.026, 0.44, [x, yc - 0.2, 0.56], [0.12, 0, 0], 16));
      br.push(gBox([0.05, 0.03, 0.1], [x, yc + 0.02, 0.56]), gBox([0.05, 0.03, 0.1], [x, yc - 0.42, 0.56]));
      st.push(gBox([0.06, 0.5, 0.03], [x, yc - 0.2, 0.235]));
      arr.push(sa.clone().translate(x + 0.22, yc - 1.2, 0.2)); br.push(gCyl(0.02, 0.02, 0.04, [x + 0.22, yc - 0.76, 0.2], [0, 0, 0], 10));
    });
    return { st: merge(st), ins: merge(ins), cut: merge(cut), arr: merge(arr), br: merge(br) };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Arka plan evleri: düşük doygunluklu nötr tonlar; elektrik ekipmanı ve etiketler öne çıksın.
  const houses = [[-9, -13, 1, '#b3b1ab'], [3, -14, 2, '#adaca8'], [14, -12, 3, '#a9aead']];
  const bundle = (pts) => [['#15181c', 0, 0], ['#15181c', 0.026, 0.016], ['#15181c', -0.026, 0.016], ['#9aa1a6', 0, 0.04]].map(([c, dx, dy], i) => <Cable key={i} pts={pts.map(([x, y, z]) => [x + dx, y + dy, z])} r={0.024} color={c} tubular={24} />);
  return (
    <group>
      {/* Düz, mat, nötr zemin: ekipman ve etiketler öne çıksın; çim/peyzaj yok. */}
      <Ground size={[300, 300]} plain />
      {[-P.x, P.x].map((x) => <Cyl key={x} r={0.13} rb={0.2} h={P.h} position={[x, P.h / 2, 0]} mat={{ ...pbr(conc), map: null, color: '#a4a7a6' }} seg={28} />)}
      <M g={g.st} m={{ color: '#8c9499', metalness: 0.5, roughness: 0.5 }} /><M g={g.ins} m={{ color: '#6b3a26', metalness: 0.05, roughness: 0.18 }} /><M g={g.br} m={MAT.brass} />
      <Part k="ayirici" at={[-1.75, yc - 0.1, 0.6]}><M g={g.cut} m={{ color: '#f2e6c8', roughness: 0.35, emissive: '#6b4c1a', emissiveIntensity: 0.3 }} /></Part>
      <FocusRing position={[0, yc - 0.1, 0.56]} radius={1.02} />
      <Part k="parafudr" at={[1.95, yc - 1.0, 0.3]}><M g={g.arr} m={{ color: '#a9bcc9', roughness: 0.4, emissive: '#263a48', emissiveIntensity: 0.4 }} /></Part>
      <FocusRing position={[0.22, yc - 1.38, 0.2]} radius={1.02} />
      <Part k="hat" at={[-3.2, yt + 0.75, 0.16]}>
        {phase.map((x) => <Cable key={x} pts={[[x * 1.1 - 34, yt + 1.2, 12], [x * 1.04 - 12, yt + 0.1, 4.3], [x, yt + 0.41, 0.16], [x * 1.04 + 12, yt + 0.1, -4], [x * 1.1 + 34, yt + 1.2, -11.6]]} r={0.04} color="#2f363b" mat={{ metalness: 0.5, roughness: 0.45 }} tubular={30} />)}
      </Part>
      {/* hat → ayırıcı → buşing, parafudr kolu */}
      {phase.map((x, i) => (
        <group key={x}>
          <Cable pts={[[x, yt + 0.41, 0.16], [x, yt + 0.1, 0.55], [x, yc + 0.5, 0.75], [x, yc + 0.04, 0.6]]} r={0.024} color="#c07a3e" mat={{ metalness: 0.55, roughness: 0.4 }} />
          <Cable pts={[[x, yc - 0.42, 0.6], [x * 0.9, yc - 1.0, 0.7], [HX[i], topY + 1.0, 0.4], [HX[i], topY + 0.5, 0.12]]} r={0.024} color="#c07a3e" mat={{ metalness: 0.55, roughness: 0.4 }} />
          <Cable pts={[[x + 0.22, yc - 0.74, 0.2], [x + 0.12, yc - 0.7, 0.45], [x * 0.92, yc - 0.85, 0.69]]} r={0.02} color="#c07a3e" mat={{ metalness: 0.55, roughness: 0.4 }} />
        </group>
      ))}
      <group position={tr}><Oil labels={false} plate={false} /></group>
      <FocusRing position={[0, P.plat + 0.16, 0]} radius={1.0} />
      {/* AG inişi ve pano */}
      {[-0.36, -0.12, 0.12, 0.36].map((x, i) => <Cable key={x} pts={[[x, topY + 0.26, -0.15], [x + 0.05, topY + 0.42, -0.4], [1.0 + i * 0.05, topY + 0.3, -0.36], [1.28 + i * 0.045, topY - 0.3, -0.25], [1.28 + i * 0.045, P.plat - 0.5, -0.21], [1.28 + i * 0.045, 2.1, -0.24]]} r={0.03} color={['#15181c', '#d62828', '#d62828', '#d62828'][i]} />)}
      <Part k="agpano" at={[2.2, 1.9, 0.2]}>
        <Box size={[0.8, 1.05, 0.34]} position={[P.x, 1.6, 0.36]} mat={{ color: '#9aa5aa', metalness: 0.35, roughness: 0.45, emissive: '#1b2327', emissiveIntensity: 0.25 }} />
        <Box size={[0.86, 0.05, 0.42]} position={[P.x, 2.148, 0.37]} mat={{ color: '#e8c547', metalness: 0.2, roughness: 0.45, emissive: '#6b5a14', emissiveIntensity: 0.3 }} />
        <Box size={[0.006, 0.98, 0.006]} position={[P.x, 1.6, 0.532]} color="#4c5358" /><Box size={[0.03, 0.12, 0.03]} position={[P.x + 0.06, 1.6, 0.545]} color="#23272c" />
        <Box size={[0.26, 0.2, 0.004]} position={[P.x - 0.2, 1.82, 0.533]} color="#f2c417" /><Tag position={[P.x - 0.2, 1.82, 0.537]} size={0.045}>{'ÖLÜM\nTEHLİKESİ'}</Tag>
        <Tag position={[P.x + 0.18, 1.95, 0.533]} size={0.05}>400/230 V</Tag>
      </Part>
      <Cyl r={0.05} h={4.6} position={[P.x + 0.1, 4.4, -0.2]} mat={MAT.galv} seg={16} />
      <Part k="aghat" at={[2.9, 6.7, -2.4]}>
        {houses.map(([hx, hz], i) => <group key={hx}>{bundle([[P.x + 0.1, 6.65, -0.2], [P.x + (hx - P.x) * 0.5, 5.75 - i * 0.1, hz * 0.4], [hx, 5.6, hz + 3.1]])}</group>)}
      </Part>
      <Part k="toprak" at={[-2.1, 0.7, 0.3]}>
        <Cable pts={[[-0.7, P.plat + 0.3, 0.3], [-1.1, P.plat, 0.3], [-P.x, P.plat - 0.3, 0.19], [-P.x, 0.2, 0.22], [-P.x - 0.25, 0.04, 0.5]]} r={0.026} color="#d4c23e" mat={{ metalness: 0.35, roughness: 0.45 }} />
        <Cyl r={0.035} h={0.3} position={[-P.x - 0.25, 0.08, 0.5]} mat={MAT.copper} />
      </Part>
      <FocusRing position={[P.x, 0.035, 0.36]} radius={0.72} />
      <FocusRing position={[-P.x - 0.25, 0.04, 0.5]} radius={0.38} />
      <Box size={[0.34, 0.26, 0.01]} position={[-P.x, 2.6, 0.2]} color="#f2c417" /><Tag position={[-P.x, 2.6, 0.207]} size={0.055}>{'ÖLÜM\nTEHLİKESİ'}</Tag>
      {houses.map(([x, z, seed, c]) => <Block key={x} position={[x, 0, z]} size={[8, 6, 6]} floors={2} color={c} seed={seed} />)}
    </group>
  );
}

/* ---------- 8. Akım trafosu ---------- */
export function CurrentTx() {
  const s = useTrafo(), xray = s.xray, I2 = (s.I1 * 5) / s.ct, y = 0.78;
  const g = useMemo(() => {
    const sh = new Shape(), w = 0.46, h = 0.5, r = 0.07;
    sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h); sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
    const hole = new Path(); hole.absarc(0, 0, 0.21, 0, PI * 2, true); sh.holes.push(hole);
    const body = new ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 48 }).translate(0, 0, -0.15);
    const bolts = []; [-0.75, 0.75].forEach((z) => [-0.07, 0.07].forEach((x) => bolts.push(gCyl(0.03, 0.03, 0.03, [x, 0.06, z], [0, 0, 0], 6), gCyl(0.016, 0.016, 0.16, [x, 0.02, z], [0, 0, 0], 12))));
    const foot = [-1, 1].flatMap((k) => [gBox([0.14, 0.03, 0.3], [k * 0.46, -0.525, 0])]);
    return { body, core: ringCore(0.32, 0.055, 0.09, 8).rotateX(PI / 2), bolts: merge(bolts), foot: merge(foot) };
  }, []);
  const path = useMemo(() => Array.from({ length: 40 }, (_, i) => [0.32 * Math.cos((i / 40) * PI * 2), 0.32 * Math.sin((i / 40) * PI * 2), 0.18]), []);
  const turns = Math.round(s.ct / 5), q = -Math.min(1.1, s.I1 / s.ct) * 1.5 + 0.75;
  return (
    <group>
      <Board w={2.6} d={2.0} />
      <group position={[-0.35, y, 0]}>
        <Part k="bara" at={[0.1, 0.28, 0.85]}><Box size={[0.26, 0.08, 2.0]} mat={MAT.copper} /><M g={g.bolts} m={MAT.galv} /></Part>
        <Part k="ctgovde" at={[-0.62, 0.3, 0.2]}><M g={g.body} m={{ color: '#2c3136', roughness: 0.5 }} ghost={xray} opacity={0.16} /><M g={g.foot} m={MAT.dark} /></Part>
        {xray && <Part k="serit"><M g={g.core} m={MAT.steel} /></Part>}
        {xray && <Part k="sekonder" at={[-0.6, -0.1, 0.2]}><RingWinding R={0.32} a={0.072} b={0.108} from={0.1} to={PI * 2 - 0.1} turns={turns} d={Math.min(0.024, 1.5 / turns)} rotation={[PI / 2, 0, 0]} /></Part>}
        {xray && <Flux path={path} n={16} size={0.05} amp={Math.max(0.25, s.I1 / s.ct)} />}
        {!xray && <><Tag position={[0, -0.36, 0.167]} size={0.07} color="#f3f4f1">{`${s.ct}/5 A`}</Tag><Tag position={[-0.34, 0.37, 0.167]} size={0.05} color="#f3f4f1">P1</Tag></>}
        <Part k="ctuc" at={[0.3, 0.75, 0]}>
          {[[-0.12, 'S1'], [0.12, 'S2']].map(([x, t]) => <group key={t} position={[x, 0.515, 0]}><Cyl r={0.045} h={0.05} position={[0, 0.02, 0]} mat={MAT.dark} /><Cyl r={0.024} h={0.07} position={[0, 0.07, 0]} mat={MAT.brass} seg={6} /><Tag position={[0, -0.07, 0.167]} size={0.045} color="#f3f4f1">{t}</Tag></group>)}
        </Part>
      </group>
      <Cable pts={[[-0.47, y + 0.6, 0], [-0.3, y + 0.82, 0.1], [0.5, y + 0.7, 0.2], [0.72, 0.5, 0.12], [0.72, 0.4, 0.12]]} r={0.013} color="#d62828" />
      <Cable pts={[[-0.23, y + 0.6, 0], [-0.1, y + 0.72, 0.05], [0.7, y + 0.6, 0.1], [0.98, 0.5, 0.12], [0.98, 0.4, 0.12]]} r={0.013} color="#15181c" />
      {/* ibreli ampermetre */}
      <Part k="alet" at={[0.95, 0.98, 0.42]} position={[0, 0, 0]}>
        <Box size={[0.62, 0.6, 0.22]} position={[0.85, BASE + 0.3, 0.3]} color="#1d2125" mat={{ roughness: 0.4 }} />
        <Box size={[0.54, 0.4, 0.006]} position={[0.85, BASE + 0.36, 0.414]} color="#f4f5f0" />
        {Array.from({ length: 11 }, (_, i) => { const a = 0.75 - i * 0.15; return <Box key={i} size={[0.006, i % 5 ? 0.03 : 0.05, 0.003]} position={[0.85 - Math.sin(a) * 0.27, BASE + 0.2 + Math.cos(a) * 0.27, 0.419]} rotation={[0, 0, a]} color="#1d2125" shadow={false} />; })}
        <group position={[0.85, BASE + 0.2, 0.423]} rotation={[0, 0, q]}><Box size={[0.008, 0.25, 0.003]} position={[0, 0.125, 0]} color="#d62828" shadow={false} /></group>
        <Tag position={[0.85, BASE + 0.09, 0.415]} size={0.055} color="#f3f4f1">{`${fmt(I2, 2)} A`}</Tag>
        <Tag position={[0.85, BASE + 0.29, 0.42]} size={0.04}>{`0-${s.ct} A`}</Tag>
      </Part>
    </group>
  );
}

export const MODELS = { temel: Temel, mantel: Mantel, toroid: Toroid, ucfaz: Active, yagli: Oil, kuru: Dry, direk: PoleMount, akim: CurrentTx };
