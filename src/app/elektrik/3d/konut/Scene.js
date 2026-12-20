'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { Box, Cyl, Cable, Hot, Tag, Label, Tree, Ground, Prop, Round } from '../parts';
import { TEX, pbr } from '../textures';
import { useCameraTo, AnchorTracker } from '../Stage';
import { Street, Lamp, Car, carColor, carType, Block, Fence, GateFence, PoleLine, StreetProps, makeGround, obs } from '../world';
import Walker from '../Walker';
import { useKonut, powered } from './store';
import { VIEWS, PX, PY, PZ, DEVZ, mcbX } from './data';
import { calcCircuit } from '../calc';

const H = 2.6;
const YC = { c1: 2.5, c2: 2.46, c3: 2.42, c4: 2.38, c5: 2.34 };

function Wall({ from, to, gaps = [] }) {
  const ghost = useKonut((s) => s.ghost);
  const plaster = useMemo(() => TEX.plaster(2, 1.3), []);
  const horiz = from[1] === to[1];
  const a = horiz ? from[0] : from[1], b = horiz ? to[0] : to[1];
  const segs = [];
  let cur = a;
  [...gaps].sort((p, q) => p[0] - q[0]).forEach(([g0, g1]) => { segs.push([cur, g0, H, 0]); segs.push([g0, g1, H - 2.05, 2.05]); cur = g1; });
  segs.push([cur, b, H, 0]);
  return segs.filter(([s0, s1]) => s1 - s0 > 0.001).map(([s0, s1, h, y0], i) => {
    const len = s1 - s0, mid = (s0 + s1) / 2;
    return (
      <Box key={i} size={horiz ? [len, h, 0.12] : [0.12, h, len]} position={horiz ? [mid, y0 + h / 2, from[1]] : [from[0], y0 + h / 2, mid]} color="#ffffff"
        mat={{ ...pbr(plaster, { r: 0.92 }), transparent: ghost, opacity: ghost ? 0.2 : 1, depthWrite: !ghost }} />
    );
  });
}

function Floors() {
  const t = useMemo(() => ({ k: TEX.kitchen(1.75, 1.5), b: TEX.tile(1.75, 1.5), s: TEX.wood(2.2, 3) }), []);
  const spec = [[-2.25, -1.5, 3.4, 2.9, t.k], [-2.25, 1.5, 3.4, 2.9, t.b], [1.75, 0, 4.4, 5.9, t.s]];
  return (
    <>
      <Box size={[8.5, 0.16, 6.5]} position={[0, -0.06, 0]} color="#aaaca8" mat={{ map: TEX.concrete(4, 3), roughness: 0.95 }} />
      {spec.map(([x, z, w, d, map], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.03, z]} receiveShadow>
          <planeGeometry args={[w, d]} />
          <meshStandardMaterial {...pbr(map, { r: 0.5, n: 1.2 })} color={map.userData.tint ?? '#ffffff'} />
        </mesh>
      ))}
    </>
  );
}

