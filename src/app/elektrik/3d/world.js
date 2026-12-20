'use client';
import { useMemo } from 'react';
import { CatmullRomCurve3, CylinderGeometry, TubeGeometry, Vector3 } from 'three';
import { Box, Cyl, Cable, Hot, Prop, Hedge } from './parts';
import { gBox, gCyl, merge } from './geo';
import { TEX, pbr } from './textures';

/** Asfalt yol: kaldırım, bordür, şerit çizgileri. Yol x ekseni boyunca uzanır, z merkezli. */
export function Street({ z = 0, length = 320, width = 7 }) {
  const asphalt = useMemo(() => TEX.asphalt(length / 4, width / 4), [length, width]);
  const walk = useMemo(() => TEX.pavement(length / 2, 1), [length]);
  const lines = useMemo(() => merge(Array.from({ length: Math.floor(length / 5) }, (_, i) => gBox([2, 0.012, 0.13], [-length / 2 + 2.5 + i * 5, 0.03, 0]))), [length]);
  return (
    <group position={[0, 0, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
        <planeGeometry args={[length, width]} />
        <meshStandardMaterial {...pbr(asphalt, { r: 0.92, n: 1.6 })} />
      </mesh>
      {[-1, 1].map((k) => (
        <group key={k}>
          <Box size={[length, 0.16, 0.18]} position={[0, 0.08, k * (width / 2 + 0.09)]} color="#bdbdb8" mat={pbr(walk, { r: 0.9 })} />
          <Box size={[length, 0.14, 2.4]} position={[0, 0.07, k * (width / 2 + 1.38)]} color="#ffffff" mat={pbr(walk, { r: 0.88, n: 1.2 })} />
          <Box size={[length, 0.012, 0.1]} position={[0, 0.03, k * (width / 2 - 0.3)]} color="#e9e6dc" shadow={false} />
        </group>
      ))}
      <mesh geometry={lines} receiveShadow><meshStandardMaterial color="#e9e6d8" roughness={0.8} /></mesh>
    </group>
  );
}

/** LED sokak lambası: konik galvaniz direk, kavisli konsol, yassı armatür. */
export function Lamp({ position, rot = 0 }) {
  const g = useMemo(() => {
    const arm = new TubeGeometry(new CatmullRomCurve3([[0, 5.6, 0], [0.06, 6.25, 0], [0.45, 6.62, 0], [1.25, 6.72, 0]].map((p) => new Vector3(...p))), 16, 0.035, 8, false);
    return {
      pole: merge([gCyl(0.045, 0.085, 5.8, [0, 2.9, 0]), arm, gBox([0.34, 0.03, 0.34], [0, 0.015, 0]), gBox([0.12, 0.4, 0.02], [0, 0.8, 0.085])]),
      head: merge([gBox([0.62, 0.07, 0.24], [1.5, 6.73, 0], [0, 0, 0.04]), gBox([0.3, 0.05, 0.16], [1.42, 6.78, 0], [0, 0, 0.04])]),
      led: gBox([0.46, 0.012, 0.17], [1.53, 6.69, 0], [0, 0, 0.04]),
    };
  }, []);
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <mesh geometry={g.pole} castShadow><meshStandardMaterial color="#9aa0a5" metalness={0.7} roughness={0.42} /></mesh>
      <mesh geometry={g.head} castShadow><meshStandardMaterial color="#3a3f45" metalness={0.5} roughness={0.45} /></mesh>
      <mesh geometry={g.led}><meshStandardMaterial color="#fbf8ec" emissive="#fff3cf" emissiveIntensity={0.35} /></mesh>
    </group>
  );
}

/** Galvaniz çöp konteyneri: konik gövde, kubbe kapak, tekerlek. */
function Dumpster({ position, rot = 0 }) {
  const g = useMemo(() => {
    const body = new CylinderGeometry(0.82, 0.66, 0.85, 4, 1);
    body.rotateY(Math.PI / 4); body.scale(1.12, 1, 0.8); body.translate(0, 0.62, 0);
    const lid = new CylinderGeometry(0.47, 0.47, 1.3, 24);
    lid.rotateZ(Math.PI / 2); lid.scale(1, 0.55, 1); lid.translate(0, 1.05, 0);
    const ribs = [-0.4, 0, 0.4].flatMap((x) => [-1, 1].map((k) => gBox([0.05, 0.8, 0.04], [x, 0.62, k * 0.43])));
    const wheels = [-0.45, 0.45].flatMap((x) => [-0.28, 0.28].map((z) => gCyl(0.09, 0.09, 0.05, [x, 0.09, z], [Math.PI / 2, 0, 0], 16)));
    return { body: merge([body, lid, ...ribs, gBox([1.42, 0.05, 1.02], [0, 1.05, 0])]), wheels: merge(wheels) };
  }, []);
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <mesh geometry={g.body} castShadow receiveShadow><meshStandardMaterial color="#8f979c" metalness={0.65} roughness={0.5} /></mesh>
      <mesh geometry={g.wheels}><meshStandardMaterial color="#1b1c1e" roughness={0.9} /></mesh>
    </group>
  );
}

