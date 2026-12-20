'use client';
import { useMemo } from 'react';
import { Box, Cable, Cyl, Tag } from '../parts';
import { gBox, merge } from '../geo';
import { useTrafo } from './store';
import { M, MAT, Part } from './parts';
import { Oil } from './models';

const PI = Math.PI;
const W = 4.5, D = 2.2, H = 2.5, T = 0.08, FY = 0.3;
const BAY = { rmu: [-2.25, -0.95], tr: [-0.95, 0.95], ag: [0.95, 2.25] };
const SHELL = { color: '#c9c4b6', metalness: 0, roughness: 0.9 };
const DOOR = { color: '#7d9488', metalness: 0.3, roughness: 0.55 };
const ROOF = { color: '#6e7a72', metalness: 0.1, roughness: 0.75 };
const PANEL = { color: '#cfd3d5', metalness: 0.35, roughness: 0.5 };

/** Çift kanatlı kapının bir kanadı; üst bölümünde havalandırma panjuru vardır. */
function leaf(w) {
  const h = H - 0.38, list = [gBox([w, h, 0.04], [w / 2, h / 2, 0])];
  for (let i = 0; i < 9; i++) [-1, 1].forEach((k) => list.push(gBox([w - 0.14, 0.026, 0.03], [w / 2, h - 0.2 - i * 0.055, k * 0.03], [k * 0.5, 0, 0])));
  return merge(list);
}

