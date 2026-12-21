'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, CatmullRomCurve3, ConeGeometry, DoubleSide, Shape, ShapeGeometry, TubeGeometry, Vector3 } from 'three';
import { Box, Cable, Cyl, Ground, Tag } from '../parts';
import { gBox, merge, rng } from '../geo';
import { useLp } from './store';
import { cone, down, earth, fmt, mesh, sphere, sphereR, spd } from './data';
import { Bld, Dim, M, MAT, Part } from './parts';

const PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const Glow = ({ color = '#ffe066', ...p }) => <meshBasicMaterial color={color} toneMapped={false} transparent {...p} />;
const Rod = ({ at = [0, 0, 0], h = 1, r = 0.03 }) => (
  <group position={at}>
    <Cyl r={r} h={h} position={[0, h / 2, 0]} mat={MAT.steel} />
    <Cyl r={0.002} rb={r} h={0.14} position={[0, h + 0.07, 0]} mat={MAT.steel} seg={12} />
  </group>
);
const jag = (x0, y0, z0, x1, y1, z1, n, amp, seed) => {
  const r = rng(seed);
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = i === 0 || i === n ? 0 : amp; return [x0 + (x1 - x0) * t + (r() - 0.5) * a, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t + (r() - 0.5) * a]; });
};
const tube = (pts, r) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, 'catmullrom', 0.2), pts.length * 3, r, 6);
const draw = (m, p) => { if (m) m.geometry.setDrawRange(0, Math.floor(clamp(p) * m.geometry.parameters.tubularSegments) * 36); };

/* ---------- 1. Yıldırım nasıl oluşur ---------- */
export function Yildirim() {
  const I = useLp((s) => s.I), r = sphereR(I), top = 11.4, ys = top + Math.min(r * 0.2, 28), cy = 48;
  const g = useMemo(() => ({
    lead: tube(jag(0, cy, 0, 0.4, ys, 0, 28, 2.6, 3), 0.12),
    br: tube(jag(0.2, cy - 10, 0, -9, cy - 24, 3, 9, 2, 11), 0.07),
    st: [tube(jag(0, top, 0, 0.4, ys, 0, 10, 0.8, 5), 0.07), tube(jag(4, 10.2, 3, 4.3, 17, 3, 6, 0.8, 8), 0.05), tube(jag(-4, 10.2, -3, -4.4, 15.5, -3, 6, 0.8, 9), 0.05)],
  }), [ys]);
  const lead = useRef(), br = useRef(), st = [useRef(), useRef(), useRef()], light = useRef(), tip = useRef(), cloud = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % 8, f = t > 4.1 && t < 4.4 ? 1 : t >= 4.4 && t < 5.2 ? Math.exp(-(t - 4.4) * 4) : 0;
    draw(lead.current, t / 3.4); draw(br.current, (t - 0.6) / 3);
    st.forEach((q, i) => draw(q.current, i === 0 ? (t - 3.2) / 0.9 : (t - 3.1 - i * 0.1) / 1.2 * (i === 0 ? 1 : 0.55)));
    const op = t < 4.1 ? 0.85 : t < 5.4 ? 1 - clamp((t - 4.4) / 1) : 0;
    if (lead.current) { lead.current.material.opacity = op; lead.current.scale.set(1 + f * 3, 1, 1 + f * 3); lead.current.visible = op > 0.01; }
    if (br.current) { br.current.material.opacity = op * 0.8; br.current.visible = op > 0.01; }
    st.forEach((q) => { if (q.current) { q.current.visible = t > 3.1 && t < 5; q.current.material.opacity = f > 0 ? 1 : 0.8; } });
    if (light.current) light.current.intensity = f * 2500;
    if (cloud.current) cloud.current.emissiveIntensity = 0.05 + f * 1.2;
    if (tip.current) { tip.current.visible = t > 2.6 && t < 4.1; tip.current.material.opacity = 0.12 + 0.06 * Math.sin(t * 8); }
  });
  const T = (ref, geo, c) => <mesh ref={ref} geometry={geo}><Glow color={c} depthWrite={false} /></mesh>;
  return (
    <group>
      <Part k="bulut" at={[0, cy + 14, 0]}>
        {[[0, 0, 0, 17], [-16, -1, 3, 13], [15, -1, -3, 14], [-6, 1, -9, 12], [7, 1, 8, 13], [-24, -2, -2, 9], [23, -2, 2, 9]].map(([x, y, z, rr], i) => (
          <mesh key={i} position={[x, cy + 4 + y, z]} scale={[1, 0.42, 1]}><sphereGeometry args={[rr, 20, 14]} /><meshStandardMaterial ref={i === 0 ? cloud : undefined} color="#323944" roughness={1} emissive="#9db4e8" emissiveIntensity={0.05} /></mesh>
        ))}
        <Tag position={[-8, cy - 1.5, 17]} size={3}>{'− − − −'}</Tag>
        <Tag position={[-8, cy + 12, 17]} size={3} color="#ffd0a0">{'+ + + +'}</Tag>
      </Part>
      <Part k="oncu" at={[0.4, ys + 3, 0]}>{T(lead, g.lead, '#cfe0ff')}{T(br, g.br, '#9fb8ee')}</Part>
      <Part k="karsi" at={[2.6, 14, 0]}>{g.st.map((s, i) => <group key={i}>{T(st[i], s, '#ffd27a')}</group>)}</Part>
      <mesh ref={tip} position={[0.4, ys, 0]} visible={false}><sphereGeometry args={[ys - top, 28, 20]} /><Glow color="#9fc2ff" opacity={0.12} depthWrite={false} /></mesh>
      <Tag position={[9.5, ys, 0]} size={1.5} color="#cfe0ff">{`r ≈ ${fmt(r, 0)} m\n(şema ölçeksiz)`}</Tag>
      <pointLight ref={light} position={[0, top + 3, 0]} color="#bcd4ff" distance={90} intensity={0} />
      <group position={[0, 0, 0]}>
        <Bld L={8} W={6} H={10} />
        <Part k="yaka" at={[0, top + 1.6, 0]}><Rod at={[0, 10.3, 0]} h={1.1} r={0.05} /></Part>
      </group>
    </group>
  );
}

