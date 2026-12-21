'use client';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box3, CanvasTexture, CatmullRomCurve3, SRGBColorSpace, Vector3 } from 'three';
import { RoundedBox, useCursor, useGLTF } from '@react-three/drei';
import { TEX, pbr } from './textures';
import { disposeObject } from './geo';

/** Tıklanabilir bölge: imleç, ipucu ve tıklama tek yerde. */
export function Hot({ onClick, hint, onHint, children, ...p }) {
  const [over, setOver] = useState(false);
  useCursor(over);
  return (
    <group
      {...p}
      onPointerOver={(e) => { e.stopPropagation(); setOver(true); onHint?.(hint); }}
      onPointerOut={() => { setOver(false); onHint?.(null); }}
      onClick={(e) => { if (e.delta > 5) return; e.stopPropagation(); onClick?.(e); }}
    >
      {children}
    </group>
  );
}

export function Box({ size, position, rotation, color, mat = {}, shadow = true, children, ...p }) {
  return (
    <mesh position={position} rotation={rotation} castShadow={shadow} receiveShadow {...p}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.6} {...mat} />
      {children}
    </mesh>
  );
}

export function Cyl({ r = 0.05, rb, h = 1, position, rotation, color, mat = {}, seg = 20, ...p }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow {...p}>
      <cylinderGeometry args={[r, rb ?? r, h, seg]} />
      <meshStandardMaterial color={color} roughness={0.5} {...mat} />
    </mesh>
  );
}

/** Noktalardan yumuşak kablo. */
export function Cable({ pts, r = 0.008, color = '#222', mat = {}, onClick, onHint, hint, tubular = 10, ...p }) {
  const curve = useMemo(() => new CatmullRomCurve3(pts.map((q) => new Vector3(...q)), false, 'catmullrom', 0.03), [pts]);
  const mesh = (
    <mesh castShadow {...p}>
      <tubeGeometry args={[curve, Math.max(24, pts.length * tubular), r, 8]} />
      <meshStandardMaterial color={color} roughness={0.45} {...mat} />
    </mesh>
  );
  return onClick ? <Hot onClick={onClick} onHint={onHint} hint={hint}>{mesh}</Hot> : mesh;
}

/** Cihaz üzerine yazı: canvas dokulu düzlem (worker veya dış font gerektirmez). */
const tagCache = new Map();
function tagTexture(text, color) {
  const key = text + color;
  if (tagCache.has(key)) return tagCache.get(key);
  const lines = String(text).split('\n');
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 128 * lines.length;
  const g = cv.getContext('2d');
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 96px Arial, Helvetica, sans-serif';
  lines.forEach((l, i) => g.fillText(l, 256, 64 + i * 128, 500));
  const t = new CanvasTexture(cv);
  t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  const out = { t, ratio: cv.height / cv.width };
  tagCache.set(key, out);
  return out;
}
export function Tag({ children, position, size = 0.016, color = '#1b1f24' }) {
  const text = Array.isArray(children) ? children.join('') : String(children);
  const { t, ratio } = useMemo(() => tagTexture(text, color), [text, color]);
  const lines = text.split('\n').length;
  const h = size * 1.5 * lines;
  return (
    <mesh position={position}>
      <planeGeometry args={[h / ratio, h]} />
      <meshBasicMaterial map={t} transparent toneMapped={false} />
    </mesh>
  );
}

/** Ekrana sabit boyutlu etiket: canvas sprite (DOM veya worker gerektirmez). */
const labelCache = new Map();
function labelTexture(text, room) {
  const key = text + room;
  if (labelCache.has(key)) return labelCache.get(key);
  const cv = document.createElement('canvas');
  const g = cv.getContext('2d');
  const font = `${room ? 700 : 600} 30px Arial, Helvetica, sans-serif`;
  g.font = font;
  const label = text;
  const w = Math.ceil(g.measureText(label).width) + (room ? 24 : 28);
  cv.width = w; cv.height = 52;
  const c = cv.getContext('2d');
  {
    c.fillStyle = 'rgba(14,27,18,0.92)'; c.strokeStyle = '#3e503e'; c.lineWidth = 2;
    c.beginPath(); c.roundRect(2, 2, w - 4, 48, 10); c.fill(); c.stroke();
  }
  c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#f3f4f1'; c.fillText(label, w / 2, 27);
  const t = new CanvasTexture(cv);
  t.colorSpace = SRGBColorSpace;
  const out = { t, ratio: w / 52 };
  labelCache.set(key, out);
  return out;
}
export function Label({ children, position, room = false, near = 12, front = room }) {
  const text = Array.isArray(children) ? children.join('') : String(children);
  const { t, ratio } = useMemo(() => labelTexture(text, room), [text, room]);
  const h = room ? 0.024 : 0.016;
  const ref = useRef();
  const pos = useMemo(() => new Vector3(...position), [position]);
  // Uzaktayken gizle: üst üste binen etiketleri önler
  useFrame(({ camera }) => { if (ref.current) ref.current.visible = camera.position.distanceTo(pos) < near && (!room || camera.position.y > 3.6); });
  return (
    <sprite ref={ref} position={position} scale={[h * ratio, h, 1]} renderOrder={10}>
      <spriteMaterial map={t} sizeAttenuation={false} depthTest={!front} transparent toneMapped={false} />
    </sprite>
  );
}

