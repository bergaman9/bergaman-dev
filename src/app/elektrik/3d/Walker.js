'use client';
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils } from 'three';
import { Box } from './parts';

const keys = new Set();
const norm = (e) => e.key.length === 1 ? e.key.toLowerCase() : e.key;

/**
 * Üçüncü şahıs yürüyüş: WASD/oklar, Shift koşar, sürükleyerek bakış, Esc çıkar.
 * obstacles: [{x0,x1,z0,z1}] dikdörtgen engeller.
 */
export default function Walker({ active, controlsRef, start = [0, 0, 10], obstacles = [], bounds = 40, onExit }) {
  const { gl } = useThree();
  const root = useRef(), legL = useRef(), legR = useRef(), armL = useRef(), armR = useRef();
  const st = useRef({ x: start[0], z: start[2], face: Math.PI, yaw: 0, pitch: 0.28, t: 0, v: 0 });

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
    root.current.position.set(s.x, 0, s.z);
    root.current.rotation.y = s.face;
    const sw = Math.sin(s.t) * Math.min(1, s.v / 3) * 0.7;
    if (legL.current) { legL.current.rotation.x = sw; legR.current.rotation.x = -sw; armL.current.rotation.x = -sw; armR.current.rotation.x = sw; }
    // kamera: karakterin arkasında
    const dist = 6.5;
    const cx = s.x + Math.sin(s.yaw) * Math.cos(s.pitch) * dist, cz = s.z + Math.cos(s.yaw) * Math.cos(s.pitch) * dist;
    const cyy = 1.5 + Math.sin(s.pitch) * dist;
    if (c) c.setLookAt(cx, cyy, cz, s.x, 1.35, s.z, false);
  });

  return (
    <group ref={root} visible={false}>
      <group ref={legL} position={[-0.12, 0.85, 0]}><Box size={[0.17, 0.85, 0.2]} position={[0, -0.42, 0]} color="#2b3445" /></group>
      <group ref={legR} position={[0.12, 0.85, 0]}><Box size={[0.17, 0.85, 0.2]} position={[0, -0.42, 0]} color="#2b3445" /></group>
      <Box size={[0.52, 0.65, 0.28]} position={[0, 1.2, 0]} color="#c8503c" />
      <group ref={armL} position={[-0.36, 1.45, 0]}><Box size={[0.14, 0.6, 0.16]} position={[0, -0.28, 0]} color="#c8503c" /></group>
      <group ref={armR} position={[0.36, 1.45, 0]}><Box size={[0.14, 0.6, 0.16]} position={[0, -0.28, 0]} color="#c8503c" /></group>
      <Box size={[0.24, 0.26, 0.24]} position={[0, 1.7, 0]} color="#e0b08c" />
      <Box size={[0.26, 0.1, 0.26]} position={[0, 1.85, 0]} color="#2a1d14" />
    </group>
  );
}