function Furniture() {
  const rug = useMemo(() => TEX.plaster(1, 1), []);
  return (
    <>
      {/* SALON: koltuk, sehpa, TV ünitesi, halı */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.0, 0.045, 0.2]} receiveShadow>
        <planeGeometry args={[2.6, 1.9]} />
        <meshStandardMaterial color="#8a6f5a" roughness={1} map={rug} />
      </mesh>
      <Prop id="sofa_02" position={[0.85, 0, 0.2]} rotation={[0, Math.PI / 2, 0]} height={0.85} />
      <Prop id="modern_coffee_table_01" position={[2.0, 0, 0.2]} rotation={[0, Math.PI / 2, 0]} height={0.42} />
      <Prop id="modern_wooden_cabinet" position={[3.65, 0, 0.2]} rotation={[0, -Math.PI / 2, 0]} height={0.55} />
      <Prop id="Television_01" position={[3.65, 0.55, 0.2]} rotation={[0, -Math.PI / 2, 0]} height={0.6} />
      <Prop id="side_table_01" position={[0.9, 0, -1.2]} height={0.5} />
      <Prop id="ArmChair_01" position={[2.2, 0, 1.75]} rotation={[0, Math.PI + 0.5, 0]} height={0.85} />
      <Prop id="Shelf_01" position={[1.15, 0, -2.78]} height={1.7} />
      <Prop id="potted_plant_02" position={[3.7, 0, 2.6]} height={1.2} />
      <Prop id="ceramic_vase_01" position={[0.9, 0.5, -1.2]} height={0.28} />
      <Prop id="Ottoman_01" position={[2.9, 0, 1.2]} height={0.4} />
      <Prop id="modern_ceiling_lamp_01" position={[2, 2.55, 0.2]} height={0.4} />
      <Prop id="potted_plant_04" position={[-1.2, 0, -0.25]} height={0.9} />
      {/* MUTFAK: tezgâh, ocak, buzdolabı, yemek masası */}
      <Round size={[0.62, 0.86, 1.35]} position={[-3.66, 0.43, -2.2]} color="#e8e2d4" radius={0.02} />
      <Round size={[0.62, 0.86, 0.9]} position={[-3.66, 0.43, -0.55]} color="#e8e2d4" radius={0.02} />
      <Round size={[0.66, 0.04, 2.9]} position={[-3.64, 0.88, -1.4]} color="#3b3f44" radius={0.01} mat={{ roughness: 0.3, metalness: 0.2 }} />
      <Prop id="electric_stove" position={[-3.62, 0, -1.2]} rotation={[0, Math.PI / 2, 0]} height={0.9} />
      <Round size={[0.7, 1.75, 0.68]} position={[-1.3, 0.875, -2.6]} color="#eceef0" radius={0.04} mat={{ metalness: 0.35, roughness: 0.3 }} />
      <Box size={[0.02, 0.5, 0.03]} position={[-0.94, 1.15, -2.45]} color="#a9aeb3" mat={{ metalness: 0.8 }} shadow={false} />
      <Prop id="dining_table" position={[-2.2, 0, -1.0]} height={0.75} />
      <Prop id="dining_chair_02" position={[-2.2, 0, -0.2]} rotation={[0, Math.PI, 0]} height={0.9} />
      <Prop id="dining_chair_02" position={[-2.2, 0, -1.8]} height={0.9} />
      {/* BANYO: küvet, klozet, lavabo, ayna */}
      <Round size={[1.7, 0.55, 0.78]} position={[-3.0, 0.275, 2.55]} color="#f6f6f2" radius={0.12} mat={{ roughness: 0.15 }} />
      <Round size={[1.46, 0.1, 0.56]} position={[-3.0, 0.53, 2.55]} color="#cfd8de" radius={0.08} mat={{ roughness: 0.1 }} shadow={false} />
      <Cyl r={0.04} h={0.12} position={[-3.78, 0.85, 2.55]} color="#c9ced3" mat={{ metalness: 0.9, roughness: 0.2 }} />
      <group position={[-1.1, 0, 1.3]} rotation={[0, -Math.PI / 2, 0]}>
        <Round size={[0.38, 0.4, 0.52]} position={[0, 0.2, 0]} color="#f8f8f5" radius={0.1} mat={{ roughness: 0.12 }} />
        <Round size={[0.4, 0.38, 0.16]} position={[0, 0.65, -0.3]} color="#f8f8f5" radius={0.05} mat={{ roughness: 0.12 }} />
      </group>
      <Round size={[0.55, 0.14, 0.42]} position={[-3.45, 0.86, 0.35]} color="#f8f8f5" radius={0.06} mat={{ roughness: 0.12 }} />
      <Cyl r={0.07} rb={0.09} h={0.82} position={[-3.45, 0.41, 0.35]} color="#f1f1ee" />
      <Box size={[0.5, 0.7, 0.03]} position={[-3.45, 1.55, 0.1]} color="#cfe3ee" mat={{ metalness: 0.9, roughness: 0.05 }} shadow={false} />
      {/* pencere */}
      <Box size={[1.2, 1, 0.14]} position={[2.6, 1.55, -3]} color="#a9d4f5" mat={{ transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.1, depthWrite: false }} shadow={false} />
    </>
  );
}

function Lever({ on, trip, pos, w = 0.032, h = 0.03 }) {
  return <Box size={[w, h, 0.02]} position={[pos[0], on ? pos[1] + 0.016 : trip ? pos[1] + 0.004 : pos[1] - 0.016, pos[2]]} color={trip ? '#ef4444' : on ? '#23272d' : '#8a8f96'} shadow={false} />;
}

