'use client';
import { useMemo } from 'react';
import { ExtrudeGeometry, Shape } from 'three';
import { Box, Cyl, Cable, Hot, Prop } from './parts';
import { TEX, pbr } from './textures';

/** Asfalt yol: kaldırım, bordür, şerit çizgileri. Yol x ekseni boyunca uzanır, z merkezli. */
export function Street({ z = 0, length = 320, width = 7 }) {
  const asphalt = useMemo(() => TEX.asphalt(length / 4, width / 4), [length, width]);
  const walk = useMemo(() => TEX.pavement(length / 2, 1), [length]);
  const dashes = Math.floor(length / 5);
  return (
    <group position={[0, 0, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[length, width]} />
        <meshStandardMaterial {...pbr(asphalt, { r: 0.92, n: 1.6 })} />
      </mesh>
      {[-1, 1].map((k) => (
        <group key={k}>
          <Box size={[length, 0.16, 0.18]} position={[0, 0.08, k * (width / 2 + 0.09)]} color="#bdbdb8" mat={pbr(walk, { r: 0.9 })} />
          <Box size={[length, 0.14, 2.4]} position={[0, 0.07, k * (width / 2 + 1.38)]} color="#ffffff" mat={pbr(walk, { r: 0.88, n: 1.2 })} />
          <Box size={[length, 0.012, 0.1]} position={[0, 0.02, k * (width / 2 - 0.3)]} color="#e9e6dc" shadow={false} />
        </group>
      ))}
      {Array.from({ length: dashes }, (_, i) => (
        <Box key={i} size={[2, 0.012, 0.14]} position={[-length / 2 + 2.5 + i * 5, 0.02, 0]} color="#efe9c9" shadow={false} />
      ))}
    </group>
  );
}

export function Lamp({ position, rot = 0 }) {
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <Prop id="street_lamp_02" height={6.6} />
    </group>
  );
}

/** Kaldırım eşyaları: hidrant, çöp kovası, bank, saksı ve çalılar. Yol x ekseni boyunca uzanır. */
export function StreetProps({ z = 0, width = 7, side = 1, shift = 0 }) {
  const zc = z + side * (width / 2 + 1.3), face = side > 0 ? Math.PI : 0;
  return (
    <group>
      <Prop id="fire_hydrant" position={[-5 + shift, 0.14, zc]} height={0.85} />
      <Prop id="metal_trash_can" position={[2 + shift, 0.14, zc]} height={0.95} />
      <Prop id="painted_wooden_bench" position={[9 + shift, 0.14, zc]} rotation={[0, face, 0]} height={0.9} />
      <Prop id="planter_box_02" position={[15 + shift, 0.14, zc]} height={0.7} />
      <Prop id="shrub_02" position={[-14 + shift, 0.14, zc]} height={0.9} />
      <Prop id="shrub_03" position={[22 + shift, 0.14, zc]} height={0.9} />
    </group>
  );
}