/* ---------- 2. Risk ve toplama alanı ---------- */
export function Risk() {
  const L = useLp((s) => s.L), W = useLp((s) => s.W), H = useLp((s) => s.H);
  const d = 3 * H;
  const geo = useMemo(() => {
    const a = L / 2, b = W / 2, sh = new Shape();
    sh.moveTo(-a, b + d); sh.lineTo(a, b + d); sh.absarc(a, b, d, PI / 2, 0, true); sh.lineTo(a + d, -b); sh.absarc(a, -b, d, 0, -PI / 2, true);
    sh.lineTo(-a, -b - d); sh.absarc(-a, -b, d, -PI / 2, -PI, true); sh.lineTo(-a - d, b); sh.absarc(-a, b, d, PI, PI / 2, true);
    const pts = sh.getPoints(20).map((p) => new Vector3(p.x, 0, -p.y));
    return { fill: new ShapeGeometry(sh, 24), line: new BufferGeometry().setFromPoints(pts) };
  }, [L, W, d]);
  return (
    <group>
      <Ground size={[260, 260]} />
      <Part k="alan" at={[0, 1.2, W / 2 + d + 4]}>
        <mesh geometry={geo.fill} rotation={[-PI / 2, 0, 0]} position={[0, 0.08, 0]}><meshBasicMaterial color="#e8c547" transparent opacity={0.3} depthWrite={false} side={DoubleSide} /></mesh>
        <lineLoop geometry={geo.line} position={[0, 0.12, 0]}><lineBasicMaterial color="#ffd84a" toneMapped={false} /></lineLoop>
      </Part>
      <Bld L={L} W={W} H={H} />
      <Dim x0={L / 2} x1={L / 2 + d} y={0.4} z={0} text={`3H = ${fmt(d, 0)} m`} size={Math.max(1, H * 0.25)} />
      <Dim x0={-L / 2 - 0.1} x1={-L / 2 - 0.1} y={H} z={W / 2 + 1} text={`H = ${fmt(H, 0)} m`} size={Math.max(1, H * 0.2)} />
    </group>
  );
}

