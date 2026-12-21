'use client';
import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { CameraControls, Environment, Lightformer, PerformanceMonitor, Sky } from '@react-three/drei';
import { EffectComposer, Bloom, SMAA, ToneMapping, N8AO, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { ACESFilmicToneMapping, BackSide, Vector3 } from 'three';
import { QUALITY, useSettings } from './settings';

/** Ortak 3B sahne kabuğu: gökyüzü, ışık, gölge, bloom ve kamera denetimi.
 *  backdrop verilirse gökyüzü görüntüsü yerine düz zemin rengi kullanılır: arka plan ve sis aynı renktir,
 *  ufukta keskin bir çizgi oluşmaz. stüdyo ve dış sahnelerin varsayılan davranışı değişmez. */
export default function Stage({ controlsRef, children, camera = [10, 8, 12], night = false, studio = false, far = 400, reach, backdrop, fogRange }) {
  const qk = useSettings((s) => s.quality);
  const q = QUALITY[qk];
  const plain = !!backdrop;
  const fx = [q.ao && <N8AO key="ao" aoRadius={0.6} distanceFalloff={1} intensity={2} quality="low" halfRes />, q.bloom && <Bloom key="bl" intensity={0.5} luminanceThreshold={1.4} mipmapBlur />, <SMAA key="aa" />, <Vignette key="vg" eskil={false} offset={0.25} darkness={0.4} />, <ToneMapping key="tm" mode={ToneMappingMode.ACES_FILMIC} />].filter(Boolean);
  return (
    <Canvas
      shadows
      dpr={q.dpr}
      camera={{ position: camera, fov: 36, near: studio ? 0.06 : 0.12, far }}
      gl={{ antialias: false, toneMapping: ACESFilmicToneMapping, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
      className="!absolute inset-0"
    >
      <color attach="background" args={[plain ? backdrop : studio ? '#161c22' : night ? '#101826' : '#7fa8d4']} />
      {/* sis rengi, gökyüzü görüntüsünün ufkundaki renkle aynı: ufukta bant oluşmaz */}
      {plain
        ? <fog attach="fog" args={[backdrop, ...(fogRange ?? [45, 170])]} />
        : !studio && <fog attach="fog" args={[night ? '#101826' : '#d3dbe5', 70, 290]} />}
      {!studio && !plain && night && <Sky distance={4500} sunPosition={night ? [-20, 2, -50] : [30, 22, 20]} turbidity={night ? 12 : 6} rayleigh={night ? 0.4 : 2.4} mieCoefficient={0.004} mieDirectionalG={0.8} />}
      <Suspense fallback={null}>
        {studio || night || plain ? (
          <Environment resolution={256} frames={1} background={false}>
            <Lightformer form="rect" intensity={2.4} position={[8, 10, 6]} scale={[14, 6, 1]} color="#fff1d6" />
            <Lightformer form="rect" intensity={0.9} position={[-8, 6, -4]} scale={[10, 5, 1]} color="#bcd4ff" />
            <Lightformer form="ring" intensity={0.8} position={[0, 12, 0]} scale={8} color="#ffffff" />
          </Environment>
        ) : (
          <>
            <Environment files="/elektrik/hdri/qwantani_noon_puresky.hdr" background="only" backgroundIntensity={2} />
            {/* yansıma ve dolaylı ışık: gökyüzü + aydınlık zemin (HDRI'nin karanlık alt yarısı metali lacivertleştiriyordu) */}
            <Environment resolution={256} frames={1} environmentIntensity={0.85}>
              <mesh><sphereGeometry args={[50, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshBasicMaterial color="#bcd2ea" side={BackSide} /></mesh>
              <mesh><sphereGeometry args={[49, 32, 8, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.1]} /><meshBasicMaterial color="#e9ecec" side={BackSide} /></mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3, 0]}><circleGeometry args={[60, 32]} /><meshBasicMaterial color="#77786a" /></mesh>
              <Lightformer form="circle" intensity={14} position={[14, 22, 13]} scale={6} color="#fff0d2" />
              <Lightformer form="rect" intensity={1.6} position={[-14, 8, 8]} scale={[10, 5, 1]} color="#ffffff" />
            </Environment>
          </>
        )}
      </Suspense>
      <hemisphereLight args={['#cfe2ff', '#3a3d2c', 0.35]} />
      <directionalLight
        key={`sun-${qk}-${studio}`}
        castShadow
        position={studio ? [10, 14, 8] : [22, 34, 20]}
        intensity={2.6}
        color="#fff1d8"
        shadow-mapSize={[q.shadow, q.shadow]}
        shadow-camera-left={studio ? -6 : -30}
        shadow-camera-right={studio ? 6 : 30}
        shadow-camera-top={studio ? 6 : 30}
        shadow-camera-bottom={studio ? -6 : -30}
        shadow-camera-far={110}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      />
      <CameraControls ref={controlsRef} makeDefault minDistance={0.3} maxDistance={reach ?? (studio ? 60 : 40)} maxPolarAngle={Math.PI * 0.49} smoothTime={0.35} />
      {/* fps kalıcı düşünce bir kademe indir (settings.lower); en düşük kademede no-op */}
      <PerformanceMonitor onDecline={() => useSettings.getState().lower()} />
      <Suspense fallback={null}>{children}</Suspense>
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

/** Açıklama kartını seçili parçanın ekran konumuna taşır ve çizgiyle bağlar (DOM).
 *  Düğümler bir kez sorgulanıp cache'lenir; kart boyutu yalnızca anchor/ekran boyutu değişince
 *  ölçülür ve hesaplanan konum değişmediyse DOM'a yazılmaz (layout thrash yok). */
const _v = new Vector3();
export function AnchorTracker({ anchor }) {
  const dom = useRef(null);
  const dims = useRef({ w: 0, h: 0, cw: 0, ch: 0, anchor: null });
  const last = useRef(null);
  useFrame(({ camera, size }) => {
    if (!anchor) { dom.current = null; dims.current = { w: 0, h: 0, cw: 0, ch: 0, anchor: null }; last.current = null; return; }
    if (!dom.current || !dom.current.card?.isConnected) {
      const card = document.getElementById('info-card');
      const line = document.getElementById('info-line');
      const dot = document.getElementById('info-dot');
      if (!card || !line || !dot) return;
      dom.current = { card, line, dot };
      dims.current = { w: 0, h: 0, cw: 0, ch: 0, anchor: null };
      last.current = null;
    }
    const { card, line, dot } = dom.current;
    _v.set(...anchor).project(camera);
    const w = size.width, h = size.height;
    const ax = ((_v.x + 1) / 2) * w, ay = ((1 - _v.y) / 2) * h;
    const d = dims.current;
    if (d.anchor !== anchor || d.w !== w || d.h !== h || !d.cw) { d.w = w; d.h = h; d.cw = card.offsetWidth; d.ch = card.offsetHeight; d.anchor = anchor; }
    const cw = d.cw, ch = d.ch;
    let cx = ax + 56;
    if (cx + cw > w - 12) cx = ax - cw - 56;
    cx = Math.max(12, Math.min(w - cw - 12, cx));
    const cy = Math.max(60, Math.min(h - ch - 80, ay - ch / 2));
    const ex = cx > ax ? cx : cx + cw;
    const op = _v.z < 1 ? '1' : '0';
    const l = last.current;
    if (l && l[0] === ax && l[1] === ay && l[2] === cx && l[3] === cy && l[4] === ex && l[5] === op) return;
    last.current = [ax, ay, cx, cy, ex, op];
    card.style.transform = `translate(${cx}px, ${cy}px)`;
    card.style.opacity = op;
    line.setAttribute('x1', ax); line.setAttribute('y1', ay); line.setAttribute('x2', ex); line.setAttribute('y2', cy + ch / 2);
    dot.setAttribute('cx', ax); dot.setAttribute('cy', ay);
  });
  return null;
}