function TermBar({ pos, n, base, stripe, w = 0.2 }) {
  return (
    <group position={pos}>
      <Box size={[w, 0.022, 0.026]} color={base ?? '#fff'} mat={base ? { roughness: 0.5 } : { map: stripe }} shadow={false} />
      {Array.from({ length: n }).map((_, k) => (
        <Cyl key={k} r={0.006} h={0.004} position={[-w / 2 + 0.02 + k * ((w - 0.04) / Math.max(1, n - 1)), 0, 0.015]} rotation={[Math.PI / 2, 0, 0]} color="#b87333" mat={{ metalness: 0.95, roughness: 0.3 }} seg={8} />
      ))}
    </group>
  );
}

function Panel() {
  const s = useKonut();
  const door = useRef();
  const cur = useRef(0);
  useFrame(() => {
    cur.current += ((s.doorOpen ? 120 : 0) - cur.current) * 0.12;
    if (door.current) door.current.rotation.y = -MathUtils.degToRad(cur.current);
  });
  const stripe = useMemo(() => TEX.earthStripe(), []);
  const hint = s.setHint;
  return (
    <group>
      {/* içi boş pano gövdesi: dört yan, arka levha, montaj plakası, flanş */}
      <Box size={[0.62, 0.016, 0.11]} position={[PX, PY + 0.252, PZ]} color="#e9ebe9" mat={{ roughness: 0.4 }} />
      <Box size={[0.62, 0.016, 0.11]} position={[PX, PY - 0.252, PZ]} color="#e9ebe9" mat={{ roughness: 0.4 }} />
      <Box size={[0.016, 0.52, 0.11]} position={[PX - 0.302, PY, PZ]} color="#e9ebe9" mat={{ roughness: 0.4 }} />
      <Box size={[0.016, 0.52, 0.11]} position={[PX + 0.302, PY, PZ]} color="#e9ebe9" mat={{ roughness: 0.4 }} />
      <Box size={[0.6, 0.5, 0.01]} position={[PX, PY, PZ - 0.05]} color="#2a2e33" shadow={false} />
      <Box size={[0.56, 0.46, 0.006]} position={[PX, PY, PZ - 0.04]} color="#c9ccd0" mat={{ metalness: 0.7, roughness: 0.35 }} shadow={false} />
      {[0.1, -0.1].map((o) => <Box key={o} size={[0.54, 0.035, 0.008]} position={[PX, PY + o, PZ - 0.002]} color="#cfd2d6" mat={{ metalness: 0.9, roughness: 0.3 }} shadow={false} />)}
      {/* kablo kanalları (üst ve alt) */}
      {[0.225, -0.232].map((o) => (
        <group key={o}>
          <Box size={[0.52, 0.032, 0.04]} position={[PX, PY + o, PZ - 0.005]} color="#7d8590" shadow={false} />
          {Array.from({ length: 13 }).map((_, k) => <Box key={k} size={[0.006, 0.02, 0.002]} position={[PX - 0.24 + k * 0.04, PY + o, PZ + 0.017]} color="#2d3238" shadow={false} />)}
        </group>
      ))}
      {/* klemens barası: faz (kırmızı), nötr (siyah), toprak (sarı-yeşil) */}
      <TermBar pos={[PX + 0.16, PY + 0.18, PZ + 0.02]} n={5} base="#d62828" />
      <TermBar pos={[PX + 0.16, PY + 0.14, PZ + 0.02]} n={5} base="#111418" />
      <TermBar pos={[PX + 0.15, PY - 0.2, PZ + 0.02]} n={6} base={null} stripe={stripe} />
      {/* faz tarağı (busbar) ve cihaz uçları */}
      <Box size={[0.32, 0.01, 0.01]} position={[PX - 0.045, PY + 0.158, DEVZ + 0.02]} color="#c33" mat={{ metalness: 0.5, roughness: 0.4 }} shadow={false} />

      {/* ana şalter */}
      <group position={[PX - 0.2, PY - 0.1, DEVZ]}>
        <Box size={[0.09, 0.1, 0.05]} position={[0, 0, 0]} color="#f3f3ef" />
        <Lever on={s.mainOn} pos={[0, 0, 0.035]} />
        <Tag position={[0, -0.022, 0.0262]}>{`${s.mainA} A\n2P`}</Tag>
        <Hot position={[0, 0, 0.03]} onClick={s.clickMain} onHint={hint} hint={s.mainOn ? 'Ana şalter: kapatmak için tıklayın' : 'Ana şalter: açmak için tıklayın'}>
          <mesh visible={false}><boxGeometry args={[0.1, 0.11, 0.08]} /></mesh>
        </Hot>
      </group>
      {/* KAR */}
      <group position={[PX - 0.1, PY - 0.1, DEVZ]}>
        <Box size={[0.09, 0.1, 0.05]} color="#dadee3" />
        <Lever on={s.karOn} trip={!s.karOn} pos={[-0.02, 0, 0.035]} />
        <Box size={[0.022, 0.018, 0.012]} position={[0.025, 0.027, 0.03]} color="#ffd23f" mat={{ emissive: '#7a5a00', emissiveIntensity: 0.4 }} shadow={false} />
        <Box size={[0.01, 0.01, 0.008]} position={[0.025, 0.012, 0.03]} color={s.karOn ? '#22c55e' : '#ef4444'} mat={{ emissive: s.karOn ? '#22c55e' : '#ef4444', emissiveIntensity: 2 }} shadow={false} />
        <Tag position={[0, -0.022, 0.0262]}>{`30 mA\n${s.karA} A`}</Tag>
        <Hot position={[-0.02, 0.016, 0.03]} onClick={s.resetKar} onHint={hint} hint={s.karOn ? 'KAR kolu (açık)' : 'KAR kolu: sıfırlamak için tıklayın'}>
          <mesh visible={false}><boxGeometry args={[0.04, 0.05, 0.08]} /></mesh>
        </Hot>
        <Hot position={[0.025, 0.027, 0.03]} onClick={s.testKar} onHint={hint} hint="KAR TEST düğmesi: tıklayıp rölenin atmasını izleyin">
          <mesh visible={false}><boxGeometry args={[0.035, 0.035, 0.08]} /></mesh>
        </Hot>
      </group>
      {/* MCB */}
      {s.circuits.map((c, i) => (
        <group key={c.id} position={[mcbX(i), PY + 0.1, DEVZ]}>
          <Box size={[0.045, 0.09, 0.05]} color="#f3f3ef" />
          <Box size={[0.045, 0.012, 0.004]} position={[0, -0.037, 0.026]} color={c.color} shadow={false} />
          <Lever on={s.mcbOn[i]} trip={s.tripped[i]} pos={[0, 0, 0.035]} w={0.02} h={0.028} />
          <Tag position={[0, -0.012, 0.0262]} size={0.014}>{`${c.curve}${c.In}`}</Tag>
          <Hot onClick={() => s.clickMcb(i)} onHint={hint} hint={`${c.tag} sigortası: ${s.mcbOn[i] ? 'kapatmak' : 'açmak'} için tıklayın`} position={[0, 0, 0.03]}>
            <mesh visible={false}><boxGeometry args={[0.05, 0.1, 0.08]} /></mesh>
          </Hot>
        </group>
      ))}
      {/* iç kablolar */}
      <Cable pts={[[0, 1.35, PZ], [0, 1.12, PZ], [PX - 0.25, 1.12, PZ], [PX - 0.25, PY - 0.14, DEVZ]]} color="#d62828" />
      <Cable pts={[[PX - 0.2, PY - 0.05, DEVZ + 0.02], [PX - 0.2, PY, DEVZ + 0.03], [PX - 0.1, PY, DEVZ + 0.03], [PX - 0.1, PY - 0.05, DEVZ + 0.02]]} r={0.005} color="#d62828" />
      <Cable pts={[[PX - 0.1, PY - 0.05, DEVZ + 0.02], [PX - 0.1, PY + 0.17, DEVZ + 0.02], [PX - 0.06, PY + 0.17, DEVZ + 0.02]]} r={0.005} color="#d62828" />
      <Cable pts={[[PX - 0.12, PY - 0.05, DEVZ + 0.02], [PX - 0.12, PY + 0.19, DEVZ + 0.02], [PX - 0.04, PY + 0.19, DEVZ + 0.02]]} r={0.005} color="#15181c" />
      {/* kapak */}
      <group ref={door} position={[PX - 0.31, PY, PZ + 0.056]}>
        <Box size={[0.62, 0.52, 0.012]} position={[0.31, 0, 0.006]} color="#e9ebe9" mat={{ roughness: 0.42, metalness: 0.3 }} />
        <Box size={[0.04, 0.018, 0.012]} position={[0.55, 0, 0.018]} color="#23272d" shadow={false} />
        <Tag position={[0.31, 0.2, 0.0125]} size={0.03}>DAİRE PANOSU</Tag>
        <Hot position={[0.31, 0, 0.012]} onClick={s.toggleDoor} onHint={hint} hint={s.doorOpen ? 'Pano kapağı: kapatmak için tıklayın' : 'Pano kapağı: açmak için tıklayın'}>
          <mesh visible={false}><boxGeometry args={[0.62, 0.52, 0.03]} /></mesh>
        </Hot>
      </group>
      <Hot position={[PX, PY, PZ]} onClick={s.toggleDoor} onHint={hint} hint="Pano kapağı">
        <mesh visible={false}><boxGeometry args={[0.62, 0.52, 0.11]} /></mesh>
      </Hot>
      {s.labels && (
        <>
          {s.circuits.map((c, i) => <Label key={c.id} position={[mcbX(i), PY + 0.2, PZ + 0.05]} near={2.6}>{c.tag}</Label>)}
        </>
      )}
    </group>
  );
}

