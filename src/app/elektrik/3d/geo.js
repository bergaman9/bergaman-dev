import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const place = (g, pos, rot) => { g.rotateX(rot[0]); g.rotateZ(rot[2]); g.rotateY(rot[1]); g.translate(...pos); return g; };
/** Konumlandırılmış kutu geometrisi; aynı malzemeli parçalar merge ile tek çizim çağrısına iner. */
export const gBox = (size, pos = [0, 0, 0], rot = [0, 0, 0]) => place(new BoxGeometry(...size), pos, rot);
export const gCyl = (r, rb, h, pos = [0, 0, 0], rot = [0, 0, 0], seg = 20) => place(new CylinderGeometry(r, rb, h, seg), pos, rot);

export function merge(list) {
  if (!list.length) return new BufferGeometry();
  return mergeGeometries(list.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    Object.keys(n.attributes).forEach((k) => { if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); });
    if (!n.attributes.uv) n.setAttribute('uv', new BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2));
    return n;
  }), false);
}

/** Dizilerden üçgen geometrisi. */
export function gTris(pos, uv) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new BufferAttribute(uv ? new Float32Array(uv) : new Float32Array((pos.length / 3) * 2), 2));
  g.computeVertexNormals();
  return g;
}

/** Deterministik rastgele sayı. */
export function rng(seed) { let s = seed * 7919 + 13; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

const TEX_SLOTS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'bumpMap', 'displacementMap', 'alphaMap', 'lightMap', 'envMap'];
/** Ağacın geometry/material (+ doku slotları) GPU kaynaklarını bırakır.
 *  Cache'li GLTF ile paylaşılan kaynaklarda dispose yalnızca GPU arabelleğini çözer;
 *  JS verisi kaldığı için kaynak yeniden kullanılırsa three onları kendiliğinden geri yükler. */
export function disposeObject(root) {
  if (!root) return;
  root.traverse?.((o) => {
    o.geometry?.dispose?.();
    const mats = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
    mats.forEach((m) => { TEX_SLOTS.forEach((k) => m[k]?.dispose?.()); m.dispose?.(); });
  });
}