/* ---------- 3. Yakalama uçları ---------- */
export function Uc() {
  const wire = useMemo(() => [[2, 1.7, 0], [2.6, 1.6, 0], [3.2, 1.55, 0], [3.8, 1.6, 0], [4.4, 1.7, 0]], []);
  return (
    <group>
      <Box size={[10, 0.2, 3]} position={[0.9, 0.1, 0]} color="#8f8c85" mat={{ roughness: 0.95 }} />
      <Part k="franklin" at={[-3, 2.2, 0]}>
        <Rod at={[-3, 0.2, 0]} h={1.6} r={0.025} />
        <Cable pts={[[-3, 0.25, 0.03], [-3, 0.22, 0.6], [-3, 0.2, 1.4]]} r={0.012} color="#d98a52" />
      </Part>
      <Part k="ese" at={[0, 2.2, 0]}>
        <Cyl r={0.02} h={1.1} position={[0, 0.75, 0]} mat={MAT.steel} />
        <Cyl r={0.085} h={0.28} position={[0, 1.4, 0]} mat={MAT.steel} seg={24} />
        {[0, 1, 2].map((i) => <Cyl key={i} r={0.11} h={0.025} position={[0, 1.31 + i * 0.09, 0]} mat={{ color: '#c2c7cc', metalness: 0.7, roughness: 0.3 }} seg={28} />)}
        <Cyl r={0.003} rb={0.03} h={0.3} position={[0, 1.69, 0]} mat={MAT.steel} seg={14} />
        <Cable pts={[[0, 0.25, 0.03], [0, 0.22, 0.6], [0, 0.2, 1.4]]} r={0.012} color="#d98a52" />
      </Part>
      <Part k="askiTel" at={[3.2, 2.2, 0]}>
        <Rod at={[2, 0.2, 0]} h={1.45} r={0.02} />
        <Rod at={[4.4, 0.2, 0]} h={1.45} r={0.02} />
        <Cable pts={wire.map(([x, y, z]) => [x, y + 0.2, z])} r={0.007} color="#b9c0c6" mat={{ metalness: 0.8, roughness: 0.3 }} />
      </Part>
      <Tag position={[-3, 2.5, 0]} size={0.1}>{'çap ≥ 16 mm'}</Tag>
    </group>
  );
}

/* ---------- 4. Yuvarlanan küre ---------- */
export function Kure() {
  const cls = useLp((s) => s.cls), hr = useLp((s) => s.hr), sx = useLp((s) => s.s);
  const L = 14, W = 10, H = 10, r = sphere({ cls, hr, s: sx, L }), R = r.R;
  const xs = useMemo(() => Array.from({ length: r.n }, (_, i) => -L / 2 + i * r.sa), [r.n, r.sa]);
  const gr = useRef(), mark = useRef();
  useFrame(({ clock }) => {
    const span = L / 2 + 28, ph = (clock.elapsedTime % 16) / 8, x = (ph < 1 ? ph : 2 - ph) * 2 * span - span;
    let yc = R, hit = false;
    xs.forEach((xi) => { yc = Math.max(yc, H + hr + Math.sqrt(Math.max(0, R * R - (x - xi) ** 2))); });
    if (Math.abs(x) <= L / 2 && H + R > yc) { yc = H + R; hit = true; }
    if (gr.current) gr.current.position.set(x, yc, 0);
    if (mark.current) { mark.current.visible = hit; mark.current.position.set(x, H + 0.3, 0); }
  });
  const bad = r.sa / 2 > 0 && !r.ok;
  return (
    <group>
      <Ground size={[300, 300]} />
      <Bld L={L} W={W} H={H} />
      <Part k="kuruncu" at={[0, H + hr + 2.2, 0]}>{xs.map((x) => <Rod key={x} at={[x, H + 0.15, 0]} h={hr} r={0.16} />)}</Part>
      {bad && (
        <Part k="temas" at={[0, H + 3.4, 0]}>
          {xs.slice(0, -1).map((x, i) => <mesh key={i} position={[x + r.sa / 2, H + 0.2, 0]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[1.1, 24]} /><meshBasicMaterial color="#ff3b30" toneMapped={false} transparent opacity={0.8} /></mesh>)}
        </Part>
      )}
      <group ref={gr}>
        <Part k="kure" at={[0, R * 0.55, 0]}>
          <mesh><sphereGeometry args={[R, 56, 36]} /><meshBasicMaterial color="#7fb2ff" transparent opacity={0.09} depthWrite={false} /></mesh>
          {[[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]].map((rot, i) => <mesh key={i} rotation={rot}><torusGeometry args={[R, 0.12, 6, 110]} /><meshBasicMaterial color="#a9ceff" toneMapped={false} /></mesh>)}
        </Part>
      </group>
      <mesh ref={mark} visible={false}><sphereGeometry args={[0.8, 16, 12]} /><meshBasicMaterial color="#ff3b30" toneMapped={false} /></mesh>
      <Tag position={[0, H + hr + 4.8, 0]} size={1.4} color={r.ok ? '#b9f5c0' : '#ffb4ac'}>{r.ok ? `δ = ${fmt(r.dip, 2)} m ≤ ${fmt(hr, 1)} m` : `δ = ${fmt(r.dip, 2)} m > ${fmt(hr, 1)} m`}</Tag>
    </group>
  );
}