function Service() {
  const s = useKonut();
  const hint = s.setHint;
  const SZ = -8.6;
  return (
    <group>
      <PoleLine xs={[-24, -12, 0, 12, 24]} z={SZ} h={8} onPole={() => s.show('service')} onHint={hint} />
      {/* abone hattı: direkten sayaca faz + nötr */}
      <Cable pts={[[-0.06, 7.7, SZ], [-0.05, 6.2, -6.5], [-0.04, 4.2, -4.4], [-0.03, 3.0, PZ], [-0.03, 1.8, PZ]]} r={0.011} color="#d62828" />
      <Cable pts={[[0.06, 7.7, SZ], [0.05, 6.2, -6.5], [0.04, 4.2, -4.4], [0.03, 3.0, PZ], [0.03, 1.8, PZ]]} r={0.011} color="#15181c" />
      <Hot position={[0, 1.55, PZ]} onClick={() => s.show('meter')} onHint={hint} hint="Elektrik sayacı: bilgi için tıklayın">
        <Box size={[0.3, 0.42, 0.12]} position={[0, 0, 0]} color="#d2d8dd" mat={{ metalness: 0.25, roughness: 0.45 }} />
        <Box size={[0.2, 0.09, 0.01]} position={[0, 0.09, 0.065]} color="#a8f0b4" mat={{ emissive: '#2fbf56', emissiveIntensity: 1.2 }} shadow={false} />
        <Box size={[0.23, 0.22, 0.004]} position={[0, -0.03, 0.063]} color="#aad6ff" mat={{ transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false }} shadow={false} />
        <Tag position={[0, -0.14, 0.07]} size={0.03} color="#fff">kWh</Tag>
      </Hot>
      {s.labels && (
        <>
          <Label position={[0, 8.6, SZ]} near={30}>Şebeke 3 faz + nötr</Label>
          <Label position={[0, 1.95, PZ]} near={7}>Sayaç</Label>
        </>
      )}
    </group>
  );
}

