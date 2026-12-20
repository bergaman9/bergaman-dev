'use client';
import { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { CameraControls, Environment, Lightformer, Sky, ContactShadows, AdaptiveDpr } from '@react-three/drei';
import { EffectComposer, Bloom, SMAA, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { ACESFilmicToneMapping } from 'three';

/** Ortak 3B sahne kabuğu: gökyüzü, ışık, gölge, bloom ve kamera denetimi. */
export default function Stage({ controlsRef, children, camera = [10, 8, 12], night = false }) {
  return (
    <Canvas
      shadows="soft"
      dpr={[1, 2]}
      camera={{ position: camera, fov: 36, near: 0.05, far: 400 }}
      gl={{ antialias: false, toneMapping: ACESFilmicToneMapping, preserveDrawingBuffer: true }}
      className="!absolute inset-0"
    >
      <color attach="background" args={[night ? '#101826' : '#9fc4e6']} />
      <fog attach="fog" args={[night ? '#101826' : '#cfe0ee', 40, 120]} />
      <Sky distance={4500} sunPosition={night ? [-20, 2, -50] : [30, 22, 20]} turbidity={night ? 12 : 4} rayleigh={night ? 0.4 : 1.3} />
      <Suspense fallback={null}>
        <Environment resolution={256} frames={1} background={false}>
          <Lightformer form="rect" intensity={2.4} position={[8, 10, 6]} scale={[14, 6, 1]} color="#fff1d6" />
          <Lightformer form="rect" intensity={0.9} position={[-8, 6, -4]} scale={[10, 5, 1]} color="#bcd4ff" />
          <Lightformer form="ring" intensity={0.8} position={[0, 12, 0]} scale={8} color="#ffffff" />
        </Environment>
      </Suspense>
      <hemisphereLight args={['#cfe2ff', '#3a3d2c', 0.35]} />
      <directionalLight
        castShadow
        position={[10, 14, 8]}
        intensity={2.6}
        color="#fff1d8"
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-far={60}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      />
      <CameraControls ref={controlsRef} makeDefault minDistance={0.3} maxDistance={40} maxPolarAngle={Math.PI * 0.49} smoothTime={0.35} />
      <AdaptiveDpr pixelated />
      <Suspense fallback={null}>{children}</Suspense>
      <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={40} blur={2.4} far={6} />
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.6} luminanceThreshold={1} mipmapBlur />
        <SMAA />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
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