/* ---------- 5. Koruma açısı ---------- */
export function Aci() {
  const cls = useLp((s) => s.cls), h = useLp((s) => s.h), dx = useLp((s) => s.dx);
  const c = cone({ cls, h }), H = 6;
  const geo = useMemo(() => { const g = new ConeGeometry(Math.max(0.01, c.r0), h, 64, 1, true); g.translate(0, -h / 2, 0); return g; }, [c.r0, h]);
  const inside = Math.abs(dx) + 0.8 <= (c.r0 * (h - 1.6)) / h;
  return (
    <group>
      <Ground size={[200, 200]} />
      <Bld L={10} W={7} H={H} />
      <Part k="koni" at={[0, H + h + 1.6, 0]}>
        <mesh geometry={geo} position={[0, H + h, 0]}><meshBasicMaterial color={c.ok ? '#5ad1c8' : '#ff6a5a'} transparent opacity={0.17} depthWrite={false} side={DoubleSide} /></mesh>
      </Part>
      <Part k="franklin"><Rod at={[0, H + 0.15, 0]} h={h} r={Math.max(0.05, h * 0.006)} /></Part>
      <Box size={[1.6, 1.6, 1.6]} position={[dx, H + 0.8, 0]} color={inside ? '#3da35d' : '#c0392b'} mat={{ roughness: 0.5 }} />
      <Dim x0={0} x1={c.r0} y={H + 0.3} z={4.2} text={`r₀ = ${fmt(c.r0, 1)} m`} size={Math.max(0.8, h * 0.12)} />
      <Tag position={[0, H + h + 2.4, 0]} size={Math.max(0.8, h * 0.1)} color="#cdeeea">{`α = ${fmt(c.alpha, 0)}°`}</Tag>
    </group>
  );
}

/* ---------- 6. Kafes ---------- */
export function Kafes() {
  const cls = useLp((s) => s.cls), L = 20, W = 12, H = 10, m = mesh({ cls, L, W });
  const g = useMemo(() => {
    const t = [], y = H + 0.32, w = 0.07;
    for (let i = 1; i < m.nx; i++) t.push(gBox([w, w, W], [-L / 2 + i * m.cx, y, 0]));
    for (let j = 1; j < m.nz; j++) t.push(gBox([L, w, w], [0, y, -W / 2 + j * m.cz]));
    const ring = [gBox([L, 0.11, 0.11], [0, y, W / 2]), gBox([L, 0.11, 0.11], [0, y, -W / 2]), gBox([0.11, 0.11, W], [L / 2, y, 0]), gBox([0.11, 0.11, W], [-L / 2, y, 0])];
    return { grid: t.length ? merge(t) : null, ring: merge(ring) };
  }, [m.nx, m.nz, m.cx, m.cz]);
  return (
    <group>
      <Ground size={[200, 200]} />
      <Bld L={L} W={W} H={H} />
      <Part k="mesh" at={[0, H + 1.7, 0]}>{g.grid && <M g={g.grid} m={MAT.copper} />}</Part>
      <Part k="cevre" at={[L / 2 + 1, H + 1.3, W / 2]}><M g={g.ring} m={MAT.copper} /></Part>
      <Part k="bag" at={[-5, H + 2.5, 2]}>
        <Box size={[1.4, 0.9, 1.1]} position={[-5, H + 0.75, 2]} color="#aab0b6" mat={{ metalness: 0.6, roughness: 0.4 }} />
        <Cable pts={[[-5, H + 0.5, 1.45], [-5, H + 0.4, 2.8], [-5, H + 0.34, 3.2]]} r={0.04} color="#4fae3d" />
        <Box size={[0.9, 2.4, 0.9]} position={[5, H + 1.5, -2]} color="#9a9a96" mat={{ roughness: 0.8 }} />
        <Cable pts={[[5, H + 0.4, -2.6], [5, H + 0.36, -3.4], [5, H + 0.34, -4]]} r={0.04} color="#4fae3d" />
      </Part>
    </group>
  );
}