const CAR_COL = ['#e8e8e6', '#a9adb3', '#2a2d31', '#b0262c', '#2f4f7f', '#d8d4c8', '#5b6b52'];
/** Gövde profili (yan görünüş, x ileri): [uzunluk, kaput, tavan ön, tavan arka, bagaj, çatı yüksekliği, ön cam tabanı, arka cam tabanı] */
const TYPES = {
  sedan: { L: 4.55, hood: 0.84, roof: 1.46, rf: 0.55, rr: -0.75, trunk: 0.9, ws: 0.95, rg: -1.25 },
  hatch: { L: 4.0, hood: 0.8, roof: 1.5, rf: 0.45, rr: -1.2, trunk: 1.05, ws: 0.85, rg: -1.55 },
  suv: { L: 4.6, hood: 0.98, roof: 1.75, rf: 0.5, rr: -1.7, trunk: 1.15, ws: 0.95, rg: -1.95 },
  coupe: { L: 4.4, hood: 0.74, roof: 1.3, rf: 0.35, rr: -0.85, trunk: 0.88, ws: 1.05, rg: -1.3 },
  van: { L: 5.2, hood: 0.88, roof: 2.05, rf: 1.5, rr: -2.4, trunk: 1.2, ws: 1.95, rg: -2.55 },
};
/** Köşeleri r yarıçapıyla yuvarlanan çokgen (araç profili için). */
function roundedShape(pts, rs) {
  const sh = new Shape(), n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const r = Math.min(rs[i] ?? 0.1, la / 2.2, lb / 2.2);
    const p1 = [p[0] + ((a[0] - p[0]) / la) * r, p[1] + ((a[1] - p[1]) / la) * r];
    const p2 = [p[0] + ((b[0] - p[0]) / lb) * r, p[1] + ((b[1] - p[1]) / lb) * r];
    if (i === 0) sh.moveTo(p1[0], p1[1]); else sh.lineTo(p1[0], p1[1]);
    sh.quadraticCurveTo(p[0], p[1], p2[0], p2[1]);
  }
  sh.closePath();
  return sh;
}
function useCarGeo(type) {
  return useMemo(() => {
    const t = TYPES[type] ?? TYPES.sedan, h = t.L / 2;
    const pts = [[-h, 0.3], [h, 0.3], [h + 0.02, 0.62], [h, t.hood - 0.06], [t.ws, t.hood + 0.02], [t.rf, t.roof], [t.rr, t.roof], [t.rg, t.trunk + 0.02], [-h + 0.05, t.trunk], [-h - 0.02, 0.6]];
    const rs = [0.12, 0.12, 0.2, 0.25, 0.35, 0.3, 0.3, 0.4, 0.2, 0.2];
    const body = roundedShape(pts, rs);
    const gl = [[t.ws - 0.14, t.hood + 0.08], [t.rf - 0.1, t.roof - 0.1], [t.rr + 0.1, t.roof - 0.1], [t.rg + 0.14, t.trunk + 0.08]];
    const glass = roundedShape(gl, [0.06, 0.1, 0.1, 0.06]);
    const W = 1.78;
    const g1 = new ExtrudeGeometry(body, { depth: W - 0.16, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 4, curveSegments: 8 });
    g1.translate(0, 0, -(W - 0.16) / 2);
    const g2 = new ExtrudeGeometry(glass, { depth: W + 0.02, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 6 });
    g2.translate(0, 0, -(W + 0.02) / 2);
    return { g1, g2, t, W };
  }, [type]);
}
export function Car({ position, rotation = 0, color = CAR_COL[0], type = 'sedan', taxi = false }) {
  const { g1, g2, t, W } = useCarGeo(type);
  const wheels = [[-t.L / 2 + 0.85, 1], [-t.L / 2 + 0.85, -1], [t.L / 2 - 0.85, 1], [t.L / 2 - 0.85, -1]];
  const paint = taxi ? '#e8b923' : color;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={g1} castShadow receiveShadow><meshPhysicalMaterial color={paint} metalness={0.6} roughness={0.28} clearcoat={1} clearcoatRoughness={0.08} /></mesh>
      <mesh geometry={g2}><meshStandardMaterial color="#0d141b" metalness={0.3} roughness={0.04} /></mesh>
      {/* tekerlekler: lastik + jant */}
      {wheels.map(([x, k], i) => (
        <group key={i} position={[x, 0.34, k * (W / 2 - 0.05)]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh position={[0, k * 0.07, 0]}><cylinderGeometry args={[0.42, 0.42, 0.03, 28]} /><meshStandardMaterial color="#0b0c0e" roughness={1} /></mesh>
          <mesh castShadow><cylinderGeometry args={[0.34, 0.34, 0.24, 28]} /><meshStandardMaterial color="#16171a" roughness={0.9} /></mesh>
          <mesh position={[0, k * 0.125, 0]}><cylinderGeometry args={[0.21, 0.21, 0.02, 24]} /><meshStandardMaterial color="#c9ced4" metalness={0.9} roughness={0.25} /></mesh>
        </group>
      ))}
      {/* farlar ve stoplar, plaka */}
      {[-1, 1].map((k) => (
        <group key={k}>
          <Box size={[0.06, 0.12, 0.3]} position={[t.L / 2 + 0.03, 0.62, k * 0.6]} color="#f6f1dc" mat={{ emissive: '#fff4c9', emissiveIntensity: 0.8 }} shadow={false} />
          <Box size={[0.05, 0.1, 0.32]} position={[-t.L / 2 - 0.03, 0.65, k * 0.62]} color="#9c1c1c" mat={{ emissive: '#ff2a2a', emissiveIntensity: 0.6 }} shadow={false} />
        </group>
      ))}
      <Box size={[0.03, 0.13, 0.52]} position={[t.L / 2 + 0.05, 0.42, 0]} color="#f5f5f0" shadow={false} />
      {taxi && <Box size={[0.3, 0.12, 0.5]} position={[0, t.roof + 0.08, 0]} color="#fff8d8" mat={{ emissive: '#ffe58a', emissiveIntensity: 0.9 }} shadow={false} />}
    </group>
  );
}
export const carColor = (i) => CAR_COL[i % CAR_COL.length];
export const carType = (i) => ['sedan', 'hatch', 'suv', 'coupe', 'van', 'sedan', 'hatch'][i % 7];

