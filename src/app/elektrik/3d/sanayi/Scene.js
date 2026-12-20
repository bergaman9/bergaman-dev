'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Cyl, Cable, Hot, Tag, Label, Tree, Ground, Round } from '../parts';
import { TEX, pbr } from '../textures';
import { gBox, merge } from '../geo';
import { useCameraTo, AnchorTracker } from '../Stage';
import { Street, Lamp, Car, carColor, carType, Block, Fence, StreetProps, makeGround, obs } from '../world';
import Walker from '../Walker';
import { useInd, analyse, VIEWS, STAGES } from './store';

const PH = ['#d62828', '#d9b81f', '#2d5fd0'];
const AGX = -9.3, KPX = -5.7, MCX = -2.1, PZ = -7.2; // panolar kuzey duvara yaslı
const TAVA_Y = 4.6, TAVA_Z = -6.2;

/** Üç faz iletkeni yan yana: kırmızı, sarı, mavi (L1, L2, L3). */
function TriCable({ pts, live = true, r = 0.03, onClick }) {
  return PH.map((c, i) => {
    const o = (i - 1) * 0.07;
    return <Cable key={i} pts={pts.map(([x, y, z]) => [x + o * 0.7, y, z + o * 0.7])} r={r} color={live ? c : '#444'} mat={{ roughness: 0.55 }} onClick={onClick} />;
  });
}

/** Sandviç panel cephe: dikey nervürler, beton subasman ve saçak profili (malzeme başına tek geometri). */
function Cladding({ H, ghost }) {
  const g = useMemo(() => {
    const rib = [], base = [], trim = [];
    for (let x = -15; x <= 15; x += 0.5) [-8.31, -7.99].forEach((z) => rib.push(gBox([0.06, H - 0.6, 0.03], [x, H / 2 + 0.3, z])));
    for (let z = -7.9; z <= 8; z += 0.5) {
      [14.99, 15.31].forEach((x) => rib.push(gBox([0.03, H - 0.6, 0.06], [x, H / 2 + 0.3, z])));
      if (z < -3.05 || z > -0.95) [-14.99, -15.31].forEach((x) => rib.push(gBox([0.03, H - 0.6, 0.06], [x, H / 2 + 0.3, z])));
    }
    base.push(gBox([30.5, 0.6, 0.4], [0, 0.3, -8.15]), gBox([0.4, 0.6, 16.4], [15.15, 0.3, 0]), gBox([0.4, 0.6, 5], [-15.15, 0.3, -5.5]), gBox([0.4, 0.6, 9], [-15.15, 0.3, 3.5]));
    trim.push(gBox([30.7, 0.16, 0.44], [0, H + 0.05, -8.15]), gBox([0.44, 0.16, 16.6], [15.15, H + 0.05, 0]), gBox([0.44, 0.16, 16.6], [-15.15, H + 0.05, 0]));
    return { rib: merge(rib), base: merge(base), trim: merge(trim) };
  }, [H]);
  const t = { transparent: ghost, opacity: ghost ? 0.2 : 1, depthWrite: !ghost };
  return (
    <>
      <mesh geometry={g.rib} castShadow receiveShadow><meshStandardMaterial color="#c3cacf" roughness={0.5} metalness={0.2} {...t} /></mesh>
      <mesh geometry={g.base} castShadow receiveShadow><meshStandardMaterial color="#8f9396" roughness={0.9} {...t} /></mesh>
      <mesh geometry={g.trim} castShadow receiveShadow><meshStandardMaterial color="#2c5aa0" roughness={0.45} metalness={0.3} {...t} /></mesh>
    </>
  );
}