function Neighborhood() {
  return (
    <group>
      <Street z={-13} width={7} />
      <Street z={13} width={7} />
      <StreetProps z={13} side={-1} /><StreetProps z={-13} side={1} shift={-3} />
      {/* parsel çitleri */}
      <Fence from={[-9, -7]} to={[9, -7]} /><GateFence from={[-9, 7]} to={[9, 7]} gap={[-1.2, 1.2]} />
      <Fence from={[-9, -7]} to={[-9, 7]} /><Fence from={[9, -7]} to={[9, 7]} />
      {/* komşu evler */}
      <Block position={[-17, 0, 0]} size={[7, 3, 6]} floors={1} seed={1} />
      <Block position={[18, 0, -1]} size={[8, 6, 6.5]} floors={2} color="#cdbfa6" roof="#6f4a3a" seed={2} />
      <Block position={[-17, 0, -24]} size={[9, 6, 7]} floors={2} color="#d6d0c2" seed={3} />
      <Block position={[16, 0, 24]} size={[8, 9, 7]} floors={3} color="#c9c2b2" roof="#4b4f55" seed={4} />
      <Block position={[-14, 0, 24]} size={[8, 6, 7]} floors={2} color="#d9cdb5" seed={5} />
      {/* sokak lambaları ve araçlar */}
      {[-20, -4, 12, 28].map((x) => <Lamp key={x} position={[x, 0, -9.3]} rot={Math.PI / 2} />)}
      {[-26, -12, 14, 30].map((x) => <Lamp key={x} position={[x, 0, 9.3]} rot={-Math.PI / 2} />)}
      {[[-14, 10.8, 0], [-3, 10.8, 0], [10, 10.8, 0], [4, 15.2, Math.PI], [-18, 15.2, Math.PI]].map(([x, z, r], i) => <Car key={i} position={[x, 0, z]} rotation={r} color={carColor(i)} type={carType(i)} taxi={i === 4} />)}
      {[[-8, -10.8, Math.PI], [14, -15.2, 0]].map(([x, z, r], i) => <Car key={`b${i}`} position={[x, 0, z]} rotation={r} color={carColor(i + 2)} type={carType(i + 3)} />)}
      {[[-7, -5, 1.2], [7, -5.5, 1], [-8, 3, 1.1], [8, 4, 1.3], [-25, 6, 1.2], [26, 5, 1.1], [-26, -7, 1.3], [27, -9, 1.2]].map(([x, z, k], i) => <Tree key={i} position={[x, 0, z]} s={k} />)}
    </group>
  );
}

