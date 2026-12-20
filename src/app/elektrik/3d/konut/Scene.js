'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { Box, Cyl, Cable, Hot, Tag, Label, Tree, Hedge, Ground, Prop, Round } from '../parts';
import { TEX, pbr } from '../textures';
import { gBox, gCyl, merge } from '../geo';
import { Breaker, Duct } from '../devices';
import { Basin, Bathtub, Toilet } from '../bath';
import { useCameraTo, AnchorTracker } from '../Stage';
import { Street, Lamp, Car, carColor, carType, Block, Fence, GateFence, PoleLine, StreetProps, makeGround, obs } from '../world';
import Walker from '../Walker';
import { useKonut, powered } from './store';
import { VIEWS, EX, EZ, PX, PY, PZ, MX, MZ, POLE_X, DEVZ, mcbX } from './data';
import { calcCircuit } from '../calc';

const H = 2.6, DOOR_H = 2.08;
const YC = { c1: 2.5, c2: 2.46, c3: 2.42, c4: 2.38, c5: 2.34 };

function Wall({ from, to, gaps = [] }) {
  const ghost = useKonut((s) => s.ghost);
  const plaster = useMemo(() => TEX.plaster(2, 1.3), []);
  const horiz = from[1] === to[1];
  const a = horiz ? from[0] : from[1], b = horiz ? to[0] : to[1];
  const segs = [];
  let cur = a;
  [...gaps].sort((p, q) => p[0] - q[0]).forEach(([g0, g1, y0 = 0, y1 = DOOR_H]) => {
    segs.push([cur, g0, H, 0], [g0, g1, H - y1, y1]);
    if (y0 > 0) segs.push([g0, g1, y0, 0]);
    cur = g1;
  });
  segs.push([cur, b, H, 0]);
  const g = useMemo(() => {
    const list = segs.filter(([s0, s1]) => s1 - s0 > 0.001);
    const at = (s0, s1, h, y, t) => (horiz ? gBox([s1 - s0, h, t], [(s0 + s1) / 2, y, from[1]]) : gBox([t, h, s1 - s0], [from[0], y, (s0 + s1) / 2]));
    return { wall: merge(list.map(([s0, s1, h, y0]) => at(s0, s1, h, y0 + h / 2, 0.12))), cap: at(a - 0.06, b + 0.06, 0.02, H + 0.01, 0.125) };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <mesh geometry={g.wall} castShadow={!ghost} receiveShadow>
        <meshStandardMaterial {...pbr(plaster, { n: 0.5 })} color="#f3eee3" transparent={ghost} opacity={ghost ? 0.2 : 1} depthWrite={!ghost} />
      </mesh>
      {/* kesit yüzü: maket gibi koyu duvar üstü */}
      <mesh geometry={g.cap}><meshStandardMaterial color="#3b4046" roughness={0.9} transparent={ghost} opacity={ghost ? 0.35 : 1} /></mesh>
    </>
  );
}

/** PVC doğrama: kasa, orta kayıt, cam, iç mermer ve isteğe bağlı perde. Yerel eksen: x genişlik, +z iç mekân. */
function Window({ position, rot = 0, w, h, curtain, frosted = false }) {
  const g = useMemo(() => {
    const t = 0.06, f = [];
    [-1, 1].forEach((k) => f.push(gBox([t, h, 0.09], [k * (w / 2 - t / 2), 0, 0]), gBox([w, t, 0.09], [0, k * (h / 2 - t / 2), 0])));
    if (w > 0.9) f.push(gBox([0.09, h, 0.08], [0, 0, 0]));
    f.push(gBox([0.018, 0.12, 0.04], [w > 0.9 ? 0.07 : w / 2 - 0.03, -0.05, 0.06]));
    const pleat = [];
    if (curtain) {
      const cw = 0.34, n = 7;
      [-1, 1].forEach((k) => { for (let i = 0; i < n; i++) pleat.push(gCyl(0.03, 0.036, h + 0.75, [k * (w / 2 + 0.06) + k * (i / n - 0.5) * cw, -0.2, 0.15 + (i % 2) * 0.02], [0, 0, 0], 10)); });
    }
    return { frame: merge(f), sill: gBox([w + 0.14, 0.03, 0.22], [0, -h / 2 - 0.015, 0.07]), pleat: merge(pleat), rod: gCyl(0.012, 0.012, w + 0.7, [0, h / 2 + 0.19, 0.16], [0, 0, Math.PI / 2], 10) };
  }, [w, h, curtain]);
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <mesh geometry={g.frame} castShadow receiveShadow><meshStandardMaterial color="#f7f8f8" roughness={0.3} /></mesh>
      <mesh geometry={g.sill} castShadow receiveShadow><meshStandardMaterial color="#dcd8cf" roughness={0.25} /></mesh>
      <mesh><boxGeometry args={[w - 0.1, h - 0.1, 0.012]} /><meshStandardMaterial color={frosted ? '#e6eff2' : '#b9d6e6'} transparent opacity={frosted ? 0.75 : 0.25} roughness={frosted ? 0.6 : 0.04} metalness={0.1} depthWrite={false} /></mesh>
      {curtain && <mesh geometry={g.pleat} castShadow receiveShadow><meshStandardMaterial color={curtain} roughness={0.95} /></mesh>}
      {curtain && <mesh geometry={g.rod}><meshStandardMaterial color="#8a7650" metalness={0.8} roughness={0.35} /></mesh>}
    </group>
  );
}

