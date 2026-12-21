'use client';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { BufferAttribute, Color, DoubleSide, LatheGeometry, MathUtils, Mesh, MeshStandardMaterial, Vector2, Vector3 } from 'three';
import { sfx } from './audio';

const keys = new Set();
const norm = (e) => e.key.length === 1 ? e.key.toLowerCase() : e.key;

/** Mankeni elektrikçiye çevirir: ten, turuncu iş ceketi, lacivert pantolon, siyah bot ve sarı baret (kemik ağırlığına göre boyanır). */
const OUTFIT = [[/Foot|Toe/, '#17181a'], [/Hips|Leg/, '#22304a'], [/Hand|Head|Neck/, '#c68f6e'], [/./, '#d8631a']];
function dress(scene) {
  if (scene.userData.dressed) return;
  scene.userData.dressed = true;
  let head = null;
  scene.traverse((o) => {
    if (o.isBone && /Head$/.test(o.name)) head = o;
    if (!o.isSkinnedMesh) return;
    o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
    const cols = o.skeleton.bones.map((b) => new Color(OUTFIT.find(([re]) => re.test(b.name))[1]));
    const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, out = new Float32Array(si.count * 3);
    for (let i = 0; i < si.count; i++) {
      let best = 0;
      for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k;
      cols[si.getComponent(i, best)].toArray(out, i * 3);
    }
    o.geometry.setAttribute('color', new BufferAttribute(out, 3));
    o.material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  });
  if (!head) return;
  scene.updateMatrixWorld(true);
  const k = 1 / head.getWorldScale(new Vector3()).x;
  const hat = new Mesh(new LatheGeometry([[0.12, 0], [0.15, -0.002], [0.15, 0.004], [0.126, 0.012], [0.122, 0.05], [0.1, 0.11], [0.06, 0.143], [0.001, 0.15]].map((p) => new Vector2(...p)), 32), new MeshStandardMaterial({ color: '#f2c417', roughness: 0.35, side: DoubleSide }));
  hat.castShadow = true; hat.scale.set(k, k, k * 1.12); hat.position.set(0, 0.115 * k, 0.02 * k);
  head.add(hat);
}

/**
 * Üçüncü şahıs yürüyüş: WASD/oklar, Shift koşar, sürükleyerek bakış, Esc çıkar.
 * obstacles: [{x0,x1,z0,z1}] dikdörtgen engeller.
 */
