'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Cable, Cyl, Tag } from '../parts';
import { gBox, gCyl, merge } from '../geo';
import { useTrafo } from './store';
import { M, MAT, Part, bushingGeometry } from './parts';

const PI = Math.PI;
const Z = [-0.55, 0, 0.55];
const CU = (live, earth) => ({ color: earth ? '#5fae4f' : live ? '#f0b13a' : '#8a9199', metalness: 0.7, roughness: 0.3, emissive: live ? '#a86a00' : '#000000', emissiveIntensity: live ? 0.55 : 0 });

/* ---------- Havai hat ve yeraltı kablosu ---------- */
export function Hat() {
  const xray = false;
  const g = useMemo(() => {
    const pin = bushingGeometry({ h: 0.4, r: 0.04, R: 0.1, n: 4 }), ins = [], arm = [], pole = [];
    [-9.5, -3.5].forEach((x) => {
      pole.push(gCyl(0.13, 0.2, 10, [x, 5, 0], [0, 0, 0], 20));
      arm.push(gBox([0.12, 0.1, 2.7], [x, 9.55, 0]));
      [-1, 0, 1].forEach((k) => ins.push(pin.clone().translate(x, 9.6, k * 1.0)));
    });
    // geçiş direği
    pole.push(gCyl(0.14, 0.22, 11, [1.6, 5.5, 0], [0, 0, 0], 20));
    arm.push(gBox([0.12, 0.1, 2.7], [1.6, 10.6, 0]));
    [-1, 0, 1].forEach((k) => ins.push(pin.clone().translate(1.6, 10.65, k * 1.0)));
    return { ins: merge(ins), arm: merge(arm), pole: merge(pole) };
  }, []);
  const sag = (x0, x1, y, z) => [[x0, y, z], [(x0 * 2 + x1) / 3, y - 0.28, z], [(x0 + x1 * 2) / 3, y - 0.28, z], [x1, y, z]];
  const lines = [-1, 0, 1].flatMap((k) => [[-14, -9.5], [-9.5, -3.5], [-3.5, 1.6]].map(([a, b]) => sag(a, b, 10, k * 1.0)));
  const terminals = [-1, 0, 1];
  const SOIL = { color: '#7a6244', roughness: 1 };
  return (
    <group>
      <Part k="hatDirek" at={[-9.5, 10.8, 0]}><M g={g.pole} m={{ color: '#a7a398', roughness: 0.9 }} /><M g={g.arm} m={MAT.galv} /></Part>
      <Part k="hatIzolator" at={[-3.5, 10.6, 1.0]}><M g={g.ins} m={MAT.porcelain} /></Part>
      <Part k="hatIletken" at={[-6.5, 9.4, 1.0]}>{lines.map((p, i) => <Cable key={i} pts={p.map(([x, y, z]) => [x, y + 0.1, z])} r={0.055} color="#cfd5da" mat={{ metalness: 0.65, roughness: 0.35 }} />)}</Part>
      {/* geçiş direği: kablo başlıkları ve parafudr */}
      <Part k="hatGecis" at={[1.6, 11.6, 0]}>
        {terminals.map((k) => (
          <group key={k}>
            <Cyl r={0.07} h={0.6} position={[1.85, 9.6, k * 1.0]} color="#4a4f55" mat={{ metalness: 0.2 }} />
            <Cyl r={0.12} h={0.12} position={[1.85, 9.9, k * 1.0]} color="#d8d8d0" seg={24} />
            <Cable pts={[[1.85, 9.2, k * 1.0], [1.85, 4, k * 1.0], [2.2, 0.2, k * 0.55], [3, -1.1, k * 0.35]]} r={0.07} color="#17191c" />
          </group>
        ))}
      </Part>
      {/* yeraltı: kesit */}
      <Part k="kumYatagi" at={[10, -0.8, 1.9]}>
        <M g={useMemo(() => gBox([11, 1.8, 3.6], [8, -0.9, 0]), [])} m={SOIL} ghost opacity={xray ? 0.12 : 0.45} />
        <M g={useMemo(() => gBox([10.5, 0.28, 0.5], [8, -1.15, 0]), [])} m={{ color: '#d6c48f', roughness: 1 }} ghost={xray} opacity={0.35} />
      </Part>
      <Part k="uyariBandi" at={[7, 0.1, 1.9]}>
        <Box size={[10.5, 0.03, 0.4]} position={[8, -0.45, 0]} color="#d62828" />
        <Box size={[10.5, 0.06, 0.55]} position={[8, -0.7, 0]} color="#9b9a94" />
      </Part>
      <Part k="kabloDemet" at={[8, -1.6, 0.4]}>
        {[[-1.07, -0.09], [-1.07, 0.09], [-1.24, 0]].map(([y, z], i) => (
          <group key={i}>
            <Cyl r={0.075} h={10.5} position={[8, y + 0.04, z]} rotation={[0, 0, PI / 2]} color="#17191c" seg={20} />
            <Cyl r={0.045} h={0.04} position={[2.75, y + 0.04, z]} rotation={[0, 0, PI / 2]} color="#d9885a" mat={MAT.copper} seg={20} />
          </group>
        ))}
        <Tag position={[13.9, -0.5, 1.9]} size={0.45} color="#eef2f4">{'≈ 1 m'}</Tag>
      </Part>
      <Tag position={[-5.5, 12.55, 0]} size={0.56} color="#eef2f4">{'HAVAİ HAT'}</Tag>
      <Tag position={[8, 3.7, 0]} size={0.56} color="#eef2f4">{'YERALTI KABLOSU'}</Tag>
    </group>
  );
}

