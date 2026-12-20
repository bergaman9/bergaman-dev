'use client';
import { Suspense, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { CameraControls, Environment, Lightformer, Sky, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom, SMAA, ToneMapping, N8AO, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { ACESFilmicToneMapping, Vector3 } from 'three';
import { QUALITY, useSettings } from './settings';

/** Ortak 3B sahne kabuğu: gökyüzü, ışık, gölge, bloom ve kamera denetimi. */
export default function Stage({ controlsRef, children, camera = [10, 8, 12], night = false, studio = false, far = 400 }) {
  const qk = useSettings((s) => s.quality);
  const q = QUALITY[qk];
  const fx = [q.ao && <N8AO key="ao" aoRadius={0.6} distanceFalloff={1} intensity={2} quality="low" halfRes />, q.bloom && <Bloom key="bl" intensity={0.5} luminanceThreshold={1.4} mipmapBlur />, <SMAA key="aa" />, <Vignette key="vg" eskil={false} offset={0.25} darkness={0.4} />, <ToneMapping key="tm" mode={ToneMappingMode.ACES_FILMIC} />].filter(Boolean);
  return (
    <Canvas
      shadows="soft"
      dpr={q.dpr}
      camera={{ position: camera, fov: 36, near: studio ? 0.01 : 0.12, far }}
      gl={{ antialias: false, toneMapping: ACESFilmicToneMapping, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
      className="!absolute inset-0"
    >
      <color attach="background" args={[studio ? '#161c22' : night ? '#101826' : '#7fa8d4']} />
      {!studio && <fog attach="fog" args={[night ? '#101826' : '#a7c3de', 90, 260]} />}
      {!studio && night && <Sky distance={4500} sunPosition={night ? [-20, 2, -50] : [30, 22, 20]} turbidity={night ? 12 : 6} rayleigh={night ? 0.4 : 2.4} mieCoefficient={0.004} mieDirectionalG={0.8} />}
      <Suspense fallback={null}>
        {studio || night ? (
          <Environment resolution={256} frames={1} background={false}>
            <Lightformer form="rect" intensity={2.4} position={[8, 10, 6]} scale={[14, 6, 1]} color="#fff1d6" />
            <Lightformer form="rect" intensity={0.9} position={[-8, 6, -4]} scale={[10, 5, 1]} color="#bcd4ff" />
            <Lightformer form="ring" intensity={0.8} position={[0, 12, 0]} scale={8} color="#ffffff" />
          </Environment>
        ) : (
          <Environment files="/elektrik/hdri/qwantani_noon_puresky.hdr" background backgroundIntensity={1} environmentIntensity={0.9} />
        )}
      </Suspense>
      <hemisphereLight args={['#cfe2ff', '#3a3d2c', 0.35]} />
      <directionalLight
        key={`sun-${qk}`}
        castShadow
        position={[10, 14, 8]}
        intensity={2.6}
        color="#fff1d8"
        shadow-mapSize={[q.shadow, q.shadow]}
        shadow-camera-left={studio ? -6 : -16}
        shadow-camera-right={studio ? 6 : 16}
        shadow-camera-top={studio ? 6 : 16}
        shadow-camera-bottom={studio ? -6 : -16}
        shadow-camera-far={60}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      />
      <CameraControls ref={controlsRef} makeDefault minDistance={0.3} maxDistance={studio ? 60 : 40} maxPolarAngle={Math.PI * 0.49} smoothTime={0.35} />
      <Suspense fallback={null}>{children}</Suspense>
      <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={40} blur={2.4} far={6} />
      <EffectComposer multisampling={0}>{fx}</EffectComposer>
    </Canvas>
  );
}

/** Zustand'daki "view" değişince kamerayı yumuşakça taşır. */
export function useCameraTo(controlsRef, views, view, nonce) {
  useEffect(() => {
    const v = views[view];
    const c = controlsRef.current;
    if (!v || !c) return;
    c.setLookAt(...v.pos, ...v.tgt, true);
  }, [controlsRef, views, view, nonce]);
}

/** Açıklama kartını seçili parçanın ekran konumuna taşır ve çizgiyle bağlar (DOM, her karede). */
const _v = new Vector3();
export function AnchorTracker({ anchor }) {
  useFrame(({ camera, size }) => {
    const card = document.getElementById('info-card');
    const line = document.getElementById('info-line');
    const dot = document.getElementById('info-dot');
    if (!card || !line || !anchor) return;
    _v.set(...anchor).project(camera);
    const w = size.width, h = size.height;
    const ax = ((_v.x + 1) / 2) * w, ay = ((1 - _v.y) / 2) * h;
    const cw = card.offsetWidth, ch = card.offsetHeight;
    let cx = ax + 56;
    if (cx + cw > w - 12) cx = ax - cw - 56;
    cx = Math.max(12, Math.min(w - cw - 12, cx));
    const cy = Math.max(60, Math.min(h - ch - 80, ay - ch / 2));
    card.style.transform = `translate(${cx}px, ${cy}px)`;
    card.style.opacity = _v.z < 1 ? '1' : '0';
    const ex = cx > ax ? cx : cx + cw;
    line.setAttribute('x1', ax); line.setAttribute('y1', ay); line.setAttribute('x2', ex); line.setAttribute('y2', cy + ch / 2);
    dot.setAttribute('cx', ax); dot.setAttribute('cy', ay);
  });
  return null;
}