/** İç kapı: pervazlı kasa ve açık duran panelli kanat (bölme duvarı x ekseninde, kanat batıya açılır). */
function Door({ x, z0, z1, hinge }) {
  const g = useMemo(() => {
    const w = z1 - z0, frame = [], leaf = [];
    [z0, z1].forEach((z, i) => frame.push(gBox([0.16, DOOR_H, 0.04], [x, DOOR_H / 2, z + (i ? -0.02 : 0.02)])));
    frame.push(gBox([0.16, 0.04, w], [x, DOOR_H - 0.02, (z0 + z1) / 2]));
    [-1, 1].forEach((k) => {
      [z0, z1].forEach((z, i) => frame.push(gBox([0.02, DOOR_H + 0.08, 0.08], [x + k * 0.072, DOOR_H / 2 + 0.04, z + (i ? 0.03 : -0.03)])));
      frame.push(gBox([0.02, 0.08, w + 0.14], [x + k * 0.072, DOOR_H + 0.04, (z0 + z1) / 2]));
    });
    const lw = w - 0.1, zh = hinge === 1 ? z1 - 0.06 : z0 + 0.06, xc = x - 0.08 - lw / 2;
    leaf.push(gBox([lw, DOOR_H - 0.09, 0.04], [xc, DOOR_H / 2, zh]));
    [0.52, 1.45].forEach((y, i) => [-1, 1].forEach((k) => leaf.push(gBox([lw - 0.26, i ? 0.85 : 0.6, 0.012], [xc, y, zh + k * 0.024]))));
    const handle = [-1, 1].flatMap((k) => [gBox([0.035, 0.18, 0.008], [x - 0.02 - lw, 1.02, zh + k * 0.024]), gBox([0.12, 0.018, 0.018], [x + 0.03 - lw, 1.06, zh + k * 0.055]), gCyl(0.009, 0.009, 0.04, [x - 0.02 - lw, 1.06, zh + k * 0.04], [Math.PI / 2, 0, 0], 10)]);
    return { frame: merge(frame), leaf: merge(leaf), handle: merge(handle) };
  }, [x, z0, z1, hinge]);
  return (
    <group position={[0, 0.03, 0]}>
      <mesh geometry={g.frame} castShadow receiveShadow><meshStandardMaterial color="#efe9dd" roughness={0.45} /></mesh>
      <mesh geometry={g.leaf} castShadow receiveShadow><meshStandardMaterial color="#f5f1e8" roughness={0.42} /></mesh>
      <mesh geometry={g.handle} castShadow><meshStandardMaterial color="#b9bdc2" metalness={0.9} roughness={0.25} /></mesh>
    </group>
  );
}

/** Daire girişi: çelik kapı (içe açık), dış basamak, sundurma, kapı lambası ve paspas. */
function Entrance() {
  const g = useMemo(() => {
    const x0 = -0.3, x1 = 0.6, xc = 0.15, frame = [], leaf = [], steel = [];
    [x0 + 0.025, x1 - 0.025].forEach((x) => frame.push(gBox([0.05, DOOR_H, 0.17], [x, DOOR_H / 2, -3])));
    frame.push(gBox([0.9, 0.05, 0.17], [xc, DOOR_H - 0.025, -3]));
    [-1, 1].forEach((k) => { [x0 - 0.04, x1 + 0.04].forEach((x) => frame.push(gBox([0.09, DOOR_H + 0.09, 0.02], [x, DOOR_H / 2 + 0.045, -3 + k * 0.075]))); frame.push(gBox([1.07, 0.09, 0.02], [xc, DOOR_H + 0.045, -3 + k * 0.075])); });
    // kanat: bölme duvarına yaslı, 90 derece içe açık
    const lx = x0 + 0.02, zc = -2.91 + 0.39;
    leaf.push(gBox([0.06, DOOR_H - 0.1, 0.78], [lx, DOOR_H / 2, zc]));
    [0.45, 1.04, 1.62].forEach((y) => [-1, 1].forEach((k) => leaf.push(gBox([0.012, 0.42, 0.56], [lx + k * 0.034, y, zc]))));
    [-1, 1].forEach((k) => { steel.push(gBox([0.01, 0.24, 0.045], [lx + k * 0.036, 1.04, zc + 0.335]), gBox([0.02, 0.02, 0.13], [lx + k * 0.075, 1.08, zc + 0.29]), gCyl(0.011, 0.011, 0.05, [lx + k * 0.055, 1.08, zc + 0.335], [0, 0, Math.PI / 2], 12)); });
    steel.push(gCyl(0.014, 0.014, 0.07, [lx, 1.52, zc], [0, 0, Math.PI / 2], 14));
    return {
      frame: merge(frame), leaf: merge(leaf), steel: merge(steel),
      step: merge([gBox([1.7, 0.1, 0.9], [xc, -0.02, -3.7]), gBox([0.9, 0.02, 0.14], [xc, 0.02, -3])]),
      canopy: merge([gBox([1.5, 0.07, 0.85], [xc, 2.34, -3.47]), gBox([0.04, 0.04, 0.7], [x0 - 0.1, 2.28, -3.4]), gBox([0.04, 0.04, 0.7], [x1 + 0.1, 2.28, -3.4])]),
      mats: merge([gBox([0.75, 0.018, 0.45], [xc, 0.04, -3.5]), gBox([0.7, 0.014, 0.42], [xc + 0.06, 0.037, -2.5])]),
      lamp: merge([gCyl(0.06, 0.06, 0.16, [-0.62, 1.95, -3.13], [0, 0, 0], 18)]), lampCap: merge([gCyl(0.075, 0.075, 0.02, [-0.62, 2.04, -3.13], [0, 0, 0], 18), gCyl(0.075, 0.075, 0.02, [-0.62, 1.86, -3.13], [0, 0, 0], 18), gBox([0.05, 0.2, 0.04], [-0.62, 1.95, -3.07])]),
    };
  }, []);
  const conc = useMemo(() => TEX.concrete(1, 1), []);
  return (
    <group position={[0, 0.03, 0]}>
      <mesh geometry={g.frame} castShadow receiveShadow><meshStandardMaterial color="#3b2a20" roughness={0.45} /></mesh>
      <mesh geometry={g.leaf} castShadow receiveShadow><meshStandardMaterial color="#5b3a26" roughness={0.42} /></mesh>
      <mesh geometry={g.steel} castShadow><meshStandardMaterial color="#c3c7cb" metalness={0.9} roughness={0.25} /></mesh>
      <mesh geometry={g.step} castShadow receiveShadow><meshStandardMaterial {...pbr(conc)} color="#c9c4b8" /></mesh>
      <mesh geometry={g.canopy} castShadow receiveShadow><meshStandardMaterial color="#4a4f55" metalness={0.4} roughness={0.5} /></mesh>
      <mesh geometry={g.mats} receiveShadow><meshStandardMaterial color="#54463a" roughness={1} /></mesh>
      <mesh geometry={g.lampCap} castShadow><meshStandardMaterial color="#24282c" metalness={0.5} roughness={0.5} /></mesh>
      <mesh geometry={g.lamp}><meshStandardMaterial color="#fff6df" emissive="#ffe2a8" emissiveIntensity={0.7} /></mesh>
    </group>
  );
}