/* ---------- 7. İniş iletkenleri ---------- */
function Pulses({ paths, H, period = 2.6 }) {
  const refs = useRef([]);
  useFrame(({ clock }) => paths.forEach((p, i) => {
    const m = refs.current[i]; if (!m) return;
    const q = ((clock.elapsedTime / period + i * 0.13) % 1) * 1.5;
    m.visible = q < 1; m.position.set(p[0], H * (1 - q), p[1]);
  }));
  return paths.map((_, i) => <mesh key={i} ref={(el) => { refs.current[i] = el; }}><sphereGeometry args={[0.16, 12, 10]} /><Glow /></mesh>);
}
const perim = (t, L, W) => {
  const P = 2 * (L + W);
  t = ((t % P) + P) % P;
  if (t < L) return [-L / 2 + t, W / 2, 0, 1];
  t -= L; if (t < W) return [L / 2, W / 2 - t, 1, 0];
  t -= W; if (t < L) return [L / 2 - t, -W / 2, 0, -1];
  t -= L; return [-L / 2, -W / 2 + t, -1, 0];
};
export function Inis() {
  const cls = useLp((s) => s.cls), km = useLp((s) => s.km), l = useLp((s) => s.l), xray = useLp((s) => s.xray);
  const L = 14, W = 9, H = 12, d = down({ cls, km, l, L, W });
  const pos = useMemo(() => Array.from({ length: d.n }, (_, i) => perim(i * d.spacing, L, W)), [d.n, d.spacing]);
  const roof = useMemo(() => merge([gBox([L + 0.3, 0.1, 0.1], [0, H + 0.4, W / 2]), gBox([L + 0.3, 0.1, 0.1], [0, H + 0.4, -W / 2]), gBox([0.1, 0.1, W], [L / 2, H + 0.4, 0]), gBox([0.1, 0.1, W], [-L / 2, H + 0.4, 0])]), []);
  const s = clamp(d.s, 0.1, 6);
  return (
    <group>
      <Ground size={[200, 200]} />
      <Bld L={L} W={W} H={H} ghost={xray} />
      <Part k="cevre" at={[0, H + 1.2, W / 2 + 0.2]}><M g={roof} m={MAT.copper} /></Part>
      <Part k="inis" at={[pos[0][0] + pos[0][2] * 0.3, H * 0.7, pos[0][1] + pos[0][3] * 0.3 + 0.4]}>
        {pos.map(([x, z, nx, nz], i) => <Cyl key={i} r={0.045} h={H + 0.4} position={[x + nx * 0.08, (H + 0.4) / 2, z + nz * 0.08]} mat={MAT.copper} seg={10} />)}
      </Part>
      <Part k="klemens" at={[pos[1][0] + pos[1][2] * 0.5, 1.8, pos[1][1] + pos[1][3] * 0.5]}>
        {pos.map(([x, z, nx, nz], i) => <Box key={i} size={[0.2, 0.3, 0.12]} position={[x + nx * 0.18, 1.8, z + nz * 0.18]} color="#4fae3d" />)}
      </Part>
      <Part k="boru">
        {pos.map(([x, z, nx, nz], i) => <Cyl key={i} r={0.11} h={2} position={[x + nx * 0.15, 1, z + nz * 0.15]} color="#2f3338" mat={{ transparent: true, opacity: 0.55 }} seg={14} />)}
      </Part>
      <Pulses paths={pos.map(([x, z, nx, nz]) => [x + nx * 0.08, z + nz * 0.08])} H={H + 0.4} />
      <Part k="ayirma" at={[L / 2 + 5, 6.2, 0]}>
        <Cyl r={0.045} h={H} position={[L / 2 + 4, H / 2, 0]} mat={MAT.copper} seg={10} />
        <Cyl r={0.12} h={H} position={[L / 2 + 4 + s, H / 2, 0]} color="#3a78c2" mat={{ metalness: 0.4, roughness: 0.5 }} seg={14} />
        <Dim x0={L / 2 + 4} x1={L / 2 + 4 + s} y={H * 0.5} z={0} text={`s = ${fmt(d.s, 2)} m`} size={0.5} />
      </Part>
      <Tag position={[0, H + 2.4, 0]} size={0.8} color="#ffe9a0">{`${d.n} iletken, ${fmt(d.spacing, 1)} m aralık`}</Tag>
    </group>
  );
}