const GROUND = makeGround([{ z: -13, width: 7 }, { z: 13, width: 7 }]);
const CARS = [[-14, 10.8], [-3, 10.8], [10, 10.8], [4, 15.2], [-18, 15.2], [-8, -10.8], [14, -15.2]];
const OBST = [
  // ev duvarları (güney yüzü açık; kapı boşlukları serbest)
  obs(0, -3, 8.12, 0.14), obs(-4, 0, 0.14, 6.12), obs(4, 0, 0.14, 6.12),
  obs(-0.5, -2.3, 0.14, 1.4), obs(-0.5, 0.2, 0.14, 1.6), obs(-0.5, 2.5, 0.14, 1.0), obs(-2.25, 0, 3.5, 0.14),
  // mobilya
  obs(0.85, 0.2, 0.95, 2.0), obs(2.0, 0.2, 1.0, 0.8), obs(3.65, 0.2, 0.5, 1.2), obs(-3.66, -1.4, 0.7, 2.9), obs(-1.3, -2.6, 0.75, 0.75),
  obs(-2.2, -1.0, 1.2, 1.0), obs(-3.0, 2.55, 1.75, 0.8),
  // komşu evler
  { x0: -20.5, x1: -13.5, z0: -3, z1: 3 }, { x0: 14, x1: 22, z0: -4.3, z1: 2.3 }, { x0: -21.5, x1: -12.5, z0: -27.5, z1: -20.5 },
  { x0: 12, x1: 20, z0: 20.5, z1: 27.5 }, { x0: -18, x1: -10, z0: 20.5, z1: 27.5 },
  // parsel çiti (güneyde kapı var)
  obs(0, -7, 18.2, 0.2), obs(-5.1, 7, 7.8, 0.2), obs(5.1, 7, 7.8, 0.2), obs(-9, 0, 0.2, 14), obs(9, 0, 0.2, 14),
  ...CARS.map(([x, z]) => obs(x, z, 4.4, 1.9)),
];