export function Kosk() {
  const xray = useTrafo((s) => s.xray);
  const g = useMemo(() => {
    const shell = [], roof = [], strap = [], pit = [], rmu = [], rmuF = [], ag = [], agF = [];
    // temel, zemin, duvarlar
    shell.push(gBox([W + 0.3, FY, D + 0.3], [0, FY / 2, 0]));
    shell.push(gBox([W, H, T], [0, FY + H / 2, -D / 2 + T / 2]));
    [-1, 1].forEach((k) => shell.push(gBox([T, H, D], [k * (W / 2 - T / 2), FY + H / 2, 0])));
    // ön: kapı aralıklarını ayıran dikmeler ve lento
    [-W / 2 + 0.05, -0.95, 0.95, W / 2 - 0.05].forEach((x) => shell.push(gBox([0.1, H, T], [x, FY + H / 2, D / 2 - T / 2])));
    shell.push(gBox([W, 0.38, T], [0, FY + H - 0.19, D / 2 - T / 2]));
    roof.push(gBox([W + 0.34, 0.14, D + 0.34], [0, FY + H + 0.07, 0]), gBox([W + 0.1, 0.1, D + 0.1], [0, FY + H + 0.19, 0]));
    // zemin: yağ çukuru kenarı ve çakıl
    pit.push(gBox([1.9, 0.07, 0.06], [0, FY + 0.035, 0.82]), gBox([1.9, 0.07, 0.06], [0, FY + 0.035, -0.82]), gBox([0.06, 0.07, 1.7], [-0.93, FY + 0.035, 0]), gBox([0.06, 0.07, 1.7], [0.93, FY + 0.035, 0]));
    // topraklama barası: arka duvar boyunca ve ekipmanlara inişler
    strap.push(gBox([W - 0.3, 0.035, 0.012], [0, FY + 0.15, -D / 2 + T + 0.01]));
    [-1.6, 0, 1.6].forEach((x) => strap.push(gBox([0.03, 0.34, 0.012], [x, FY + 0.32, -D / 2 + T + 0.01])));
    // OG hücre: gövde ve üç bölüm
    rmu.push(gBox([1.2, 1.4, 0.75], [-1.6, FY + 0.7, -0.2]));
    [-0.4, 0, 0.4].forEach((dx) => {
      rmuF.push(gBox([0.3, 0.3, 0.012], [-1.6 + dx, FY + 1.05, 0.18]), gBox([0.36, 0.22, 0.02], [-1.6 + dx, FY + 0.2, 0.185]));
    });
    // AG pano: gövde ve ön sıra
    ag.push(gBox([0.9, 1.8, 0.5], [1.6, FY + 0.9, -0.75]));
    [-0.22, 0.22].forEach((dx) => agF.push(gBox([0.4, 1.7, 0.012], [1.6 + dx, FY + 0.9, -0.495])));
    return { shell: merge(shell), roof: merge(roof), pit: merge(pit), strap: merge(strap), rmu: merge(rmu), rmuF: merge(rmuF), ag: merge(ag), agF: merge(agF), lw: { wide: leaf(1.2), half: leaf(0.9) } };
  }, []);
  const A = { fy: FY, ox: 0 }; // yağlı trafo yer seviyesi
  const cableOG = [-0.36, 0, 0.36].map((xb, i) => [[-1.0, 1.55, -0.12 + i * 0.1], [-0.82, 2.0, 0.0 + i * 0.05], [xb - 0.1, 2.18, 0.12], [xb, 2.15, 0.12], [xb, 1.99, 0.12]]);
  const cableAG = [-0.36, -0.12, 0.12, 0.36].map((xl, i) => [[xl, 1.74, -0.15], [xl, 2.32, -0.2 - i * 0.05], [1.2 + i * 0.1, 2.34, -0.7], [1.2 + i * 0.1, 2.1, -0.75]]);
  return (
    <group>
      {/* iskelet: kabuk, çatı, temel */}
      <Part k="kosk" at={[2.3, 3.05, 1.15]}>
        <M g={g.shell} m={SHELL} ghost={xray} opacity={0.07} />
        <M g={g.roof} m={ROOF} ghost={xray} opacity={0.05} />
      </Part>
      {/* kapılar: üçü de çift kanatlı ve açık */}
      <Part k="kapi" at={[3.1, 1.4, 0.2]} position={[0, FY + 0.1, D / 2]}>
        {[
          ['rmu', g.lw.wide, BAY.rmu[0] + 0.05, -3.0, 1],
          ['trl', g.lw.half, BAY.tr[0] + 0.05, -1.57, 1],
          ['trr', g.lw.half, BAY.tr[1] - 0.05, 1.57, -1],
          ['ag', g.lw.wide, BAY.ag[1] - 0.05, 3.0, -1],
        ].map(([k, geo, x, r, s]) => (
          <group key={k} position={[x, 0, 0.02]} rotation={[0, r, 0]} scale={[s, 1, 1]}><M g={geo} m={DOOR} ghost={xray} opacity={0.12} /></group>
        ))}
      </Part>

      {/* OG hücre */}
      <Part k="rmu" at={[-1.6, 2.05, 0.1]}>
        <M g={g.rmu} m={PANEL} ghost={false} />
        <M g={g.rmuF} m={{ color: '#2a2e33', metalness: 0.4, roughness: 0.5 }} />
        {[-0.4, 0, 0.4].map((dx) => (
          <group key={dx}>
            <Cyl r={0.028} h={0.07} position={[-1.6 + dx, FY + 0.82, 0.2]} rotation={[PI / 2, 0, 0]} mat={MAT.galv} seg={16} />
            <Box size={[0.22, 0.03, 0.02]} position={[-1.6 + dx, FY + 0.82, 0.245]} rotation={[0, 0, 0.5]} color="#c82a2a" />
            {[-0.06, 0, 0.06].map((lx) => <Cyl key={lx} r={0.012} h={0.012} position={[-1.6 + dx + lx, FY + 0.62, 0.186]} rotation={[PI / 2, 0, 0]} color="#e8c547" mat={{ emissive: '#7a5d10', emissiveIntensity: 0.6 }} seg={10} />)}
            <Cyl r={0.045} h={0.012} position={[-1.6 + dx, FY + 1.28, 0.186]} rotation={[PI / 2, 0, 0]} color="#101316" seg={18} />
          </group>
        ))}
        <Box size={[0.5, 0.1, 0.004]} position={[-1.6, FY + 1.34, 0.187]} color="#e9e6dc" />
        <Tag position={[-1.6, FY + 1.34, 0.19]} size={0.028}>{'OG HÜCRE 34,5 kV'}</Tag>
      </Part>

      {/* trafo: yağ çukuru ve yağlı trafo */}
      <Part k="kcukur" at={[0, FY + 0.12, 0.95]}>
        <M g={g.pit} m={{ color: '#a8a395', roughness: 0.9 }} />
        <mesh position={[0, FY + 0.012, 0]} receiveShadow><boxGeometry args={[1.8, 0.024, 1.6]} /><meshStandardMaterial color="#77736b" roughness={1} /></mesh>
      </Part>
      <group position={[A.ox, FY + 0.03, 0]}><Oil labels={false} plate={false} /></group>

      {/* kablolar */}
      <Part k="kogkablo" at={[-0.62, 2.3, 0.1]}>
        {cableOG.map((p, i) => <Cable key={i} pts={p} r={0.021} color="#17191c" />)}
        {[-1.9, -1.6, -1.3].map((x) => <Cable key={x} pts={[[x, FY, 0.65], [x, FY + 0.18, 0.5], [x, FY + 0.28, 0.4]]} r={0.021} color="#17191c" />)}
      </Part>
      <Part k="kagkablo" at={[0.8, 2.45, -0.3]}>
        {cableAG.map((p, i) => <Cable key={i} pts={p} r={0.017} color={i === 3 ? '#15181c' : '#c42b2b'} />)}
      </Part>

      {/* AG pano */}
      <Part k="agpano" at={[1.6, 2.35, -0.55]}>
        <M g={g.ag} m={PANEL} />
        <M g={g.agF} m={{ color: '#aab1b5', metalness: 0.35, roughness: 0.5 }} />
        {[-0.22, 0, 0.22].map((dx) => <Cyl key={dx} r={0.05} h={0.012} position={[1.6 + dx, FY + 1.6, -0.484]} rotation={[PI / 2, 0, 0]} color="#f4f5f2" seg={24} />)}
        <Box size={[0.3, 0.2, 0.05]} position={[1.6, FY + 1.18, -0.475]} color="#1e2226" />
        <Box size={[0.07, 0.09, 0.04]} position={[1.6, FY + 1.18, -0.44]} color="#e8c547" />
        {[-0.28, -0.14, 0, 0.14, 0.28].map((dx) => <group key={dx}><Box size={[0.09, 0.14, 0.04]} position={[1.6 + dx, FY + 0.7, -0.475]} color="#23272c" /><Box size={[0.03, 0.05, 0.03]} position={[1.6 + dx, FY + 0.7, -0.45]} color="#d6d6d0" /></group>)}
        {[0.8, 0.45, 0.2].map((y) => <Box key={y} size={[0.7, 0.012, 0.01]} position={[1.6, FY + y + 0.35, -0.488]} color="#6d747a" />)}
        <Box size={[0.5, 0.1, 0.004]} position={[1.6, FY + 1.76, -0.492]} color="#e9e6dc" />
        <Tag position={[1.6, FY + 1.76, -0.488]} size={0.03}>{'AG PANO 400/230 V'}</Tag>
        {[2.0, 2.15, 2.3].map((x) => <Cable key={x} pts={[[x - 0.15, FY + 0.5, -0.75], [x, FY + 0.18, -0.55], [x, FY, -0.2]]} r={0.019} color="#15181c" />)}
      </Part>

      {/* topraklama */}
      <Part k="ktoprak" at={[-0.55, FY + 0.5, -0.98]}>
        <M g={g.strap} m={{ color: '#a6b317', metalness: 0.4, roughness: 0.4 }} />
        {[-1.6, 0, 1.6].map((x) => <Cyl key={x} r={0.02} h={0.02} position={[x, FY + 0.15, -D / 2 + T + 0.02]} rotation={[PI / 2, 0, 0]} mat={MAT.brass} seg={12} />)}
      </Part>

      {/* dış cephedeki uyarı levhası */}
      <group position={[-W / 2 - 0.006, FY + 1.7, 0]} rotation={[0, -PI / 2, 0]}>
        <Box size={[0.4, 0.46, 0.01]} position={[0, 0, 0]} color="#f2c200" />
        <Tag position={[0, 0, 0.008]} size={0.032}>{'TEHLİKE\n34,5 kV\nÖLÜM TEHLİKESİ'}</Tag>
      </group>
    </group>
  );
}