/** Komşu bina: bitişik evler/apartmanlar. */
export function Block({ position, size = [7, 6, 6], floors = 2, color = '#d9cdb5', roof = '#8f4a3c', seed = 1 }) {
  const facade = useMemo(() => TEX.facade(size[0] / 3, size[1] / 3), [size]);
  const [w, h, d] = size;
  const win = [];
  for (let f = 0; f < floors; f++) for (let i = 0; i < 3; i++) win.push([-w / 2 + (w / 3) * (i + 0.5), 1.5 + (h / floors) * f, d / 2 + 0.03, (seed + f * 3 + i) % 4 === 0]);
  return (
    <group position={position}>
      <Box size={size} position={[0, h / 2, 0]} color={color} mat={pbr(facade, { r: 0.92, n: 1.2 })} />
      {win.map(([x, y, z, lit], i) => (
        <Box key={i} size={[1.0, 1.2, 0.06]} position={[x, y, z]} color="#9fc2e0" mat={{ transparent: true, opacity: 0.6, roughness: 0.05, depthWrite: false, emissive: lit ? '#ffd9a0' : '#000', emissiveIntensity: lit ? 0.9 : 0 }} shadow={false} />
      ))}
      <mesh position={[0, h + 0.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[Math.max(w, d) * 0.78, 1.8, 4]} />
        <meshStandardMaterial color={roof} roughness={0.85} flatShading />
      </mesh>
    </group>
  );
}

/** Demir parmaklıklı çit (x veya z ekseninde). */
export function Fence({ from, to, h = 1.2 }) {
  const dx = to[0] - from[0], dz = to[1] - from[1];
  const len = Math.hypot(dx, dz), n = Math.max(1, Math.round(len / 1.4));
  const ang = Math.atan2(-dz, dx);
  return (
    <group position={[from[0], 0, from[1]]} rotation={[0, ang, 0]}>
      {Array.from({ length: n + 1 }, (_, i) => <Box key={i} size={[0.05, h, 0.05]} position={[(len / n) * i, h / 2, 0]} color="#2f3438" shadow={false} />)}
      {[0.25, h - 0.1].map((y) => <Box key={y} size={[len, 0.04, 0.04]} position={[len / 2, y, 0]} color="#2f3438" shadow={false} />)}
    </group>
  );
}

/**
 * Türkiye tipi alçak gerilim direk hattı: betonarme direk, travers, 3 faz + 1 nötr (4 iletken).
 * xs: direklerin x konumları; hat x ekseni boyunca.
 */
export function PoleLine({ xs, z, h = 8, onPole, onHint }) {
  const conc = useMemo(() => TEX.concrete(1, 4), []);
  const offs = [-0.55, -0.18, 0.18, 0.55];
  const cols = ['#d62828', '#d9b81f', '#2d5fd0', '#15181c']; // L1 kırmızı, L2 sarı, L3 mavi, nötr siyah
  return (
    <group>
      {xs.map((x) => (
        <Hot key={x} onClick={onPole} onHint={onHint} hint="Şebeke direği: bilgi için tıklayın">
          <Cyl r={0.1} rb={0.17} h={h} position={[x, h / 2, z]} color="#ffffff" mat={pbr(conc, { r: 0.95 })} seg={16} />
          <Box size={[0.1, 0.12, 1.5]} position={[x, h - 0.3, z]} color="#7b7f84" mat={{ metalness: 0.5 }} />
          {offs.map((o, i) => <Cyl key={i} r={0.035} h={0.16} position={[x, h - 0.18, z + o]} color="#d9d3c4" mat={{ roughness: 0.2 }} seg={10} />)}
        </Hot>
      ))}
      {xs.slice(0, -1).map((x, k) => offs.map((o, i) => (
        <Cable key={`${k}-${i}`} pts={[[x, h - 0.1, z + o], [(x + xs[k + 1]) / 2, h - 0.75, z + o], [xs[k + 1], h - 0.1, z + o]]} r={0.012} color={cols[i]} />
      )))}
    </group>
  );
}

/** Yol/kaldırım yüksekliği: karakterin ayağı kaldırıma gömülmesin diye. streets: [{z, width}] */
export function makeGround(streets) {
  return (x, z) => {
    for (const st of streets) {
      const d = Math.abs(z - st.z) - st.width / 2;
      if (d > -0.001 && d < 0) return 0.012;
      if (d >= 0 && d < 0.18) return 0.16;
      if (d >= 0.18 && d < 2.58) return 0.14;
    }
    return 0;
  };
}

/** İki ayrı çit parçası ve kapı direkleri: from-to arası kapı boşluğu bırakır. */
export function GateFence({ from, to, gap = [-1, 1], h = 1.2 }) {
  const horiz = from[1] === to[1];
  const a = horiz ? from[0] : from[1], b = horiz ? to[0] : to[1], c = horiz ? from[1] : from[0];
  const pt = (v) => (horiz ? [v, c] : [c, v]);
  return (
    <group>
      <Fence from={pt(a)} to={pt(gap[0])} h={h} />
      <Fence from={pt(gap[1])} to={pt(b)} h={h} />
      {gap.map((g) => <Box key={g} size={[0.14, h + 0.35, 0.14]} position={[pt(g)[0], (h + 0.35) / 2, pt(g)[1]]} color="#8d9096" mat={{ roughness: 0.8 }} />)}
    </group>
  );
}

/** Dikdörtgen engel: merkez + boyut. */
export const obs = (cx, cz, w, d) => ({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2 });