/* ---------- 8. Topraklama ---------- */
export function Toprak() {
  const rho = useLp((s) => s.rho), Lr = useLp((s) => s.Lr), n = useLp((s) => s.n), Ie = useLp((s) => s.Ie), xray = useLp((s) => s.xray);
  const e = earth({ rho, Lr, n, I: Ie });
  const A = 8, B = 5.4, dep = -0.8;
  const ring = useMemo(() => merge([gBox([A * 2, 0.1, 0.1], [0, dep, B]), gBox([A * 2, 0.1, 0.1], [0, dep, -B]), gBox([0.1, 0.1, B * 2], [A, dep, 0]), gBox([0.1, 0.1, B * 2], [-A, dep, 0])]), []);
  const rebar = useMemo(() => {
    const t = [];
    for (let x = -7; x <= 7; x += 1) t.push(gBox([0.04, 0.04, 8.6], [x, -0.25, 0]));
    for (let z = -4; z <= 4; z += 1) t.push(gBox([14.4, 0.04, 0.04], [0, -0.25, z]));
    return merge(t);
  }, []);
  const corners = [[-A, B], [A, B], [A, -B], [-A, -B]].slice(0, n);
  const rip = useRef([]);
  useFrame(({ clock }) => rip.current.forEach((m, i) => {
    if (!m) return;
    const q = ((clock.elapsedTime / 3 + i / 4) % 1), r = 0.4 + q * 7;
    m.scale.setScalar(r); m.material.opacity = 0.7 * (1 - q);
  }));
  return (
    <group>
      <mesh position={[0, -4.5, 0]}><boxGeometry args={[40, 9, 30]} /><meshStandardMaterial color="#6e5a3e" roughness={1} transparent opacity={xray ? 0.16 : 0.55} depthWrite={false} /></mesh>
      <Part k="temel" at={[0, 0.4, B + 2.4]}>
        <Box size={[14.6, 0.4, 9]} position={[0, -0.2, 0]} color="#a9a59c" mat={{ transparent: true, opacity: 0.6 }} />
        <M g={rebar} m={{ color: '#7d4a2a', metalness: 0.6, roughness: 0.6 }} />
      </Part>
      <Box size={[14.6, 3, 9]} position={[0, 1.5, 0]} color="#bdb9b0" mat={{ transparent: true, opacity: 0.28, depthWrite: false }} />
      <Part k="halka" at={[-A - 1.5, dep + 0.6, 0]}><M g={ring} m={MAT.copper} /></Part>
      <Part k="cubuk" at={[A + 0.6, dep - Lr * 0.55, B]}>
        {corners.map(([x, z], i) => <Cyl key={i} r={0.045} h={Lr} position={[x, dep - Lr / 2, z]} mat={MAT.copper} seg={10} />)}
      </Part>
      {[[-A, B], [A, B], [A, -B], [-A, -B]].map(([x, z], i) => <Cyl key={i} r={0.05} h={3.8} position={[x, 1.1, z]} mat={MAT.copper} seg={10} />)}
      <Pulses paths={[[-A, B], [A, B], [A, -B], [-A, -B]]} H={3} period={2.2} />
      <Part k="potansiyel" at={[-A - 4.5, 0.3, B + 2]}>
        {[0, 1, 2, 3].map((i) => <mesh key={i} ref={(el) => { rip.current[i] = el; }} position={[-A, 0.05, B]} rotation={[-PI / 2, 0, 0]}><ringGeometry args={[0.96, 1, 64]} /><Glow color="#ffd84a" depthWrite={false} /></mesh>)}
      </Part>
      <Dim x0={-A} x1={-A - 1} y={0.15} z={B + 1.5} text="adım: 1 m" size={0.4} />
      <Tag position={[0, -Lr - 2.2, B + 3]} size={0.6} color="#ffe9a0">{`R = ${fmt(e.R, 1)} Ω  ·  U = ${fmt(e.U, 0)} kV`}</Tag>
    </group>
  );
}