function Hall() {
  const ghost = useInd((s) => s.ghost);
    const floor = useMemo(() => TEX.concrete(12, 6), []);
  const wallMat = { roughness: 0.55, metalness: 0.15, transparent: ghost, opacity: ghost ? 0.2 : 1, depthWrite: !ghost };
  const H = 7.2;
  return (
    <group>
      {/* zemin: epoksi kaplı beton */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[30.4, 16.4]} />
        <meshStandardMaterial {...pbr(floor, { r: 0.55 })} color="#b9bdc0" />
      </mesh>
      <Box size={[30.4, H, 0.3]} position={[0, H / 2, -8.15]} color="#d9dee1" mat={wallMat} />
      <Box size={[0.3, H, 5]} position={[15.15, H / 2, -5.5]} color="#d9dee1" mat={wallMat} />
      <Box size={[0.3, H, 11]} position={[15.15, H / 2, 2.5]} color="#d9dee1" mat={wallMat} />
      {/* batı duvarı: kablo geçişi için boşluklu */}
      <Box size={[0.3, H, 5]} position={[-15.15, H / 2, -5.5]} color="#d9dee1" mat={wallMat} />
      <Box size={[0.3, H - 6.2, 4]} position={[-15.15, 6.2 + (H - 6.2) / 2, -1]} color="#d9dee1" mat={wallMat} />
      <Box size={[0.3, H, 9]} position={[-15.15, H / 2, 3.5]} color="#d9dee1" mat={wallMat} />
      <Cladding H={H} ghost={ghost} />
      {/* çelik portal çerçeveler */}
      {[-15, -9, -3, 3, 9, 15].map((x) => (
        <group key={x}>
          {[-8, 8].map((z) => <Box key={z} size={[0.3, H + 1, 0.3]} position={[x, (H + 1) / 2, z]} color="#2c5aa0" mat={{ metalness: 0.4, roughness: 0.5 }} />)}
          <Box size={[0.22, 0.22, 16.6]} position={[x, H + 0.9, 0]} color="#2c5aa0" mat={{ metalness: 0.4, roughness: 0.5 }} />
        </group>
      ))}
      {[-8, 8].map((z) => <Box key={z} size={[30.6, 0.2, 0.2]} position={[0, H + 0.9, z]} color="#2c5aa0" mat={{ metalness: 0.4 }} />)}
      {/* kablo tavası */}
      <group>
        <Box size={[26, 0.06, 0.5]} position={[2, TAVA_Y, TAVA_Z]} color="#9aa2a8" mat={{ metalness: 0.8, roughness: 0.35 }} />
        {Array.from({ length: 52 }).map((_, i) => <Box key={i} size={[0.05, 0.02, 0.5]} position={[-10.5 + i * 0.5, TAVA_Y + 0.04, TAVA_Z]} color="#c7ccd0" mat={{ metalness: 0.85 }} shadow={false} />)}
        {[-10, -4, 2, 8, 14].map((x) => <Box key={x} size={[0.04, 1.2, 0.04]} position={[x, TAVA_Y + 0.6, TAVA_Z]} color="#6d747a" shadow={false} />)}
      </group>
      {/* tavan armatürleri */}
      {[-10, -3, 4, 11].map((x) => [-3, 3].map((z) => <Box key={`${x}${z}`} size={[1.4, 0.1, 0.35]} position={[x, 6.6, z]} color="#f4f7ff" mat={{ emissive: '#fff7e0', emissiveIntensity: 1.4 }} shadow={false} />))}
    </group>
  );
}

function LED({ on, color = '#2ee66e', ...p }) {
  return <Box size={[0.05, 0.05, 0.02]} color={on ? color : '#2a2d30'} mat={{ emissive: on ? color : '#000', emissiveIntensity: on ? 2.4 : 0 }} shadow={false} {...p} />;
}

function Cabinet({ x, w = 2.4, h = 2.3, d = 0.8, open = false, children }) {
  const m = { metalness: 0.5, roughness: 0.45 };
  return (
    <group position={[x, 0, PZ]}>
      {open ? (
        <>
          <Box size={[w, h, 0.05]} position={[0, h / 2, -d / 2 + 0.025]} color="#a8b0b6" mat={m} />
          <Box size={[0.05, h, d]} position={[-w / 2 + 0.025, h / 2, 0]} color="#a8b0b6" mat={m} />
          <Box size={[0.05, h, d]} position={[w / 2 - 0.025, h / 2, 0]} color="#a8b0b6" mat={m} />
          <Box size={[w, 0.05, d]} position={[0, h - 0.025, 0]} color="#a8b0b6" mat={m} />
        </>
      ) : (
        <Box size={[w, h, d]} position={[0, h / 2, 0]} color="#a8b0b6" mat={m} />
      )}
      <Box size={[w + 0.06, 0.12, d + 0.06]} position={[0, 0.06, 0]} color="#3a3f44" />
      {children}
    </group>
  );
}