export default function Walker(props) {
  // Model yalnızca "Gez" ile aktifleşince yüklenir/mount edilir (ilk açılış maliyeti yok);
  // konum durumu dış ref'te tutulur, gezme kapatılıp açılınca karakter kaldığı yerden devam eder.
  const [st] = useState(() => {
    const start = props.start ?? [0, 0, 10];
    return { current: { x: start[0], z: start[2], face: Math.PI, yaw: 0, pitch: 0.28, t: 0, v: 0, y: 0, vy: 0, step: 0, dist: 5.6, lift: 0 } };
  });
  if (!props.active) return null;
  return <Suspense fallback={null}><WalkerModel {...props} st={st} /></Suspense>;
}
function WalkerModel({ active, controlsRef, st, obstacles = [], bounds = 55, ground = () => 0, indoor, onExit }) {
  const { gl } = useThree();
  const root = useRef(), model = useRef();
  const { scene, animations } = useGLTF('/elektrik/models/Xbot.glb');
  const { actions } = useAnimations(animations, model);
  const cur = useRef('idle');
  useEffect(() => {
    dress(scene);
    actions.idle?.reset().fadeIn(0.2).play();
  }, [scene, actions]);
  useEffect(() => {
    if (!active) return undefined;
    const c = controlsRef.current;
    if (c) c.enabled = false;
    const s = st.current;
    // "Gezmeyi bitir" düğmesi odakta kalırsa Boşluk ve Enter onu tıklar: odağı bırak, tuşları yalnızca yürüyüşe ver
    const release = () => { const a = document.activeElement; if (a && a !== document.body && !/^(INPUT|TEXTAREA)$/.test(a.tagName)) a.blur(); };
    release();
    const typing = (e) => /^(INPUT|TEXTAREA)$/.test(e.target?.tagName ?? '');
    const down = (e) => {
      if (e.key === 'Escape') { onExit?.(); return; }
      if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'Enter' || e.key.startsWith('Arrow')) { e.preventDefault(); e.stopPropagation(); release(); }
      keys.add(norm(e));
    };
    const blur = () => keys.clear();
    const up = (e) => keys.delete(norm(e));
    const move = (e) => { if (e.buttons) { s.yaw -= e.movementX * 0.005; s.pitch = MathUtils.clamp(s.pitch + e.movementY * 0.004, -0.1, 1.1); } };
    const el = gl.domElement;
    window.addEventListener('keydown', down, true); window.addEventListener('keyup', up); window.addEventListener('blur', blur); window.addEventListener('pointerup', release); el.addEventListener('pointermove', move);
    return () => {
      window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); window.removeEventListener('pointerup', release); el.removeEventListener('pointermove', move);
      keys.clear();
      if (c) c.enabled = true;
    };
  }, [active, controlsRef, gl, onExit, st]);

  useFrame((state, dt) => {
    const s = st.current, c = controlsRef.current;
    if (!active || !root.current) { if (root.current) root.current.visible = false; return; }
    root.current.visible = true;
    const d = Math.min(dt, 0.05);
    const f = (keys.has('w') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('s') || keys.has('ArrowDown') ? 1 : 0);
    const r = (keys.has('d') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('a') || keys.has('ArrowLeft') ? 1 : 0);
    const sy = Math.sin(s.yaw), cy = Math.cos(s.yaw);
    let dx = -sy * f + cy * r, dz = -cy * f - sy * r;
    const len = Math.hypot(dx, dz);
    const speed = keys.has('Shift') ? 6.5 : 3.2;
    if (len > 0) {
      dx /= len; dz /= len;
      s.x += dx * speed * d; s.z += dz * speed * d;
      const target = Math.atan2(dx, dz);
      let diff = target - s.face; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      s.face += diff * Math.min(1, d * 12);
      s.t += d * speed * 1.6; s.v = speed;
    } else s.v *= 0.8;
    // çarpışma: dar gövde yarıçapı; h yüksekliği olan alçak eşyaların üstüne zıplanabilir
    const R = 0.2;
    let top = 0;
    obstacles.forEach((o) => {
      if (o.h && s.y >= o.h - 0.06) { if (s.x > o.x0 - 0.1 && s.x < o.x1 + 0.1 && s.z > o.z0 - 0.1 && s.z < o.z1 + 0.1) top = Math.max(top, o.h); return; }
      if (s.x > o.x0 - R && s.x < o.x1 + R && s.z > o.z0 - R && s.z < o.z1 + R) {
        const pl = s.x - (o.x0 - R), pr = o.x1 + R - s.x, pt = s.z - (o.z0 - R), pb = o.z1 + R - s.z;
        const m = Math.min(pl, pr, pt, pb);
        if (m === pl) s.x = o.x0 - R; else if (m === pr) s.x = o.x1 + R; else if (m === pt) s.z = o.z0 - R; else s.z = o.z1 + R;
      }
    });
    s.x = MathUtils.clamp(s.x, -bounds, bounds); s.z = MathUtils.clamp(s.z, -bounds, bounds);
    // zıplama ve zemin yüksekliği (kaldırım/bordür)
    const gy = Math.max(ground(s.x, s.z), top);
    if (keys.has(' ') && s.y <= gy + 0.02 && s.vy <= 0) { s.vy = 5.2; sfx.jump(); }
    const wasAir = s.y > gy + 0.05;
    s.vy -= 16 * d; s.y += s.vy * d;
    if (s.y <= gy) { if (wasAir && s.vy < -2) sfx.land(); s.y = gy; s.vy = 0; }
    const air = s.y > gy + 0.05;
    // ayak sesi
    if (len > 0 && !air) { s.step += d * speed; if (s.step > 1.9) { s.step = 0; sfx.step(); } }
    root.current.position.set(s.x, s.y, s.z);
    root.current.rotation.y = s.face;
    const want = len === 0 || air ? (air && len > 0 ? (speed > 5 ? 'run' : 'walk') : 'idle') : speed > 5 ? 'run' : 'walk';
    if (want !== cur.current && actions[want]) {
      actions[cur.current]?.fadeOut(0.25);
      actions[want].reset().fadeIn(0.25).play();
      cur.current = want;
    }
    // kamera: karakterin arkasında
    const inside = indoor ? indoor(s.x, s.z) : false;
    s.dist += ((inside ? 3.4 : 5.6) - s.dist) * Math.min(1, d * 4);
    s.lift += ((inside ? 0.62 : 0) - s.lift) * Math.min(1, d * 4);
    const pitch = Math.min(1.25, Math.max(s.pitch, s.lift)); // içeride duvarların üstünden bakar
    const cx = s.x + Math.sin(s.yaw) * Math.cos(pitch) * s.dist, cz = s.z + Math.cos(s.yaw) * Math.cos(pitch) * s.dist;
    const cyy = 1.5 + Math.sin(pitch) * s.dist;
    if (c) c.setLookAt(cx, cyy + s.y, cz, s.x, 1.35 + s.y, s.z, false);
  });

  return (
    <group ref={root} visible={false}>
      <group ref={model}><primitive object={scene} /></group>
    </group>
  );
}