function Circuits() {
  const s = useKonut();
  const hint = s.setHint;
  const stripe = useMemo(() => TEX.earthStripe(), []);
  const pass = (c) => calcCircuit(c, s.temp).pass;
  const props = (c, i) => {
    const pw = powered(s, i), sel = s.sel === c.id, col = pw ? (pass(c) ? '#d62828' : '#ff9f1c') : '#4a4d52';
    return {
      color: col,
      mat: { transparent: true, opacity: pw ? (sel ? 1 : 0.75) : 0.5, emissive: pw && sel ? '#ffffff' : '#000', emissiveIntensity: pw && sel ? 0.5 : 0 },
      onClick: () => { s.select(c.id); s.show(c.id === 'c1' ? 'outlets' : 'cables'); },
      onHint: hint, hint: `${c.tag} · ${c.name}: hesabı göstermek için tıklayın`,
    };
  };
  const C = (k) => s.circuits[k];
  const sock = (i, x, y, z, ry = 0) => (
    <Hot key={`${i}-${x}-${y}-${z}`} position={[x, y, z]} rotation={[0, ry, 0]} onClick={() => { s.select(C(i).id); s.show('outlets'); }} onHint={hint} hint={`${C(i).tag} · ${C(i).name}: hesabı göstermek için tıklayın`}>
      <Box size={[0.09, 0.09, 0.02]} color="#f5f5f0" />
      <Cyl r={0.022} h={0.012} position={[0, 0, 0.012]} rotation={[Math.PI / 2, 0, 0]} color="#23272d" seg={16} />
      <Box size={[0.012, 0.012, 0.012]} position={[-0.028, 0, 0.012]} color="#b87333" mat={{ metalness: 0.95, roughness: 0.3 }} shadow={false} />
      <Box size={[0.012, 0.012, 0.012]} position={[0.028, 0, 0.012]} color="#b87333" mat={{ metalness: 0.95, roughness: 0.3 }} shadow={false} />
    </Hot>
  );
  const xr = s.ghost;
  /** Röntgen: kablonun etrafındaki turuncu oluklu boru (sıva altı) */
  const conduit = (pts, r) => xr && <Cable pts={pts} r={r} color="#ee7d1a" mat={{ transparent: true, opacity: 0.4, roughness: 0.7, depthWrite: false }} />;
  /** Röntgen: buat (bağlantı kutusu) */
  const buat = (x, y, z, key) => xr && <Box key={key} size={[0.08, 0.08, 0.05]} position={[x, y, z]} color="#b9c0c7" mat={{ transparent: true, opacity: 0.8 }} shadow={false} />;
  const drop = (i, x, yb, z) => {
    const pts = [[x, YC[C(i).id] ?? 2.4, z], [x, ((YC[C(i).id] ?? 2.4) + yb) / 2, z], [x, yb + 0.04, z]];
    return <group key={`d${i}${x}${yb}${z}`}>{conduit(pts, 0.014)}<Cable pts={pts} r={0.0075} {...props(C(i), i)} />{buat(x, yb, z)}</group>;
  };
  const lampOn = powered(s, 0);
  const lamps = [[1.2, -0.8], [2.8, -0.8], [2, 1.8], [-2.2, -1.5], [-2.2, 1.5]];
  const mx = (i) => mcbX(i);
  const cab = (i, pts) => (
    <group>
      {conduit(pts, 0.017)}
      <Cable pts={pts} {...props(C(i), i)} />
      {pts.slice(1, -1).map((p, k) => buat(p[0], p[1], p[2], k))}
    </group>
  );
  return (
    <group>
      {lamps.map(([x, z], i) => (
        <Hot key={i} position={[x, 2.52, z]} onClick={() => { s.select('c1'); s.show('outlets'); }} onHint={hint} hint="C1 · Aydınlatma: hesabı göstermek için tıklayın">
          <Cyl r={0.17} h={0.05} color="#fff1c9" mat={{ emissive: lampOn ? '#ffd36a' : '#000', emissiveIntensity: lampOn ? 2.2 : 0 }} seg={28} />
          <Cyl r={0.19} h={0.015} position={[0, 0.03, 0]} color="#f5f5f0" seg={28} />
          {lampOn && <pointLight position={[0, -0.3, 0]} intensity={5} distance={6} decay={2} color="#ffe0b0" />}
        </Hot>
      ))}
      {cab(0, [[mx(0), PY + 0.14, PZ], [mx(0), YC.c1, PZ], [1.2, YC.c1, PZ], [1.2, YC.c1, -0.8], [2.8, YC.c1, -0.8], [2.8, YC.c1, 0.5], [2, YC.c1, 1.8]])}
      {cab(0, [[1.2, YC.c1, -0.8], [-0.5, YC.c1, -0.8], [-2.2, YC.c1, -1.5]])}
      {cab(0, [[-2.2, YC.c1, -1.5], [-2.2, YC.c1, 0.2], [-2.2, YC.c1, 1.5]])}
      {cab(1, [[mx(1), PY + 0.14, PZ], [mx(1), YC.c2, PZ], [3.84, YC.c2, PZ], [3.84, YC.c2, -1.2], [3.84, YC.c2, 1.5]])}
      {sock(1, 2.6, 0.3, -2.93)}{drop(1, 2.6, 0.3, PZ)}
      {sock(1, 3.93, 0.3, -1.2, -Math.PI / 2)}{drop(1, 3.84, 0.3, -1.2)}
      {sock(1, 3.93, 0.3, 1.5, -Math.PI / 2)}{drop(1, 3.84, 0.3, 1.5)}
      {cab(2, [[mx(2), PY + 0.14, PZ], [mx(2), YC.c3, PZ], [-3.6, YC.c3, PZ]])}
      {[[-1.2, 0.5], [-2.4, 1.1], [-3.4, 1.1]].map(([x, y]) => <group key={x}>{sock(2, x, y, -2.93)}{drop(2, x, y, PZ)}</group>)}
      {cab(3, [[mx(3), PY + 0.14, PZ], [mx(3), YC.c4, PZ], [-1.2, YC.c4, PZ], [-1.2, YC.c4, 0.8], [-3.84, YC.c4, 0.8], [-3.84, YC.c4, 2.2]])}
      <Hot position={[-3.82, 1.85, 0.8]} onClick={() => { s.select('c4'); s.show('outlets'); }} onHint={hint} hint="C4 · Banyo ve termosifon: hesabı göstermek için tıklayın">
        <Cyl r={0.2} h={0.55} color="#f5f5f0" mat={{ roughness: 0.3 }} />
      </Hot>
      {drop(3, -3.84, 1.62, 0.8)}
      {sock(3, -3.93, 1.15, 2.2, Math.PI / 2)}{drop(3, -3.84, 1.15, 2.2)}
      {cab(4, [[mx(4), PY + 0.14, PZ], [mx(4), YC.c5, PZ], [3.7, YC.c5, PZ], [3.7, YC.c5, -1.5], [3.78, 2.12, -1.5]])}
      <Hot position={[3.84, 2.12, -1.5]} onClick={() => { s.select('c5'); s.show('outlets'); }} onHint={hint} hint="C5 · Klima: hesabı göstermek için tıklayın">
        <Box size={[0.22, 0.3, 0.95]} color="#f5f5f0" />
        <Box size={[0.04, 0.05, 0.8]} position={[-0.12, -0.12, 0]} color="#23272d" shadow={false} />
      </Hot>
      {/* topraklama */}
      <Cable pts={[[PX - 0.2, PY - 0.2, PZ], [PX - 0.2, PY - 0.3, PZ], [PX - 0.2, 0.12, PZ], [PX - 0.2, 0.1, -3.2], [PX - 0.2, 0.1, -3.9], [PX - 0.2, -0.05, -3.9]]} r={0.009} color="#fff" mat={{ map: stripe }} />
      <Hot position={[PX - 0.2, 0, -3.9]} onClick={() => s.show('earth')} onHint={hint} hint="Topraklama çubuğu: bilgi için tıklayın">
        <Cyl r={0.022} h={1.7} position={[0, -0.85, 0]} color="#b87333" mat={{ metalness: 0.95, roughness: 0.3 }} seg={14} />
        <Box size={[0.12, 0.05, 0.12]} position={[0, 0.02, 0]} color="#b87333" mat={{ metalness: 0.95, roughness: 0.3 }} />
      </Hot>
      {s.labels && <Label position={[PX - 0.2, -0.3, -3.9]} near={8}>Toprak çubuğu</Label>}
    </group>
  );
}