function MainPanel() {
  const s = useInd(), a = analyse(s), hint = s.setHint;
  return (
    <Cabinet x={AGX}>
      <Tag position={[0, 2.05, 0.405]} size={0.09}>ANA DAĞITIM PANOSU · AGDP</Tag>
      <Tag position={[0, 1.78, 0.405]} size={0.07}>{`${a.cos2 ? 'U 400 V · I ' + Math.round(a.I2) + ' A · P ' + Math.round(a.P) + ' kW' : 'ENERJİSİZ'}`}</Tag>
      {/* ana kesici (ACB) */}
      <Hot position={[0, 1.0, 0.42]} onClick={s.clickMain} onHint={hint} hint={s.mainOn ? 'Ana kesici: açmak için tıklayın' : 'Ana kesici: kapatmak için tıklayın'}>
        <Round size={[1.2, 1.1, 0.14]} color="#1f2328" radius={0.04} mat={{ roughness: 0.4 }} />
        <Box size={[0.5, 0.16, 0.06]} position={[0, 0.2, 0.09]} color="#0f3a1a" mat={{ emissive: '#1a8a3c', emissiveIntensity: s.mainOn ? 1.2 : 0.1 }} shadow={false} />
        <Box size={[0.14, 0.32, 0.1]} position={[0, s.mainOn ? -0.1 : -0.28, 0.12]} color={s.mainOn ? '#d62828' : '#8a8f96'} />
        <Tag position={[0, -0.42, 0.075]} size={0.05} color="#fff">3P+N ACB</Tag>
      </Hot>
      {[-0.7, 0.7].map((o) => <group key={o} position={[o + (o < 0 ? -0.15 : 0.15) * 0, 1.9, 0.41]}><LED on={s.mainOn} position={[0, 0, 0]} /></group>)}
      {s.labels && <Label position={[0, 2.6, 0.5]} near={20}>Ana pano</Label>}
    </Cabinet>
  );
}

function CompPanel() {
  const s = useInd(), a = analyse(s), hint = s.setHint;
  return (
    <Cabinet x={KPX} d={0.8} open>
      {/* açık ön: altı kondansatör kademesi */}
      <Box size={[2.2, 2.1, 0.04]} position={[0, 1.2, 0.2]} color="#1b2025" shadow={false} />
      <Hot position={[0, 2.1, 0.41]} onClick={() => { s.set({ comp: !s.comp }); s.show('komp'); s.say(s.comp ? 'Otomatik kompanzasyon kapatıldı: cosφ düşecek.' : 'Otomatik kompanzasyon devrede.', s.comp); }} onHint={hint} hint="Reaktif güç rölesi: otomatik kompanzasyonu aç/kapat">
        <Box size={[0.5, 0.32, 0.06]} color="#10151a" />
        <Tag position={[0, 0.05, 0.035]} size={0.07} color="#9cf0b5">{`cosφ ${a.cos2.toFixed(2).replace('.', ',')}`}</Tag>
        <Tag position={[0, -0.09, 0.035]} size={0.04} color="#9cf0b5">{s.comp ? 'OTOMATİK' : 'KAPALI'}</Tag>
      </Hot>
      {STAGES.map((k, i) => {
        const on = a.stagesOn[i];
        const x = -0.95 + i * 0.38;
        return (
          <group key={i} position={[x, 0.95, 0.22]}>
            {[0, 1].map((r) => <Cyl key={r} r={0.07} h={0.42} position={[0, r * 0.5 - 0.1, 0]} color={on ? '#5f7f9c' : '#6d747a'} mat={{ metalness: 0.5, roughness: 0.35, emissive: on ? '#2a6aa8' : '#000', emissiveIntensity: on ? 0.4 : 0 }} />)}
            <Box size={[0.2, 0.12, 0.08]} position={[0, 0.62, 0]} color="#3d4349" />
            <LED on={on} position={[0, 0.82, 0.04]} />
            <Tag position={[0, 1.0, 0.04]} size={0.04} color="#e7ecef">{`${k} kVAr`}</Tag>
          </group>
        );
      })}
      {s.labels && <Label position={[0, 2.6, 0.5]} near={20}>Kompanzasyon</Label>}
    </Cabinet>
  );
}