/* ---------- 9. SPD ---------- */
export function Spd() {
  const cls = useLp((s) => s.cls), cat = useLp((s) => s.cat), Up = useLp((s) => s.Up);
  const r = spd({ cls, cat, Up });
  const X = [-3.6, 0, 3.6], col = ['#c0392b', '#2d6cdf', '#2f9e44'];
  const pulse = useRef(), sp = useRef([]);
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime % 5) / 3, x = -7 + clamp(t) * 10.6;
    if (pulse.current) { pulse.current.visible = t < 1; pulse.current.position.set(x, 2.55, 0.45); pulse.current.scale.setScalar(x < -3.6 ? 1 : x < 0 ? 0.7 : 0.45); }
    sp.current.forEach((m, i) => { if (m) m.visible = t < 1.15 && Math.abs(x - X[i]) < 0.5; });
  });
  return (
    <group>
      <Box size={[16, 5.6, 0.2]} position={[0, 2.8, -0.8]} color="#9b9a94" mat={{ roughness: 0.95 }} />
      <Box size={[16, 0.1, 5]} position={[0, -0.05, 1]} color="#6e7176" mat={{ roughness: 0.9 }} />
      {[[-7, 2.5, '#2b2f33'], [-3.6, 2.5, '#2b2f33']].map(([x, y, c], i) => <Cable key={i} pts={[[x, y, 0.3], [x + 1.8, y + 0.15, 0.3], [x + 3.6 - 1.0, y, 0.3]]} r={0.035} color={c} />)}
      <Cable pts={[[0, 2.5, 0.3], [1.8, 2.65, 0.3], [3.6, 1.4, 0.35]]} r={0.035} color="#2b2f33" />
      {[['ana', 0], ['dagitim', 1]].map(([k, i]) => (
        <Part key={k} k={k} at={[X[i], 3.9, 0.4]}>
          <Box size={[2.1, 3.1, 0.7]} position={[X[i], 1.55, 0]} color="#c6cacd" mat={{ metalness: 0.4, roughness: 0.5 }} />
          {[-0.5, 0, 0.5].map((dx) => <Box key={dx} size={[0.36, 0.95, 0.12]} position={[X[i] + dx, 1.9, 0.4]} color={col[i]} mat={{ roughness: 0.4 }} />)}
          <Box size={[1.7, 0.18, 0.06]} position={[X[i], 1.2, 0.37]} color="#2b2f33" />
          <Tag position={[X[i], 2.8, 0.37]} size={0.13} color="#23272c">{i === 0 ? 'TİP 1' : 'TİP 2'}</Tag>
        </Part>
      ))}
      <Part k="priz" at={[3.6, 2.5, 0.8]}>
        <Box size={[1.9, 0.12, 1]} position={[3.6, 0.8, 0.6]} color="#b98d58" mat={{ roughness: 0.8 }} />
        {[-0.8, 0.8].map((dx) => <Box key={dx} size={[0.08, 0.8, 0.08]} position={[3.6 + dx, 0.4, 0.6]} color="#555" />)}
        <Box size={[0.95, 0.6, 0.06]} position={[3.6, 1.2, 0.5]} color="#14181c" />
        <Box size={[0.4, 0.26, 0.03]} position={[3.6, 0.9, 0.55]} color="#14181c" />
        <Box size={[0.5, 0.1, 0.2]} position={[3.0, 0.92, 0.95]} color={col[2]} mat={{ roughness: 0.4 }} />
        <Cyl r={0.04} h={0.04} position={[3.6, 1.55, 0.56]} rotation={[PI / 2, 0, 0]} color={r.ok ? '#3ddc6a' : '#ff3b30'} mat={{ emissive: r.ok ? '#16a34a' : '#b00000', emissiveIntensity: 1.4 }} seg={12} />
      </Part>
      <Part k="baralar" at={[0, 0.55, 1.2]}>
        <Box size={[12.4, 0.1, 0.12]} position={[-0.4, 0.25, 0.85]} color="#d98a52" mat={{ metalness: 0.7, roughness: 0.3 }} />
        {X.map((x, i) => <Cable key={i} pts={[[x, 1.2 - (i === 2 ? 0.2 : 0), 0.4], [x + 0.1, 0.8, 0.8], [x + 0.1, 0.3, 0.85]]} r={0.03} color="#a6c11b" />)}
      </Part>
      <Part k="boru2" at={[-6.2, 3.4, 0.6]}>
        <Cyl r={0.12} h={3.2} position={[-6.4, 1.6, 0.4]} color="#2f6fb5" mat={{ metalness: 0.4 }} />
        <Cyl r={0.1} h={3.2} position={[-5.8, 1.6, 0.4]} color="#d8b020" mat={{ metalness: 0.3 }} />
        <Cable pts={[[-6.4, 0.7, 0.5], [-6.4, 0.4, 0.8], [-6.2, 0.28, 0.85]]} r={0.03} color="#a6c11b" />
        <Cable pts={[[-5.8, 0.7, 0.5], [-5.8, 0.4, 0.8], [-6.0, 0.28, 0.85]]} r={0.03} color="#a6c11b" />
      </Part>
      <Part k="toprakC" at={[-5.4, 0.1, 1.4]}>
        <Cable pts={[[-5.4, 0.25, 0.85], [-5.4, -0.1, 0.85], [-5.4, -0.6, 0.85]]} r={0.05} color="#a6c11b" />
      </Part>
      <mesh ref={pulse} visible={false}><sphereGeometry args={[0.16, 14, 10]} /><Glow color="#ffb84a" /></mesh>
      {X.map((x, i) => <mesh key={i} ref={(el) => { sp.current[i] = el; }} position={[x, 0.55, 0.9]} visible={false}><sphereGeometry args={[0.2, 12, 10]} /><Glow color="#fff1a8" /></mesh>)}
      <Tag position={[3.6, 2.05, 0.6]} size={0.17} color={r.ok ? '#b9f5c0' : '#ffb4ac'}>{`Up ${fmt(Up, 1)} kV ${r.ok ? '≤' : '>'} ${fmt(r.lim, 1)} kV`}</Tag>
    </group>
  );
}