/* ---------- Kesici ve ayırıcı (etkileşimli) ---------- */
function Swing({ at, open, closed, state, children }) {
  const ref = useRef();
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.z += ((state ? closed : open) - ref.current.rotation.z) * Math.min(1, dt * 9); });
  return <group ref={ref} position={at} rotation={[0, 0, state ? closed : open]}>{children}</group>;
}
const Seg = ({ x0, x1, y = 1.3, z, live, earth }) => <Cyl r={0.032} h={Math.abs(x1 - x0)} position={[(x0 + x1) / 2, y, z]} rotation={[0, 0, PI / 2]} mat={CU(live, earth)} seg={14} />;

export function Sectioner() {
  const iso = useTrafo((s) => s.iso), cb = useTrafo((s) => s.cb), es = useTrafo((s) => s.es), arc = useTrafo((s) => s.arc), tripped = useTrafo((s) => s.tripped);
  const { toggleIso, toggleCb, toggleEs, setHint } = useTrafo.getState();
  const live2 = iso, live3 = iso && cb;
  const base = useMemo(() => merge([gBox([8.6, 0.1, 1.9], [0, 0.05, 0]), gBox([8.6, 0.06, 0.1], [0, 0.13, -0.85])]), []);
  const g = useMemo(() => {
    const post = bushingGeometry({ h: 1.0, r: 0.04, R: 0.085, n: 8 });
    const list = [];
    Z.forEach((z) => [-2.4, -1.4, 1.2, 2.25].forEach((x) => list.push(post.clone().translate(x, 0.3, z))));
    const vi = [];
    Z.forEach((z) => vi.push(gCyl(0.17, 0.17, 0.9, [-0.45, 1.3, z], [0, 0, PI / 2], 28)));
    return { post: merge(list), vi: merge(vi) };
  }, []);
  const lightRef = useRef(), arcRef = useRef();
  useFrame(({ clock }) => { const t = clock.elapsedTime; if (lightRef.current) lightRef.current.intensity = arc ? 30 + 30 * Math.sin(t * 60) ** 2 : 0; if (arcRef.current) arcRef.current.visible = arc; });
  return (
    <group>
      <M g={base} m={MAT.dark} />
      <M g={g.post} m={MAT.porcelain} />
      <pointLight ref={lightRef} position={[-1.9, 1.4, 0]} color="#bfd8ff" distance={8} intensity={0} />
      <mesh ref={arcRef} position={[-1.9, 1.35, 0]} visible={false}><sphereGeometry args={[0.16, 14, 10]} /><meshBasicMaterial color="#cfe6ff" toneMapped={false} /></mesh>

      {/* bara ve ayırıcı */}
      {Z.map((z) => <Seg key={z} x0={-3.5} x1={-2.4} z={z} live />)}
      <Part k="sAyirici" at={[-1.9, 2.2, 0]}>
        {Z.map((z) => (
          <group key={z}>
            <Swing at={[-2.4, 1.36, z]} open={1.25} closed={0} state={iso}>
              <Cyl r={0.03} h={1.0} position={[0.5, 0, 0]} rotation={[0, 0, PI / 2]} mat={CU(true, false)} seg={12} />
            </Swing>
            <Cyl r={0.045} h={0.08} position={[-1.4, 1.36, z]} rotation={[0, 0, PI / 2]} mat={MAT.brass} seg={12} />
          </group>
        ))}
        <mesh position={[-1.9, 1.35, 0]} onClick={() => toggleIso()} onPointerOver={() => setHint('Ayırıcı: tıklayarak aç/kapat')} onPointerOut={() => setHint(null)}><boxGeometry args={[1.5, 0.9, 1.6]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
      </Part>
      {Z.map((z) => <Seg key={'a' + z} x0={-1.4} x1={-0.9} z={z} live={live2} />)}

      {/* kesici: vakum şişeleri */}
      <Part k="kesici" at={[-0.45, 2.15, 0]}>
        <M g={g.vi} m={{ color: '#d9e4e8', metalness: 0.1, roughness: 0.15 }} ghost opacity={0.28} />
        {Z.map((z) => (
          <group key={z}>
            <Cyl r={0.05} h={0.45} position={[-0.675, 1.3, z]} rotation={[0, 0, PI / 2]} mat={CU(live2, false)} seg={14} />
            <Cyl r={0.05} h={0.45} position={[cb ? -0.225 : -0.075, 1.3, z]} rotation={[0, 0, PI / 2]} mat={CU(live3, es)} seg={14} />
            <Cyl r={0.18} h={0.06} position={[-0.9, 1.3, z]} rotation={[0, 0, PI / 2]} mat={MAT.galv} seg={20} />
            <Cyl r={0.18} h={0.06} position={[0.0, 1.3, z]} rotation={[0, 0, PI / 2]} mat={MAT.galv} seg={20} />
          </group>
        ))}
        {/* mekanizma kutusu, kol ve konum göstergesi */}
        <Box size={[1.1, 0.7, 1.7]} position={[-0.45, 0.6, 0]} color="#c4c9cc" mat={{ metalness: 0.4, roughness: 0.5 }} />
        <Box size={[0.4, 0.04, 0.02]} position={[-0.45, 0.65, 0.86]} rotation={[0, 0, cb ? 1.2 : -0.4]} color="#d62828" />
        <Box size={[0.26, 0.12, 0.02]} position={[-0.45, 0.85, 0.86]} color={cb ? '#c0392b' : '#2f9e44'} mat={{ emissive: cb ? '#7a1010' : '#0e5a1f', emissiveIntensity: 0.8 }} />
        <Tag position={[-0.45, 0.85, 0.872]} size={0.06} color="#ffffff">{cb ? 'KAPALI' : 'AÇIK'}</Tag>
        <mesh position={[-0.45, 1.0, 0]} onClick={() => toggleCb()} onPointerOver={() => setHint('Kesici: tıklayarak aç/kapat')} onPointerOut={() => setHint(null)}><boxGeometry args={[1.2, 1.7, 1.8]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
      </Part>
      {Z.map((z) => <Seg key={'c' + z} x0={0.0} x1={2.4} z={z} live={live3} earth={es} />)}

      {/* topraklama ayırıcısı */}
      <Part k="toprakAyirici" at={[1.7, 2.3, 0]}>
        {Z.map((z) => (
          <Swing key={z} at={[1.2, 0.35, z]} open={0} closed={PI / 2} state={es}>
            <Cyl r={0.028} h={1.0} position={[0.5, 0, 0]} rotation={[0, 0, PI / 2]} mat={CU(false, true)} seg={12} />
          </Swing>
        ))}
        <mesh position={[1.5, 1.0, 0]} onClick={() => toggleEs()} onPointerOver={() => setHint('Topraklama: tıklayarak aç/kapat')} onPointerOut={() => setHint(null)}><boxGeometry args={[1.5, 1.5, 1.8]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
      </Part>
      <Box size={[1.5, 0.05, 0.05]} position={[1.7, 0.18, -0.85]} color="#9fb21d" />

      {/* röle */}
      <Part k="role" at={[0.0, 0.62, 0.95]}>
        <Box size={[0.5, 0.36, 0.1]} position={[-1.9, 0.3, 0.95]} color="#23272c" />
        <Cyl r={0.04} h={0.03} position={[-1.78, 0.35, 1.01]} rotation={[PI / 2, 0, 0]} color={tripped ? '#ff4040' : '#2f9e44'} mat={{ emissive: tripped ? '#aa0000' : '#0e5a1f', emissiveIntensity: 1 }} seg={12} />
        <Tag position={[-1.98, 0.35, 1.006]} size={0.045} color="#d8d8d0">{tripped ? 'TRIP' : '50/51'}</Tag>
      </Part>

      {/* yük: trafo ve enerji lambası */}
      <Part k="sebekeYuk" at={[3.6, 1.8, 0]}>
        <Box size={[1.3, 1.1, 1.4]} position={[3.4, 0.65, 0]} color="#7f887b" mat={MAT.tank} />
        {Z.map((z) => <Cyl key={z} r={0.07} h={0.3} position={[2.9, 1.3, z * 0.8]} rotation={[0, 0, PI / 2]} color="#5a2a18" mat={MAT.porcelain} seg={12} />)}
        <Cyl r={0.11} h={0.1} position={[3.4, 1.25, 0]} color={live3 ? '#ffe27a' : '#3a3f45'} mat={{ emissive: live3 ? '#ffd24a' : '#000000', emissiveIntensity: live3 ? 1.6 : 0 }} seg={16} />
      </Part>
      {Z.map((z) => <Seg key={'e' + z} x0={2.4} x1={2.8} z={z} live={live3} earth={es} />)}
      <Tag position={[-3.0, 2.05, 0]} size={0.1}>{'HAT'}</Tag>
    </group>
  );
}