function MCC() {
  const s = useInd(), a = analyse(s), hint = s.setHint;
  return (
    <Cabinet x={MCX} w={3.6}>
      <Tag position={[0, 2.05, 0.405]} size={0.09}>MOTOR KONTROL PANOSU</Tag>
      {a.mot.map((m, i) => (
        <Hot key={m.id} position={[-1.1 + i * 1.1, 1.05, 0.41]} onClick={() => s.clickMotor(m.id)} onHint={hint} hint={`${m.tag} ${m.name}: ${m.on ? 'durdurmak' : 'çalıştırmak'} için tıklayın`}>
          <Round size={[0.96, 1.2, 0.08]} color="#c9ced3" radius={0.03} mat={{ metalness: 0.4, roughness: 0.4 }} />
          <Box size={[0.2, 0.2, 0.06]} position={[0.25, 0.3, 0.06]} color={m.run ? '#d62828' : '#2e8f45'} mat={{ roughness: 0.3 }} />
          <LED on={m.run} position={[-0.3, 0.3, 0.05]} />
          <Tag position={[0, -0.1, 0.045]} size={0.06}>{`${m.tag} · ${m.P} kW`}</Tag>
          <Tag position={[0, -0.28, 0.045]} size={0.04}>{`${m.In.toFixed(0)} A`}</Tag>
        </Hot>
      ))}
      {s.labels && <Label position={[0, 2.6, 0.5]} near={20}>Motor panosu</Label>}
    </Cabinet>
  );
}

/** Dönen motor + yükü (kompresör, fan, konveyör). */
function Motor({ m, pos, kind }) {
  const s = useInd(), hint = s.setHint;
  const rot = useRef();
  const run = m.run;
  useFrame((_, dt) => { if (rot.current && run) rot.current.rotation.x += dt * (kind === 'fan' ? 14 : 9); });
  return (
    <Hot position={pos} onClick={() => s.clickMotor(m.id)} onHint={hint} hint={`${m.tag} ${m.name}: ${m.on ? 'durdurmak' : 'çalıştırmak'} için tıklayın`}>
      <Cyl r={0.36} h={1.1} rotation={[0, 0, Math.PI / 2]} position={[0, 0.62, 0]} color="#2b6cb0" mat={{ metalness: 0.5, roughness: 0.4 }} seg={32} />
      {Array.from({ length: 9 }).map((_, i) => <Box key={i} size={[0.05, 0.78, 0.78]} position={[-0.42 + i * 0.105, 0.62, 0]} color="#2b6cb0" mat={{ metalness: 0.5, roughness: 0.4 }} shadow={false} />)}
      <Box size={[1.5, 0.12, 0.8]} position={[0, 0.06, 0]} color="#3a3f44" />
      <Box size={[0.3, 0.26, 0.3]} position={[0, 1.14, 0]} color="#d8dde0" mat={{ metalness: 0.5 }} />
      <Cyl r={0.08} h={0.5} position={[0.85, 0.62, 0]} rotation={[0, 0, Math.PI / 2]} color="#aab2b8" mat={{ metalness: 0.9, roughness: 0.25 }} />
      {kind === 'compressor' && (
        <group position={[1.9, 0, 0]}>
          <Cyl r={0.55} h={2.4} rotation={[Math.PI / 2, 0, 0]} position={[0.4, 0.85, 0]} color="#c9a227" mat={{ metalness: 0.4, roughness: 0.45 }} seg={32} />
          <group ref={rot} position={[-0.4, 0.62, 0]}><Cyl r={0.35} h={0.1} rotation={[0, 0, Math.PI / 2]} color="#707880" mat={{ metalness: 0.8 }} /><Box size={[0.08, 0.6, 0.08]} color="#9aa2a8" /></group>
        </group>
      )}
      {kind === 'fan' && (
        <group position={[1.4, 0.9, 0]}>
          <Cyl r={0.95} h={0.5} rotation={[0, 0, Math.PI / 2]} color="#7d858b" mat={{ metalness: 0.5, roughness: 0.55, side: 2 }} seg={32} />
          <group ref={rot} rotation={[0, 0, 0]}>{[0, 1, 2, 3, 4].map((i) => <Box key={i} size={[0.05, 0.8, 0.22]} position={[0, 0.4 * Math.cos((i * 2 * Math.PI) / 5), 0.4 * Math.sin((i * 2 * Math.PI) / 5)]} rotation={[(i * 2 * Math.PI) / 5, 0, 0]} color="#ccd2d6" shadow={false} />)}</group>
        </group>
      )}
      {kind === 'conveyor' && (
        <group position={[1.2, 0.5, 0]}>
          <Box size={[5, 0.12, 0.9]} position={[1.8, 0.3, 0]} color="#2d3135" />
          <Box size={[5, 0.2, 0.7]} position={[1.8, 0.4, 0]} color="#3b4147" mat={{ roughness: 0.9 }} />
          {[0, 1, 2, 3].map((i) => <Box key={i} size={[0.1, 0.4, 0.9]} position={[-0.4 + i * 1.4, 0.1, 0]} color="#c33" />)}
          {[0.4, 2.1, 3.6].map((x) => <Box key={x} size={[0.5, 0.35, 0.5]} position={[x, 0.65, 0]} color="#b98a52" mat={{ roughness: 0.9 }} />)}
        </group>
      )}
      <LED on={run} position={[0, 1.3, 0]} color="#2ee66e" />
      {s.labels && <Label position={[0, 2.0, 0]} near={20}>{`${m.tag} ${m.name}`}</Label>}
    </Hot>
  );
}