/* ---------- 10. Sık sorulan senaryolar ---------- */
export function Senaryo() {
  const L = 12, W = 8, H = 6;
  const boltRef = useRef();
  const boltGeo = useMemo(() => tube(jag(-10, 23, -2, -10, 14.2, -2, 12, 1.2, 7), 0.07), []);
  useFrame(({ clock }) => {
    const m = boltRef.current;
    if (!m) return;
    const t = clock.elapsedTime % 8, on = t > 3.2 && t < 4.6;
    m.visible = on;
    if (m.material) m.material.opacity = on ? 0.55 + 0.45 * Math.abs(Math.sin(t * 46)) : 0;
  });
  return (
    <group>
      <Ground size={[180, 180]} />
      <Bld L={L} W={W} H={H} />

      {/* Hassas elektronik odası: saydam kabuk içinde sunucu dolapları */}
      <group position={[0, 0, W / 2 + 2.6]}>
        <Box size={[5, 3, 3.4]} position={[0, 1.5, 0]} color="#9cc7dd" mat={{ transparent: true, opacity: 0.22, depthWrite: false, metalness: 0.1, roughness: 0.25 }} />
        {[-1.05, 1.05].map((x) => (
          <group key={x}>
            <Box size={[0.95, 2.1, 1.1]} position={[x, 1.05, 0]} color="#1d2329" mat={{ metalness: 0.45, roughness: 0.45 }} />
            {[0.65, 1.0, 1.35, 1.7].map((y, i) => (
              <Box key={y} size={[0.5, 0.05, 0.02]} position={[x, y, 0.57]} color={i % 2 ? '#4ade80' : '#e8c547'} mat={{ emissive: i % 2 ? '#22c55e' : '#e8c547', emissiveIntensity: 1.4 }} shadow={false} />
            ))}
          </group>
        ))}
        <Tag position={[0, 3.65, 0]} size={0.55} color="#bfe8ff">Hassas elektronik odası</Tag>
      </group>

      {/* Çatı çubuğu: odanın hizasında, çatının üstünde */}
      <Part k="yaka" when={false} at={[0, H + 3.3, 0]}>
        <Rod at={[0, H + 0.3, 0]} h={2.6} r={0.07} />
        <Cable pts={[[0, H + 0.4, 0.04], [0.12, H, 0.1], [0.12, 0.05, 0.1]]} r={0.04} color="#d98a52" />
        <Tag position={[0, H + 3.5, 0]} size={0.42} color="#c8f5c8">Çatı çubuğu</Tag>
      </Part>

      {/* Duvar çubuğu: çatı kotunun altında kalıyor */}
      <Part k="yaka" when={false} at={[L / 2 + 1.5, H * 0.5, 0]}>
        <Rod at={[L / 2 + 0.12, H * 0.45, 0]} h={2.2} r={0.05} />
        <Box size={[0.3, 0.22, 0.22]} position={[L / 2 + 0.12, H * 0.45 + 0.25, 0]} color="#8d949a" mat={{ metalness: 0.6, roughness: 0.4 }} />
        <Cable pts={[[L / 2 + 0.14, H * 0.45, 0.03], [L / 2 + 0.14, 1, 0.05], [L / 2 + 0.14, 0.05, 0.05]]} r={0.035} color="#d98a52" />
        <Tag position={[L / 2 + 1.9, H * 0.45 + 1.2, 0]} size={0.38} color="#ffd9a8">Duvar çubuğu (alçak)</Tag>
      </Part>

      {/* Daha yüksek direk: yıldırımı kendine çekebilir */}
      <group position={[-10, 0, -2]}>
        <Cyl r={0.1} rb={0.16} h={13} position={[0, 6.5, 0]} mat={MAT.steel} />
        <Box size={[0.7, 0.28, 0.7]} position={[0, 13.1, 0]} color="#9aa3ab" mat={MAT.steel} />
        <Rod at={[0, 13.2, 0]} h={1.1} r={0.05} />
        <Tag position={[0, 14.9, 0]} size={0.45} color="#ffe9a0">Daha yüksek direk</Tag>
      </group>
      <mesh ref={boltRef} geometry={boltGeo} visible={false}>
        <Glow color="#cfe0ff" opacity={0} />
      </mesh>

      {/* Yuvarlanan küre: çatıya çubuktan uzak bir noktada değiyor */}
      <mesh position={[3.5, H + 0.3 + 6, 1.6]}>
        <sphereGeometry args={[6, 36, 24]} />
        <meshBasicMaterial color="#7fb2ff" transparent opacity={0.07} depthWrite={false} />
      </mesh>
      <mesh position={[3.5, H + 0.34, 1.6]} rotation={[-PI / 2, 0, 0]}>
        <circleGeometry args={[0.85, 24]} />
        <meshBasicMaterial color="#ff3b30" toneMapped={false} transparent opacity={0.85} />
      </mesh>
      <Tag position={[3.5, H + 1.6, 1.6]} size={0.4} color="#ffd0c8">Korumasız nokta</Tag>
    </group>
  );
}

export const MODELS = { sistem: Senaryo, seviye: Risk, bakim: Inis, yildirim: Yildirim, risk: Risk, uc: Uc, kure: Kure, aci: Aci, kafes: Kafes, inis: Inis, toprak: Toprak, spd: Spd, senaryo: Senaryo };