/** Süpürgelikler: oda iç çevresi (kapı boşlukları hariç). */
function Skirting() {
  const g = useMemo(() => {
    const h = 0.09, t = 0.016, y = 0.03 + h / 2, o = 0.06 + t / 2;
    const X = (x0, x1, z, k) => gBox([x1 - x0, h, t], [(x0 + x1) / 2, y, z + k * o]);
    const Z = (z0, z1, x, k) => gBox([t, h, z1 - z0], [x + k * o, y, (z0 + z1) / 2]);
    return merge([X(0.68, 3.94, -3, 1), Z(-2.94, 3, 4, -1), Z(-2.94, -1.68, -0.5, 1), Z(-0.52, 0.92, -0.5, 1), Z(2.08, 3, -0.5, 1), X(-3.94, -0.56, -3, 1), Z(-2.94, -0.06, -4, 1), X(-3.94, -0.56, 0, -1), Z(-2.94, -1.68, -0.5, -1), Z(-0.52, -0.06, -0.5, -1)]);
  }, []);
  return <mesh geometry={g} receiveShadow><meshStandardMaterial color="#f4f0e7" roughness={0.5} /></mesh>;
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

/** Mutfak dolapları: kapak derzleri, kulplar, üst dolaplar, eviye ve batarya. */
function Kitchen() {
  const g = useMemo(() => {
    const doors = [], pulls = [], upper = [], steel = [];
    [[-2.62, 0.44], [-2.16, 0.44], [-0.625, 0.32], [-0.285, 0.32]].forEach(([z, w]) => { doors.push(gBox([0.02, 0.68, w], [-3.34, 0.46, z])); pulls.push(gBox([0.02, 0.016, 0.16], [-3.315, 0.74, z])); });
    [[-2.5, 0.62], [-1.86, 0.62], [-0.5, 0.72]].forEach(([z, w]) => { upper.push(gBox([0.34, 0.66, w], [-3.75, 1.82, z]), gBox([0.02, 0.63, w - 0.02], [-3.57, 1.82, z])); pulls.push(gBox([0.02, 0.016, 0.16], [-3.552, 1.53, z])); });
    // davlumbaz
    steel.push(gBox([0.45, 0.08, 0.6], [-3.7, 1.55, -1.2]), gBox([0.26, 0.6, 0.28], [-3.8, 1.88, -1.2]));
    // eviye ve batarya
    steel.push(gBox([0.42, 0.012, 0.5], [-3.64, 0.905, -2.25]), gCyl(0.014, 0.014, 0.26, [-3.86, 1.03, -2.25], [0, 0, 0], 12), gCyl(0.012, 0.012, 0.18, [-3.78, 1.16, -2.25], [0, 0, Math.PI / 2], 12));
    return { doors: merge(doors), pulls: merge(pulls), upper: merge(upper), steel: merge(steel), bowl: gBox([0.34, 0.004, 0.42], [-3.64, 0.914, -2.25]), splash: gBox([0.01, 0.55, 2.9], [-3.935, 1.18, -1.4]) };
  }, []);
  return (
    <>
      <mesh geometry={g.doors} castShadow receiveShadow><meshStandardMaterial color="#e9e5da" roughness={0.4} /></mesh>
      <mesh geometry={g.upper} castShadow receiveShadow><meshStandardMaterial color="#f1eee6" roughness={0.4} /></mesh>
      <mesh geometry={g.pulls}><meshStandardMaterial color="#2c2f33" metalness={0.6} roughness={0.4} /></mesh>
      <mesh geometry={g.steel} castShadow><meshStandardMaterial color="#c3c8cc" metalness={0.9} roughness={0.25} /></mesh>
      <mesh geometry={g.bowl}><meshStandardMaterial color="#6f767c" metalness={0.8} roughness={0.35} /></mesh>
      <mesh geometry={g.splash} receiveShadow><meshStandardMaterial color="#cfdad6" roughness={0.18} /></mesh>
    </>
  );
}

/** Banyo duvar karoları (1,45 m yüksekliğe kadar). */
function BathTiles() {
  const g = useMemo(() => {
    const h = 1.42, t = 0.012, k = (len, pos, rot) => { const b = gBox([len, h, t], [0, 0, 0]), uv = b.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len * 1.7, uv.getY(i) * h * 1.7); b.rotateY(rot); b.translate(...pos); return b; };
    return merge([k(3.4, [-2.25, h / 2, 0.067], 0), k(2.94, [-3.933, h / 2, 1.53], Math.PI / 2), k(0.86, [-0.567, h / 2, 0.49], -Math.PI / 2), k(0.92, [-0.567, h / 2, 2.54], -Math.PI / 2)]);
  }, []);
  const tile = useMemo(() => TEX.wallTile(1, 1), []);
  return <mesh geometry={g} receiveShadow><meshStandardMaterial {...pbr(tile, { r: 0.2, n: 0.5 })} /></mesh>;
}