function Transformer() {
  const s = useInd(), hint = s.setHint;
  return (
    <group>
      <Hot position={[-21.5, 0, 0]} onClick={() => s.show('trafo')} onHint={hint} hint="Trafo: bilgi için tıklayın">
        <Box size={[4.4, 0.25, 3.4]} position={[0, 0.125, 0]} color="#b8bcc0" mat={{ roughness: 0.9 }} />
        <Round size={[2.6, 2.2, 1.9]} position={[0, 1.35, 0]} color="#7b8b83" radius={0.1} mat={{ metalness: 0.6, roughness: 0.4 }} />
        {Array.from({ length: 12 }).map((_, i) => <Box key={i} size={[0.12, 1.7, 0.5]} position={[-1.3 - 0.0, 1.35, -0.8 + i * 0.145]} color="#6f7e77" mat={{ metalness: 0.6 }} shadow={false} />)}
        <Cyl r={0.35} h={2.6} rotation={[Math.PI / 2, 0, 0]} position={[0, 2.8, 0]} color="#7b8b83" mat={{ metalness: 0.6, roughness: 0.4 }} seg={24} />
        {[-0.7, 0, 0.7].map((z) => <Cyl key={z} r={0.1} rb={0.18} h={0.8} position={[0.5, 2.9, z]} color="#7a4a24" mat={{ roughness: 0.2 }} seg={16} />)}
        {[-0.9, -0.3, 0.3, 0.9].map((z) => <Cyl key={z} r={0.06} rb={0.1} h={0.6} position={[1.15, 1.9, z]} color="#d8cdb6" mat={{ roughness: 0.2 }} seg={16} />)}
        <Tag position={[1.0, 1.3, 0.97]} size={0.1}>{`${s.trafoKVA} kVA 34,5/0,4 kV`}</Tag>
      </Hot>
      <Fence from={[-24, -3.5]} to={[-19, -3.5]} /><Fence from={[-24, 3.5]} to={[-19, 3.5]} /><Fence from={[-24, -3.5]} to={[-24, 3.5]} /><Fence from={[-19, -3.5]} to={[-19, 3.5]} />
      <TriCable pts={[[-20.35, 1.9, -0.9], [-19, 4.0, -1.4], [-15.4, 5.2, -2], [-12, 5.5, -5.6], [AGX, 4.5, -6.4], [AGX, 2.35, PZ]]} live={s.mainOn} r={0.035} />
      {s.labels && <Label position={[-21.5, 4.4, 0]} near={40}>Trafo</Label>}
    </group>
  );
}

function Feeders() {
  const s = useInd(), a = analyse(s);
  const lv = s.mainOn;
  const f = (x, z, m, i) => <TriCable key={m.id} pts={[[MCX - 1.1 + i * 1.1, 2.3, PZ], [MCX - 1.1 + i * 1.1, TAVA_Y + 0.1, PZ + 0.5 + i * 0.1], [x, TAVA_Y + 0.1, TAVA_Z + 0.1 + i * 0.12], [x, 1.2, z]]} live={lv && m.run} r={0.028} />;
  return (
    <group>
      {f(6, -3, a.mot[0], 0)}{f(10, 2.4, a.mot[1], 1)}{f(-0.5, 2.6, a.mot[2], 2)}
      {/* AGDP → kompanzasyon → MCC baraları */}
      <TriCable pts={[[AGX + 0.5, 2.3, PZ + 0.1], [AGX + 0.5, 3.0, PZ + 0.3], [KPX, 3.0, PZ + 0.3], [KPX, 2.3, PZ + 0.1]]} live={lv} r={0.03} />
      <TriCable pts={[[KPX + 0.5, 2.3, PZ + 0.1], [KPX + 0.5, 3.2, PZ + 0.3], [MCX, 3.2, PZ + 0.3], [MCX, 2.3, PZ + 0.1]]} live={lv} r={0.03} />
    </group>
  );
}