export default function KonutScene({ controlsRef }) {
  const s = useKonut();
  useCameraTo(controlsRef, VIEWS, s.view, s.nonce);
    return (
    <>
      <AnchorTracker anchor={s.info?.a} />
      <Ground size={[640, 640]} />
      <Floors />
      <Wall from={[-4, -3]} to={[4, -3]} />
      <Wall from={[-4, -3]} to={[-4, 3]} />
      <Wall from={[4, -3]} to={[4, 3]} />
      <Wall from={[-0.5, -3]} to={[-0.5, 3]} gaps={[[-1.6, -0.6], [1, 2]]} />
      <Wall from={[-4, 0]} to={[-0.5, 0]} />
      <Furniture />
      <Service />
      <Panel />
      <Circuits />
      <Neighborhood />
      <Walker active={s.walk} controlsRef={controlsRef} start={[0, 0, 10.4]} obstacles={OBST} ground={GROUND} onExit={() => useKonut.setState({ walk: false })} />
      {s.labels && (
        <>
          <Label position={[2, 0.9, 2.4]} room near={26}>Salon</Label>
          <Label position={[-2.2, 0.9, -2.4]} room near={26}>Mutfak</Label>
          <Label position={[-2.2, 0.9, 2.4]} room near={26}>Banyo</Label>
        </>
      )}
    </>
  );
}
