'use client';
import { useMemo } from 'react';
import { ExtrudeGeometry, LatheGeometry, Path, Shape, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gBox, gCyl, merge } from './geo';

const lathe = (pts, sx, sz) => { const g = new LatheGeometry(pts.map((p) => new Vector2(...p)), 40); g.scale(sx, 1, sz); g.computeVertexNormals(); return g; };
const round = (Ctor, w, d, r) => {
  const s = new Ctor(), x = w / 2, y = d / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
};
const pipe = (pts, r) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), 20, r, 10, false);
const Ceramic = ({ geometry }) => <mesh geometry={geometry} castShadow receiveShadow><meshPhysicalMaterial color="#f4f4f1" roughness={0.16} clearcoat={0.8} clearcoatRoughness={0.08} /></mesh>;
const Chrome = ({ geometry }) => <mesh geometry={geometry} castShadow><meshStandardMaterial color="#cfd4d8" metalness={0.95} roughness={0.16} /></mesh>;

/** Küvet: gerçek boşluklu tekne, batarya ve el duşu. */
export function Bathtub({ position }) {
  const g = useMemo(() => {
    const s = round(Shape, 1.66, 0.74, 0.07); s.holes.push(round(Path, 1.46, 0.56, 0.2));
    const rim = new ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 4, curveSegments: 10 });
    rim.rotateX(-Math.PI / 2); rim.translate(0, 0.02, 0);
    return {
      tub: merge([rim, gBox([1.5, 0.04, 0.6], [0, 0.14, 0])]),
      tap: merge([gCyl(0.018, 0.018, 0.2, [-0.78, 0.74, 0], [Math.PI / 2, 0, 0], 14), pipe([[-0.78, 0.74, 0], [-0.7, 0.75, 0], [-0.64, 0.72, 0], [-0.63, 0.67, 0]], 0.014), gCyl(0.022, 0.022, 0.03, [-0.78, 0.74, 0.11], [Math.PI / 2, 0, 0], 14), gCyl(0.022, 0.022, 0.03, [-0.78, 0.74, -0.11], [Math.PI / 2, 0, 0], 14), gCyl(0.03, 0.03, 0.006, [-0.5, 0.163, 0], [0, 0, 0], 18), pipe([[-0.78, 0.74, 0.05], [-0.7, 0.95, 0.16], [-0.78, 1.25, 0.12], [-0.78, 1.42, 0.06]], 0.007), gCyl(0.045, 0.03, 0.03, [-0.74, 1.46, 0.05], [0, 0, -0.9], 18)]),
    };
  }, []);
  return <group position={position}><Ceramic geometry={g.tub} /><Chrome geometry={g.tap} /></group>;
}

/** Klozet: oval hazne, kapak ve rezervuar. +z öne bakar. */
export function Toilet({ position }) {
  const g = useMemo(() => {
    const bowl = lathe([[0.001, 0], [0.12, 0], [0.115, 0.06], [0.105, 0.17], [0.15, 0.3], [0.185, 0.37], [0.185, 0.395], [0.001, 0.395]], 1, 1.32);
    const seat = new TorusGeometry(0.165, 0.02, 10, 40); seat.rotateX(Math.PI / 2); seat.scale(1, 0.6, 1.32); seat.translate(0, 0.405, 0);
    const lid = lathe([[0.001, 0], [0.185, 0], [0.185, 0.004], [0.16, 0.014], [0.001, 0.016]], 1, 1.32); lid.translate(0, 0.415, 0);
    const tank = new RoundedBoxGeometry(0.38, 0.36, 0.16, 4, 0.03); tank.translate(0, 0.6, -0.33);
    const neck = new RoundedBoxGeometry(0.26, 0.42, 0.22, 3, 0.04); neck.translate(0, 0.21, -0.27);
    return { body: merge([bowl, seat, lid, tank, neck]), btn: gCyl(0.028, 0.028, 0.012, [0, 0.785, -0.33], [0, 0, 0], 20) };
  }, []);
  return <group position={position}><Ceramic geometry={g.body} /><Chrome geometry={g.btn} /></group>;
}

/** Ayaklı lavabo, batarya, çerçeveli ayna. Duvar -z tarafında. */
export function Basin({ position, wall = -0.27 }) {
  const g = useMemo(() => {
    const bowl = lathe([[0.06, 0.66], [0.13, 0.7], [0.23, 0.8], [0.255, 0.85], [0.245, 0.858], [0.22, 0.845], [0.15, 0.76], [0.06, 0.735], [0.001, 0.73]], 1.12, 0.84);
    const ledge = new RoundedBoxGeometry(0.46, 0.06, 0.14, 3, 0.02); ledge.translate(0, 0.83, wall + 0.08);
    return {
      body: merge([bowl, ledge, lathe([[0.1, 0], [0.095, 0.05], [0.065, 0.3], [0.07, 0.6], [0.1, 0.7]], 1, 1)]),
      tap: merge([gCyl(0.02, 0.024, 0.09, [0, 0.9, wall + 0.09], [0, 0, 0], 16), pipe([[0, 0.92, wall + 0.09], [0, 0.95, wall + 0.14], [0, 0.94, wall + 0.2], [0, 0.91, wall + 0.21]], 0.011), gBox([0.014, 0.01, 0.08], [0, 0.955, wall + 0.1], [-0.3, 0, 0]), gCyl(0.02, 0.02, 0.004, [0, 0.738, 0], [0, 0, 0], 16)]),
      frame: gBox([0.56, 0.76, 0.025], [0, 1.6, wall + 0.015]), glass: gBox([0.52, 0.72, 0.004], [0, 1.6, wall + 0.03]),
    };
  }, [wall]);
  return (
    <group position={position}>
      <Ceramic geometry={g.body} /><Chrome geometry={g.tap} />
      <mesh geometry={g.frame} castShadow><meshStandardMaterial color="#2d3135" metalness={0.5} roughness={0.4} /></mesh>
      <mesh geometry={g.glass}><meshStandardMaterial color="#dfe7ea" metalness={0.35} roughness={0.03} /></mesh>
    </group>
  );
}