function Neighborhood() {
  return (
    <group>
      <Street z={17} width={7} />
      <StreetProps z={17} side={-1} />
      <Block position={[-24, 0, 30]} size={[16, 8, 10]} floors={2} color="#cfc8b6" rot={Math.PI} seed={3} />
      <Block position={[22, 0, -22]} size={[14, 9, 10]} floors={2} color="#c4c9cc" seed={4} />
      <Block position={[-3, 0, 32]} size={[10, 6, 8]} floors={2} color="#d6d0c2" rot={Math.PI} seed={5} />
      {[-30, -12, 6, 24].map((x) => <Lamp key={x} position={[x, 0, 12.5]} rot={Math.PI / 2} />)}
      {[[-12, 14.8, 0, 4], [8, 19.2, Math.PI, 0], [20, 14.8, 0, 1], [-26, 19.2, Math.PI, 2]].map(([x, z, r, t], i) => <Car key={i} position={[x, 0, z]} rotation={r} color={carColor(i + 1)} type={carType(t)} taxi={false} />)}
      {[[-28, -10, 1.3], [26, 10, 1.2], [-20, 10.5, 1.2], [20, 11, 1.1], [30, -10, 1.3], [-31, 6, 1.2]].map(([x, z, k], i) => <Tree key={i} position={[x, 0, z]} s={k} />)}
      <Fence from={[-16, 10]} to={[16, 10]} />
    </group>
  );
}

const GROUND = makeGround([{ z: 17, width: 7 }]);
const OBST = [
  obs(0, -8.15, 30.6, 0.4), obs(15.15, 0, 0.4, 16.4), obs(-15.15, -5.5, 0.4, 5), obs(-15.15, 3.5, 0.4, 9),
  obs(AGX, PZ, 2.5, 0.9), obs(KPX, PZ, 2.5, 0.9), obs(MCX, PZ, 3.7, 0.9),
  obs(6.9, -3, 3.8, 1.4), obs(11.4, 2.4, 3.0, 2.0), obs(2.3, 2.6, 6.0, 1.2),
  obs(-21.5, 0, 4.6, 3.6),
  { x0: -24.2, x1: -18.8, z0: -3.7, z1: -3.3 }, { x0: -24.2, x1: -18.8, z0: 3.3, z1: 3.7 }, { x0: -24.2, x1: -23.8, z0: -3.5, z1: 3.5 },
  obs(-12, 14.8, 4.4, 1.9), obs(8, 19.2, 5.2, 1.9), obs(20, 14.8, 4.4, 1.9), obs(-26, 19.2, 4.4, 1.9),
];

export default function IndScene({ controlsRef }) {
  const s = useInd(), a = analyse(s);
  useCameraTo(controlsRef, VIEWS, s.view, s.nonce);
  return (
    <>
      <AnchorTracker anchor={s.info?.a} />
      <Ground size={[640, 640]} />
      <Hall />
      <MainPanel /><CompPanel /><MCC />
      <Motor m={a.mot[0]} pos={[6, 0, -3]} kind="compressor" />
      <Motor m={a.mot[1]} pos={[10, 0, 2.4]} kind="fan" />
      <Motor m={a.mot[2]} pos={[-0.5, 0, 2.6]} kind="conveyor" />
      <Hot position={[2, TAVA_Y, TAVA_Z]} onClick={() => s.show('tava')} onHint={s.setHint} hint="Kablo tavası: bilgi için tıklayın">
        <mesh visible={false}><boxGeometry args={[26, 0.6, 0.8]} /></mesh>
      </Hot>
      <Transformer />
      <Feeders />
      <Neighborhood />
      <Walker active={s.walk} controlsRef={controlsRef} start={[0, 0, 14]} obstacles={OBST} ground={GROUND} onExit={() => useInd.setState({ walk: false })} />
    </>
  );
}
