'use client';
import { useEffect, useRef } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils } from 'three';
import { sfx } from './audio';

const keys = new Set();
const norm = (e) => e.key.length === 1 ? e.key.toLowerCase() : e.key;

/**
 * Üçüncü şahıs yürüyüş: WASD/oklar, Shift koşar, sürükleyerek bakış, Esc çıkar.
 * obstacles: [{x0,x1,z0,z1}] dikdörtgen engeller.
 */
export default function Walker({ active, controlsRef, start = [0, 0, 10], obstacles = [], bounds = 55, ground = () => 0, onExit }) {
  const { gl } = useThree();
  const root = useRef(), model = useRef();
  const { scene, animations } = useGLTF('/elektrik/models/Xbot.glb');
  const { actions } = useAnimations(animations, model);
  const cur = useRef('idle');
  useEffect(() => {
    scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    actions.idle?.reset().fadeIn(0.2).play();
  }, [scene, actions]);
  const st = useRef({ x: start[0], z: start[2], face: Math.PI, yaw: 0, pitch: 0.28, t: 0, v: 0, y: 0, vy: 0, step: 0 });

  useEffect(() => {
    if (!active) return undefined;
    const c = controlsRef.current;
    if (c) c.enabled = false;
    const s = st.current;
    const down = (e) => { if (e.key === 'Escape') { onExit?.(); return; } keys.add(norm(e)); };
    const up = (e) => keys.delete(norm(e));
    const move = (e) => { if (e.buttons) { s.yaw -= e.movementX * 0.005; s.pitch = MathUtils.clamp(s.pitch + e.movementY * 0.004, -0.1, 1.1); } };
    const el = gl.domElement;
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); el.addEventListener('pointermove', move);
    return () => {
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); el.removeEventListener('pointermove', move);
      keys.clear();
      if (c) c.enabled = true;
    };
  }, [active, controlsRef, gl, onExit]);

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
    // çarpışma: dikdörtgenlerden dışarı it
    const R = 0.35;
    obstacles.forEach((o) => {
      if (s.x > o.x0 - R && s.x < o.x1 + R && s.z > o.z0 - R && s.z < o.z1 + R) {
        const pl = s.x - (o.x0 - R), pr = o.x1 + R - s.x, pt = s.z - (o.z0 - R), pb = o.z1 + R - s.z;
        const m = Math.min(pl, pr, pt, pb);
        if (m === pl) s.x = o.x0 - R; else if (m === pr) s.x = o.x1 + R; else if (m === pt) s.z = o.z0 - R; else s.z = o.z1 + R;
      }
    });
    s.x = MathUtils.clamp(s.x, -bounds, bounds); s.z = MathUtils.clamp(s.z, -bounds, bounds);
    // zıplama ve zemin yüksekliği (kaldırım/bordür)
    const gy = ground(s.x, s.z);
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
    const dist = 6.5;
    const cx = s.x + Math.sin(s.yaw) * Math.cos(s.pitch) * dist, cz = s.z + Math.cos(s.yaw) * Math.cos(s.pitch) * dist;
    const cyy = 1.5 + Math.sin(s.pitch) * dist;
    if (c) c.setLookAt(cx, cyy + s.y, cz, s.x, 1.35 + s.y, s.z, false);
  });

  return (
    <group ref={root} visible={false}>
      <group ref={model}><primitive object={scene} /></group>
    </group>
  );
}

useGLTF.preload('/elektrik/models/Xbot.glb');