function Furniture() {
  const rug = useMemo(() => TEX.kilim(), []);
  return (
    <group position={[0, 0.03, 0]}>
      {/* SALON: koltuk, sehpa, TV ünitesi, halı */}
      <mesh position={[2.05, 0.008, 0.2]} receiveShadow>
        <boxGeometry args={[1.9, 0.016, 2.7]} />
        <meshStandardMaterial {...pbr(rug, { r: 1, n: 0.6 })} />
      </mesh>
      <Prop id="sofa_02" position={[1.05, 0, 0.2]} rotation={[0, Math.PI / 2, 0]} height={0.85} />
      <Prop id="modern_coffee_table_01" position={[2.0, 0, 0.2]} rotation={[0, Math.PI / 2, 0]} height={0.42} />
      <Prop id="modern_wooden_cabinet" position={[3.65, 0, 0.2]} rotation={[0, -Math.PI / 2, 0]} height={0.55} />
      <group position={[3.72, 0.55, 0.2]} rotation={[0, -Math.PI / 2, 0]}>
        <Round size={[1.24, 0.71, 0.035]} position={[0, 0.43, 0]} color="#0d0e10" radius={0.012} mat={{ roughness: 0.35 }} />
        <Box size={[1.2, 0.66, 0.002]} position={[0, 0.435, 0.019]} color="#05070a" mat={{ roughness: 0.06, metalness: 0.4 }} shadow={false} />
        <Box size={[0.4, 0.015, 0.2]} position={[0, 0.008, 0]} color="#1a1c1f" /><Box size={[0.06, 0.09, 0.03]} position={[0, 0.05, 0]} color="#1a1c1f" />
      </group>
      <Prop id="side_table_01" position={[1.1, 0, -1.15]} height={0.5} />
      <Prop id="ArmChair_01" position={[2.2, 0, 1.75]} rotation={[0, Math.PI + 0.5, 0]} height={0.85} />
      <Prop id="Shelf_01" position={[3.82, 0, -2.15]} rotation={[0, -Math.PI / 2, 0]} height={1.75} />
      <Prop id="potted_plant_02" position={[3.55, 0, 2.5]} height={0.85} />
      <Prop id="ceramic_vase_01" position={[1.1, 0.5, -1.15]} height={0.28} />
      <Prop id="Ottoman_01" position={[1.15, 0, 2.2]} height={0.42} />
      <Prop id="potted_plant_04" position={[2.0, 0.42, 0.2]} height={0.26} />
      {/* MUTFAK: tezgâh, ocak, buzdolabı, yemek masası */}
      <Round size={[0.62, 0.86, 1.35]} position={[-3.66, 0.43, -2.2]} color="#e8e2d4" radius={0.02} />
      <Round size={[0.62, 0.86, 0.7]} position={[-3.66, 0.43, -0.45]} color="#e8e2d4" radius={0.02} />
      {[[-2.23, 1.3], [-0.44, 0.74]].map(([z, l]) => <Round key={z} size={[0.66, 0.04, l]} position={[-3.62, 0.88, z]} color="#4a4d50" radius={0.01} mat={{ roughness: 0.3 }} />)}
      <Kitchen />
      <Prop id="electric_stove" position={[-3.62, 0, -1.2]} rotation={[0, Math.PI / 2, 0]} height={0.9} />
      <Round size={[0.7, 1.75, 0.68]} position={[-1.3, 0.875, -2.6]} color="#eceef0" radius={0.04} mat={{ metalness: 0.35, roughness: 0.3 }} />
      <Box size={[0.02, 0.5, 0.03]} position={[-0.94, 1.15, -2.45]} color="#a9aeb3" mat={{ metalness: 0.8 }} shadow={false} />
      <Prop id="dining_table" position={[-2.25, 0, -1.2]} rotation={[0, Math.PI / 2, 0]} width={1.5} />
      <Prop id="dining_chair_02" position={[-1.62, 0, -1.3]} rotation={[0, -Math.PI / 2, 0]} height={0.9} />
      <Prop id="dining_chair_02" position={[-2.88, 0, -1.15]} rotation={[0, Math.PI / 2, 0]} height={0.9} />
      {/* BANYO: karo kaplama, küvet, klozet, lavabo, ayna */}
      <BathTiles />
      <Bathtub position={[-3.08, 0, 2.55]} />
      <Toilet position={[-2.1, 0, 0.5]} />
      <Basin position={[-3.4, 0, 0.36]} wall={-0.28} />
    </group>
  );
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

const RED = '#d62828', BLK = '#15181c';
/** Pano içi kablolama: besleme, KAR, tarak, devre çıkışları, nötr ve toprak dönüşleri. */
function Wires({ s }) {
  const stripe = useMemo(() => TEX.earthStripe(), []);
  const z = DEVZ + 0.012, f = DEVZ + 0.042, r = 0.0042;
  const w = (pts, color, k) => <Cable key={k} pts={pts} r={r} color={color} />;
  const xm = PX - 0.2, xk = PX - 0.1, d = 0.02, top = PY - 0.038, bot = PY - 0.162, duct = PY + 0.21, low = PY - 0.222;
  return (
    <>
      {/* dış duvardaki sayaçtan duvarı geçerek gelen besleme: alttan girer, ana şalterin alt klemensine */}
      <Cable pts={[[MX - 0.03, 1.3, MZ + 0.03], [MX - 0.03, 1.12, MZ + 0.03], [MX - 0.03, 1.12, PZ], [xm - d, 1.12, PZ], [xm - d, low, z], [xm - d, bot, z]]} r={0.0065} color={RED} />
      <Cable pts={[[MX + 0.03, 1.3, MZ + 0.03], [MX + 0.03, 1.15, MZ + 0.03], [MX + 0.03, 1.15, PZ], [xm + d, 1.15, PZ], [xm + d, low, z], [xm + d, bot, z]]} r={0.0065} color={BLK} />
      {/* ana şalter üstten KAR girişine */}
      {w([[xm - d, top, z], [xm - d, PY - 0.008, f], [xk - d, PY - 0.008, f], [xk - d, top, z]], RED, 'a')}
      {w([[xm + d, top, z], [xm + d, PY - 0.024, f], [xk + d, PY - 0.024, f], [xk + d, top, z]], BLK, 'b')}
      {/* KAR çıkışı: faz tarağa, nötr baraya */}
      {w([[xk - d, bot, z], [xk - d, low + 0.02, f], [PX - 0.03, low + 0.02, f], [PX - 0.03, PY + 0.0, f], [PX + 0.04, PY + 0.01, f], [PX + 0.04, PY + 0.028, z]], RED, 'c')}
      {w([[xk + d, bot, z], [xk + d, low + 0.034, f], [PX - 0.012, low + 0.034, f], [PX - 0.012, PY - 0.02, f], [PX + 0.07, PY + 0.0, f], [PX + 0.07, PY + 0.14, PZ + 0.034]], BLK, 'd')}
      {s.circuits.map((c, i) => (
        <group key={c.id}>
          {w([[mcbX(i), PY + 0.156, z], [mcbX(i), PY + 0.18, f - 0.01], [mcbX(i), duct, PZ + 0.01]], s.mcbOn[i] ? RED : '#7a2a2a', 'p')}
          {w([[PX + 0.08 + i * 0.04, PY + 0.14, PZ + 0.036], [PX + 0.085 + i * 0.04, PY + 0.185, PZ + 0.05], [PX + 0.08 + i * 0.04, duct, PZ + 0.01]], BLK, 'n')}
          <Cable pts={[[PX + 0.07 + i * 0.032, PY - 0.2, PZ + 0.036], [PX + 0.075 + i * 0.032, PY - 0.09, PZ + 0.03], [PX + 0.262, PY - 0.06 + i * 0.008, PZ + 0.02], [PX + 0.262 + i * 0.004, duct, PZ + 0.008]]} r={0.0038} color="#ffffff" mat={{ map: stripe }} />
        </group>
      ))}
    </>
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
      {[0.1, -0.1].map((o) => <Box key={o} size={[0.54, 0.035, 0.008]} position={[PX, PY + o, PZ - 0.035]} color="#cfd2d6" mat={{ metalness: 0.9, roughness: 0.3 }} shadow={false} />)}
      {/* kablo kanalları: delikli, üst ve alt */}
      <Duct position={[PX, PY + 0.222, PZ - 0.005]} length={0.54} /><Duct position={[PX, PY - 0.232, PZ - 0.005]} length={0.54} h={0.032} />
      {/* klemens barası: nötr (siyah), toprak (sarı-yeşil) */}
      <TermBar pos={[PX + 0.16, PY + 0.14, PZ + 0.02]} n={5} base="#111418" />
      <TermBar pos={[PX + 0.15, PY - 0.2, PZ + 0.02]} n={6} base={null} stripe={stripe} />
      {/* faz tarağı (busbar): sigortaları alttan besler */}
      <Box size={[0.275, 0.012, 0.008]} position={[PX - 0.09, PY + 0.028, DEVZ + 0.012]} color="#c9302c" mat={{ roughness: 0.4 }} shadow={false} />
      {s.circuits.map((c, i) => <Box key={c.id} size={[0.006, 0.02, 0.004]} position={[mcbX(i), PY + 0.039, DEVZ + 0.014]} color="#b87333" mat={{ metalness: 0.95, roughness: 0.3 }} shadow={false} />)}

      {/* ana şalter */}
      <group position={[PX - 0.2, PY - 0.1, DEVZ]}>
        <Breaker w={0.09} h={0.12} poles={2} on={s.mainOn} lever="#b3261e" />
        <Tag position={[0, -0.0295, 0.0225]} size={0.0095}>{`${s.mainA} A  2P`}</Tag>
        <Hot position={[0, 0, 0.03]} onClick={s.clickMain} onHint={hint} hint={s.mainOn ? 'Ana şalter: kapatmak için tıklayın' : 'Ana şalter: açmak için tıklayın'}>
          <mesh visible={false}><boxGeometry args={[0.1, 0.11, 0.08]} /></mesh>
        </Hot>
      </group>
      {/* KAR */}
      <group position={[PX - 0.1, PY - 0.1, DEVZ]}>
        <Breaker w={0.09} h={0.12} poles={2} on={s.karOn} trip={!s.karOn} leverX={-0.02} lever="#23272d" />
        <Box size={[0.018, 0.014, 0.008]} position={[0.025, 0.018, 0.034]} color="#ffd23f" mat={{ emissive: '#7a5a00', emissiveIntensity: 0.4 }} shadow={false} />
        <Box size={[0.008, 0.008, 0.004]} position={[0.025, 0.001, 0.032]} color={s.karOn ? '#22c55e' : '#ef4444'} mat={{ emissive: s.karOn ? '#22c55e' : '#ef4444', emissiveIntensity: 2 }} shadow={false} />
        <Tag position={[0, -0.0295, 0.0225]} size={0.0095}>{`${s.karA} A  30 mA`}</Tag>
        <Hot position={[-0.02, 0.016, 0.03]} onClick={s.resetKar} onHint={hint} hint={s.karOn ? 'KAR kolu (açık)' : 'KAR kolu: sıfırlamak için tıklayın'}>
          <mesh visible={false}><boxGeometry args={[0.04, 0.05, 0.08]} /></mesh>
        </Hot>
        <Hot position={[0.025, 0.018, 0.034]} onClick={s.testKar} onHint={hint} hint="KAR TEST düğmesi: tıklayıp rölenin atmasını izleyin">
          <mesh visible={false}><boxGeometry args={[0.035, 0.035, 0.08]} /></mesh>
        </Hot>
      </group>
      {/* MCB */}
      {s.circuits.map((c, i) => (
        <group key={c.id} position={[mcbX(i), PY + 0.1, DEVZ]}>
          <Breaker w={0.05} h={0.115} on={s.mcbOn[i]} trip={s.tripped[i]} stripe={c.color} />
          <Tag position={[0, 0.0275, 0.0225]} size={0.0105}>{`${c.curve}${c.In}`}</Tag>
          <Hot onClick={() => s.clickMcb(i)} onHint={hint} hint={`${c.tag} sigortası: ${s.mcbOn[i] ? 'kapatmak' : 'açmak'} için tıklayın`} position={[0, 0, 0.03]}>
            <mesh visible={false}><boxGeometry args={[0.05, 0.1, 0.08]} /></mesh>
          </Hot>
        </group>
      ))}
      {/* iç kablolar */}
      <Wires s={s} />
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
      <PoleLine xs={[-22, -10, POLE_X, 14, 26]} z={SZ} h={8} onPole={() => s.show('service')} onHint={hint} />
      {/* abone hattı: direkten dış duvardaki sayaca faz + nötr */}
      <Cable pts={[[POLE_X - 0.06, 7.7, SZ], [1.75, 5.9, -6.6], [1.3, 4.1, -4.5], [MX - 0.03, 2.9, MZ + 0.03], [MX - 0.03, 1.8, MZ + 0.03]]} r={0.011} color="#d62828" />
      <Cable pts={[[POLE_X + 0.06, 7.7, SZ], [1.85, 5.9, -6.6], [1.4, 4.1, -4.5], [MX + 0.03, 2.9, MZ + 0.03], [MX + 0.03, 1.8, MZ + 0.03]]} r={0.011} color="#15181c" />
      <Cyl r={0.03} h={1.0} position={[MX, 2.32, MZ + 0.03]} color="#8d949a" mat={{ roughness: 0.5 }} seg={16} />
      <Hot position={[MX, 1.55, MZ]} rotation={[0, Math.PI, 0]} onClick={() => s.show('meter')} onHint={hint} hint="Elektrik sayacı (dış duvar): bilgi için tıklayın">
        {/* kilitli sayaç kutusu: gövde, camlı pencere, sayaç */}
        <Round size={[0.4, 0.56, 0.14]} position={[0, 0, 0]} color="#cfd4d7" radius={0.015} mat={{ roughness: 0.45 }} />
        <Box size={[0.36, 0.52, 0.01]} position={[0, 0, 0.072]} color="#dde1e3" mat={{ roughness: 0.4 }} />
        <Box size={[0.24, 0.26, 0.006]} position={[0, 0.07, 0.079]} color="#14181c" shadow={false} />
        <Box size={[0.19, 0.22, 0.012]} position={[0, 0.07, 0.082]} color="#eef0ee" shadow={false} />
        <Box size={[0.13, 0.05, 0.004]} position={[0, 0.12, 0.09]} color="#9fcfa8" mat={{ emissive: '#2fbf56', emissiveIntensity: 0.25 }} shadow={false} />
        <Tag position={[0, 0.12, 0.093]} size={0.022} color="#10261a">004271.8</Tag>
        <Tag position={[0, 0.055, 0.0885]} size={0.015}>kWh · 230 V</Tag>
        <Cyl r={0.004} h={0.004} position={[0.06, 0.0, 0.089]} rotation={[Math.PI / 2, 0, 0]} color="#ff3b30" mat={{ emissive: '#ff3b30', emissiveIntensity: 1 }} seg={10} />
        <Cyl r={0.012} h={0.01} position={[0.15, -0.05, 0.08]} rotation={[Math.PI / 2, 0, 0]} color="#8b9196" mat={{ metalness: 0.9, roughness: 0.3 }} seg={16} />
        <Box size={[0.07, 0.06, 0.002]} position={[0, -0.16, 0.078]} color="#f2c417" shadow={false} />
      </Hot>
      {s.labels && (
        <>
          <Label position={[POLE_X, 8.6, SZ]} near={30}>Şebeke 3 faz + nötr</Label>
          <Label position={[MX, 2.0, MZ - 0.1]} near={7}>Sayaç</Label>
        </>
      )}
    </group>
  );
}

/** [x, z, en, yükseklik, derinlik, kat, renk, tohum] */
const HOUSES = [
  [-17, 0, 8, 3.1, 7, 1, '#ead9b5', 1], [18, -1, 8.4, 6.2, 7, 2, '#d9b99a', 2], [-32, -1, 9, 6.2, 7.5, 2, '#cfd6cf', 6], [33, 0, 9, 3.1, 7.5, 1, '#e6d2c0', 7],
  [-17, -24, 10, 6.2, 8, 2, '#e8dcc0', 3], [-1, -25, 10.5, 9.3, 8.5, 3, '#e3c9a8', 8], [16, -24, 9.5, 6.2, 8, 2, '#d5dbe0', 9], [33, -25, 11, 12.4, 9, 4, '#e9e2d2', 10], [-34, -25, 11, 9.3, 9, 3, '#dcc3b0', 11],
  [16, 24, 9, 9.3, 8, 3, '#e6dcc8', 4], [-14, 24, 9.5, 6.2, 8, 2, '#dfc7a2', 5], [1, 25, 9, 6.2, 8, 2, '#d3d9cf', 12], [32, 25, 10.5, 12.4, 9, 4, '#e2d0b6', 13], [-31, 25, 10.5, 9.3, 9, 3, '#e8e0d0', 14],
];
function Neighborhood() {
  const path = useMemo(() => TEX.pavement(0.8, 2), []);
  return (
    <group>
      <Street z={-13} width={7} />
      <Street z={13} width={7} />
      <StreetProps z={13} side={-1} /><StreetProps z={-13} side={1} shift={-3} />
      {/* parsel çitleri */}
      <GateFence from={[-9, -7]} to={[9, -7]} gap={[-0.75, 1.05]} /><GateFence from={[-9, 7]} to={[9, 7]} gap={[-1.2, 1.2]} />
      <Fence from={[-9, -7]} to={[-9, 7]} /><Fence from={[9, -7]} to={[9, 7]} />
      {/* komşu evler: cepheler sokağa bakar */}
      {HOUSES.map(([x, z, w, h, d, f, c, sd]) => <Block key={`${x}${z}`} position={[x, 0, z]} size={[w, h, d]} floors={f} color={c} seed={sd} rot={z > 13 ? Math.PI : 0} />)}
      {/* bahçe: kapıdan eve beton yol, çit bitkileri */}
      <Box size={[1.6, 0.05, 3.9]} position={[0, 0.005, 5.15]} color="#cfc9bd" mat={pbr(path, { n: 1.2 })} />
      <Box size={[1.3, 0.05, 3.9]} position={[0.15, 0.005, -6.15]} color="#cfc9bd" mat={pbr(path, { n: 1.2 })} />
      <Hedge position={[-5, 0.02, 6.5]} size={[6.6, 0.75, 0.55]} /><Hedge position={[5, 0.02, 6.5]} size={[6.6, 0.75, 0.55]} />
      <Hedge position={[-4.75, 0.02, -1]} size={[3.2, 0.55, 0.5]} rotation={Math.PI / 2} /><Hedge position={[4.75, 0.02, 1]} size={[3.2, 0.55, 0.5]} rotation={Math.PI / 2} />
      {/* sokak lambaları ve araçlar */}
      {[-20, -4, 12, 28].map((x) => <Lamp key={x} position={[x, 0, -9.3]} rot={Math.PI / 2} />)}
      {[-26, -12, 14, 30].map((x) => <Lamp key={x} position={[x, 0, 9.3]} rot={-Math.PI / 2} />)}
      {[[-14, 10.8, 0], [-3, 10.8, 0], [10, 10.8, 0], [4, 15.2, Math.PI], [-18, 15.2, Math.PI]].map(([x, z, r], i) => <Car key={i} position={[x, 0, z]} rotation={r} color={carColor(i)} type={carType(i)} taxi={i === 4} />)}
      {[[-8, -10.8, Math.PI], [14, -15.2, 0]].map(([x, z, r], i) => <Car key={`b${i}`} position={[x, 0, z]} rotation={r} color={carColor(i + 2)} type={carType(i + 3)} />)}
      {[[-7, -5, 1.2], [7, -5.5, 1], [-8, 3, 1.1], [8, 4, 1.3], [-25, 6, 1.2], [26, 5, 1.1], [-25, -6, 1.3], [26, -6.5, 1.2], [-8.5, -21, 1.3], [8, -21.5, 1.2], [24.5, -22, 1.4], [-25.5, -22, 1.2], [8.6, 21, 1.2], [-6, 21.5, 1.3], [24, 21, 1.3], [-23, 21.5, 1.2]].map(([x, z, k], i) => <Tree key={i} position={[x, 0, z]} s={k} />)}
    </group>
  );
}

const street = makeGround([{ z: -13, width: 7 }, { z: 13, width: 7 }]);
const GROUND = (x, z) => (Math.abs(x) < 4.25 && Math.abs(z) < 3.25 ? 0.03 : street(x, z));
const INDOOR = (x, z) => Math.abs(x) < 4.1 && z > -3.1 && z < 2.6;
const CARS = [[-14, 10.8], [-3, 10.8], [10, 10.8], [4, 15.2], [-18, 15.2], [-8, -10.8], [14, -15.2]];
const OBST = [
  // ev duvarları (güney yüzü açık; giriş ve iç kapı boşlukları serbest)
  obs(-2.15, -3, 3.7, 0.14), obs(2.33, -3, 3.46, 0.14), obs(-4, 0, 0.14, 6.12), obs(4, 0, 0.14, 6.12),
  obs(-0.5, -2.3, 0.14, 1.36), obs(-0.5, 0.2, 0.14, 1.56), obs(-0.5, 2.52, 0.14, 1.0), obs(-2.25, 0, 3.5, 0.14),
  // yalnızca büyük mobilya; alçak olanların (son değer) üstüne zıplanabilir
  obs(1.05, 0.2, 0.8, 1.9, 0.48), obs(2.0, 0.2, 0.55, 1.15, 0.45), obs(3.68, 0.2, 0.45, 1.9, 0.58),
  obs(-3.68, -1.45, 0.6, 2.8), obs(-1.3, -2.6, 0.68, 0.66), obs(-2.25, -1.2, 0.75, 1.3, 0.8), obs(-3.08, 2.55, 1.65, 0.74, 0.57),
  // komşu evler
  ...HOUSES.map(([x, z, w, , d]) => obs(x, z, w + 0.1, d + 0.1)),
  // parsel çiti (güneyde kapı var)
  obs(-4.9, -7, 8.3, 0.2), obs(5.05, -7, 7.9, 0.2), obs(-5.1, 7, 7.8, 0.2), obs(5.1, 7, 7.8, 0.2), obs(-9, 0, 0.2, 14), obs(9, 0, 0.2, 14),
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
      {cab(0, [[mx(0), PY + 0.24, PZ], [mx(0), YC.c1, PZ], [1.2, YC.c1, PZ], [1.2, YC.c1, -0.8], [2.8, YC.c1, -0.8], [2.8, YC.c1, 0.5], [2, YC.c1, 1.8]])}
      {cab(0, [[1.2, YC.c1, -0.8], [-0.5, YC.c1, -0.8], [-2.2, YC.c1, -1.5]])}
      {cab(0, [[-2.2, YC.c1, -1.5], [-2.2, YC.c1, 0.2], [-2.2, YC.c1, 1.5]])}
      {cab(1, [[mx(1), PY + 0.24, PZ], [mx(1), YC.c2, PZ], [3.84, YC.c2, PZ], [3.84, YC.c2, -1.2], [3.84, YC.c2, 1.5]])}
      {sock(1, 3.6, 0.33, -2.93)}{drop(1, 3.6, 0.33, PZ)}
      {sock(1, 3.93, 0.3, -1.2, -Math.PI / 2)}{drop(1, 3.84, 0.3, -1.2)}
      {sock(1, 3.93, 0.3, 1.5, -Math.PI / 2)}{drop(1, 3.84, 0.3, 1.5)}
      {cab(2, [[mx(2), PY + 0.24, PZ], [mx(2), YC.c3, PZ], [-3.6, YC.c3, PZ]])}
      {[[-1.2, 0.5], [-2.4, 1.1], [-3.4, 1.1]].map(([x, y]) => <group key={x}>{sock(2, x, y, -2.93)}{drop(2, x, y, PZ)}</group>)}
      {cab(3, [[mx(3), PY + 0.24, PZ], [mx(3), YC.c4, PZ], [-1.2, YC.c4, PZ], [-1.2, YC.c4, 0.8], [-3.84, YC.c4, 0.8], [-3.84, YC.c4, 2.2]])}
      <Hot position={[-3.82, 1.85, 0.8]} onClick={() => { s.select('c4'); s.show('outlets'); }} onHint={hint} hint="C4 · Banyo ve termosifon: hesabı göstermek için tıklayın">
        <Cyl r={0.2} h={0.55} color="#f5f5f0" mat={{ roughness: 0.3 }} />
      </Hot>
      {drop(3, -3.84, 1.62, 0.8)}
      {sock(3, -3.93, 1.15, 2.2, Math.PI / 2)}{drop(3, -3.84, 1.15, 2.2)}
      {cab(4, [[mx(4), PY + 0.24, PZ], [mx(4), YC.c5, PZ], [3.7, YC.c5, PZ], [3.7, YC.c5, -1.5], [3.78, 2.12, -1.5]])}
      <Hot position={[3.84, 2.12, -1.5]} onClick={() => { s.select('c5'); s.show('outlets'); }} onHint={hint} hint="C5 · Klima: hesabı göstermek için tıklayın">
        <Box size={[0.22, 0.3, 0.95]} color="#f5f5f0" />
        <Box size={[0.04, 0.05, 0.8]} position={[-0.12, -0.12, 0]} color="#23272d" shadow={false} />
      </Hot>
      {/* topraklama: pano → duvar dibi → dış duvar → muayene rögarındaki çubuk */}
      <Cable pts={[[PX - 0.2, PY - 0.2, PZ], [PX - 0.2, PY - 0.3, PZ], [PX - 0.2, 0.14, PZ], [EX, 0.14, PZ], [EX, 0.3, PZ], [EX, 0.3, MZ + 0.02], [EX, 0.05, MZ + 0.02], [EX, 0.05, EZ + 0.02], [EX, 0.02, EZ + 0.02]]} r={0.009} color="#fff" mat={{ map: stripe }} />
      <Hot position={[EX, 0, EZ]} onClick={() => s.show('earth')} onHint={hint} hint="Topraklama çubuğu: bilgi için tıklayın">
        {/* açık rögar: beton çerçeve, koyu kuyu, yana alınmış kapak */}
        {[-1, 1].map((k) => <Box key={k} size={[0.5, 0.07, 0.08]} position={[0, 0.012, k * 0.21]} color="#a9aaa5" mat={{ roughness: 0.95 }} />)}
        {[-1, 1].map((k) => <Box key={k} size={[0.08, 0.07, 0.34]} position={[k * 0.21, 0.012, 0]} color="#a9aaa5" mat={{ roughness: 0.95 }} />)}
        <Box size={[0.34, 0.01, 0.34]} position={[0, 0, 0]} color="#17140f" mat={{ roughness: 1 }} shadow={false} />
        <Box size={[0.44, 0.04, 0.44]} position={[0.52, 0.02, -0.06]} rotation={[0, 0.3, 0]} color="#7d8083" mat={{ roughness: 0.85 }} />
        <Cyl r={0.014} h={0.16} position={[0, 0.06, 0]} color="#b87333" mat={{ metalness: 0.95, roughness: 0.3 }} seg={14} />
        <Cyl r={0.026} h={0.035} position={[0, 0.055, 0.012]} rotation={[Math.PI / 2, 0, 0]} color="#c9a24a" mat={{ metalness: 0.95, roughness: 0.3 }} seg={6} />
      </Hot>
      {s.labels && <Label position={[EX, 0.42, EZ]} near={8}>Toprak çubuğu</Label>}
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
      <Wall from={[-4, -3]} to={[4, -3]} gaps={[[-3.2, -2.55, 1.15, 2.05], [-0.3, 0.6], [1.95, 3.25, 0.95, 2.1]]} />
      <Wall from={[-4, -3]} to={[-4, 3]} gaps={[[1.25, 1.85, 1.55, 2.1]]} />
      <Wall from={[4, -3]} to={[4, 3]} />
      <Wall from={[-0.5, -3]} to={[-0.5, 3]} gaps={[[-1.6, -0.6], [1, 2]]} />
      <Wall from={[-4, 0]} to={[-0.5, 0]} />
      <Window position={[2.6, 1.525, -3]} w={1.3} h={1.15} curtain="#b9c3b4" />
      <Window position={[-2.875, 1.6, -3]} w={0.65} h={0.9} />
      <Window position={[-4, 1.825, 1.55]} rot={Math.PI / 2} w={0.6} h={0.55} frosted />
      <Door x={-0.5} z0={-1.6} z1={-0.6} hinge={1} />
      <Door x={-0.5} z0={1} z1={2} hinge={1} />
      <Entrance />
      <Skirting />
      <Furniture />
      <Service />
      <Panel />
      <Circuits />
      <Neighborhood />
      <Walker active={s.walk} controlsRef={controlsRef} start={[0, 0, 10.4]} obstacles={OBST} ground={GROUND} indoor={INDOOR} onExit={() => useKonut.setState({ walk: false })} />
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