/** Uzaktan karo gibi tekrar etmesin diye çime düşük frekanslı renk değişimi ekler. */
const grassVar = (sh) => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGrassPos;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrassPos = position.xy;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vGrassPos;
float gh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1.0, 0.0)), f.x), mix(gh(i + vec2(0.0, 1.0)), gh(i + vec2(1.0, 1.0)), f.x), f.y); }`)
    .replace('#include <map_fragment>', `#ifdef USE_MAP
vec4 gA = texture2D(map, vMapUv), gB = texture2D(map, vMapUv.yx * 0.37 + 0.21);
float gm = gn(vGrassPos * 0.35) * 0.6 + gn(vGrassPos * 0.09) * 0.4;
diffuseColor *= mix(gA, gB, smoothstep(0.35, 0.65, gm));
diffuseColor.rgb *= mix(vec3(0.82, 0.9, 0.78), vec3(1.14, 1.06, 0.95), gn(vGrassPos * 0.17 + 9.0));
#endif`);
};
/** Zemin: varsayılan çimen dokulu; plain verilirse düz, mat, düşük kontrastlı nötr bir yüzey kullanılır. */
export function Ground({ size = [60, 50], y = 0, plain = false }) {
  const grass = useMemo(() => (plain ? null : TEX.grass(size[0] * 0.8, size[1] * 0.8)), [size, plain]);
  if (plain) {
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y - 0.01, 0]} receiveShadow>
        <planeGeometry args={size} />
        <meshStandardMaterial color="#6f767a" roughness={1} metalness={0} />
      </mesh>
    );
  }
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y - 0.01, 0]} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial {...pbr(grass, { r: 1, n: 1.2 })} color="#93bd6c" onBeforeCompile={grassVar} />
    </mesh>
  );
}

/** Poly Haven (CC0) GLB/glTF modeli: yüksekliğe ölçeklenir, zemine oturur, x-z merkezlenir. */
export function Prop(props) {
  // her model kendi yüklenir: sahnenin geri kalanı beklemez
  return <Suspense fallback={null}><PropModel {...props} /></Suspense>;
}
function PropModel({ id, position = [0, 0, 0], rotation = [0, 0, 0], height, width, tint, skip }) {
  const { scene } = useGLTF(`/elektrik/models/${id}/${id}_1k.gltf`);
  const obj = useMemo(() => {
    const c = scene.clone(true);
    // dosyada yan yana gelen eskimiş kopyaları at
    if (skip) c.children.filter((o) => o.name.includes(skip)).forEach((o) => c.remove(o));
    c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (tint) { o.material = o.material.clone(); o.material.color.set(tint); } } });
    const box = new Box3().setFromObject(c), size = box.getSize(new Vector3());
    const k = height ? height / size.y : width ? width / size.x : 1;
    c.scale.setScalar(k); c.updateMatrixWorld(true);
    const b2 = new Box3().setFromObject(c), ctr = b2.getCenter(new Vector3());
    c.position.set(-ctr.x, -b2.min.y, -ctr.z);
    return c;
  }, [scene, height, width, tint, skip]);
  useEffect(() => () => disposeObject(obj), [obj]);
  return (
    <group position={position} rotation={rotation}>
      <primitive object={obj} />
    </group>
  );
}

/** Yuvarlatılmış kenarlı kutu (dolap, tezgâh, küvet). */
export function Round({ size, position, rotation, color = '#ffffff', radius = 0.03, mat = {}, shadow = true }) {
  return (
    <RoundedBox args={size} radius={radius} smoothness={4} position={position} rotation={rotation} castShadow={shadow} receiveShadow>
      <meshStandardMaterial color={color} roughness={0.5} {...mat} />
    </RoundedBox>
  );
}

export { Tree, Hedge } from './foliage';