/** Kaldırım eşyaları: hidrant, çöp konteyneri, bank, dolu saksı, elektrik saha dolabı. Yol x ekseni boyunca uzanır. */
export function StreetProps({ z = 0, width = 7, side = 1, shift = 0 }) {
  const zc = z + side * (width / 2 + 1.75), face = side > 0 ? Math.PI : 0;
  return (
    <group>
      <Prop id="fire_hydrant" skip="aged" position={[-5 + shift, 0.14, zc]} height={0.8} />
      <Dumpster position={[6 + shift, 0.14, zc]} />
      <Prop id="painted_wooden_bench" position={[9 + shift, 0.14, zc]} rotation={[0, face, 0]} height={0.85} />
      <Prop id="planter_box_02" position={[11.2 + shift, 0.14, zc]} height={0.45} />
      <Hedge position={[11.2 + shift, 0.5, zc]} size={[1.1, 0.5, 0.4]} />
      <Prop id="utility_box_01" position={[-9 + shift, 0.14, zc]} rotation={[0, face, 0]} height={1.25} />
    </group>
  );
}

export { Car, carColor, carType } from './car';
export { Block } from './house';

/** Demir parmaklıklı çit (x veya z ekseninde). */
export function Fence({ from, to, h = 1.2 }) {
  const dx = to[0] - from[0], dz = to[1] - from[1], len = Math.hypot(dx, dz), ang = Math.atan2(-dz, dx);
  const g = useMemo(() => {
    const n = Math.max(1, Math.round(len / 2)), m = Math.max(1, Math.round(len / 0.13));
    return {
      base: gBox([len + 0.2, 0.32, 0.2], [len / 2, 0.16, 0]),
      cap: gBox([len + 0.26, 0.05, 0.27], [len / 2, 0.345, 0]),
      iron: merge([
        ...Array.from({ length: n + 1 }, (_, i) => gBox([0.055, h - 0.3, 0.055], [(len / n) * i, 0.34 + (h - 0.3) / 2, 0])),
        ...[0.48, h - 0.1].map((y) => gBox([len, 0.035, 0.035], [len / 2, y, 0])),
        ...Array.from({ length: m }, (_, i) => gCyl(0.008, 0.008, h - 0.45, [(len / m) * (i + 0.5), 0.45 + (h - 0.45) / 2, 0], [0, 0, 0], 6)),
      ]),
    };
  }, [len, h]);
  const wall = useMemo(() => TEX.stucco(6, 0.3), []);
  return (
    <group position={[from[0], 0, from[1]]} rotation={[0, ang, 0]}>
      <mesh geometry={g.base} castShadow receiveShadow><meshStandardMaterial {...pbr(wall)} color="#d8d0c0" /></mesh>
      <mesh geometry={g.cap} castShadow receiveShadow><meshStandardMaterial color="#b9b3a6" roughness={0.9} /></mesh>
      <mesh geometry={g.iron} castShadow><meshStandardMaterial color="#24282c" metalness={0.5} roughness={0.5} /></mesh>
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
        <Cable key={`${k}-${i}`} pts={Array.from({ length: 13 }, (_, q) => [x + ((xs[k + 1] - x) * q) / 12, h - 0.1 - 0.5 * (1 - Math.pow(q / 6 - 1, 2)), z + o])} r={0.012} color={cols[i]} />
      )))}
    </group>
  );
}

/** Yol/kaldırım yüksekliği: karakterin ayağı kaldırıma gömülmesin diye. streets: [{z, width}] */
export function makeGround(streets) {
  return (x, z) => {
    for (const st of streets) {
      const d = Math.abs(z - st.z) - st.width / 2;
      if (d > -0.001 && d < 0) return 0.015;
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

/** Dikdörtgen engel: merkez + boyut; h verilirse üstüne zıplanabilir yükseklik. */
export const obs = (cx, cz, w, d, h) => ({ h, x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2 });
