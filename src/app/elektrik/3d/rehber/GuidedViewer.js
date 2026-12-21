'use client';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color } from 'three';
import { Camera, ChevronLeft, ChevronRight, Gauge, Maximize2, PanelRightClose, PanelRightOpen, Tag, Volume2, VolumeX } from 'lucide-react';
import Stage, { AnchorTracker, useCameraTo } from '../Stage';
import Shell from '../Shell';
import { Icon } from '../Dock';
import { Hot, Label } from '../parts';
import { Rich } from '../Tex';
import { InfoCard, Panel, Row, SelectField, SliderField } from '../ui';
import { QUALITY, useSettings } from '../settings';
import { cn } from '../cn';

const STUDIO = new Color('#161c22');

/** Rehber sahneleri ve hesap panelleri aynı durumu bu bağlamdan okur. */
const GuideCtx = createContext(null);
export const useGuide = () => useContext(GuideCtx);

/** Tıklanınca açıklama kartı açılan parça; etiketi de buradan gelir. */
export function Part({ k, at, when = true, children, ...p }) {
  const g = useGuide();
  return (
    <group {...p}>
      <Hot onClick={(e) => g.show(k, e.point.toArray())} onHint={g.setHint} hint={`${g.parts[k]?.t ?? k}: bilgi için tıklayın`}>{children}</Hot>
      {at && g.labels && when && <Label position={at} near={220} front>{g.parts[k]?.t ?? k}</Label>}
    </group>
  );
}

export const H = ({ children }) => <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-[#e8c547]">{children}</h3>;
export const Note = ({ children }) => <p className="mt-3 text-xs leading-relaxed text-gray-400"><Rich>{children}</Rich></p>;

/** Standart ders/hesap bileşenlerini tek durumla çalıştırır. */
export function GuideConfig({ title, lessons, parts, defaults, models, calcs, Calc }) {
  return <GuidedViewer title={title} lessons={lessons} parts={parts} defaults={defaults} models={models} calcs={calcs} Calc={Calc} />;
}

function Scene({ controlsRef, lesson, state, models, views, lessonIndex }) {
  const Model = models[lesson.k];
  useCameraTo(controlsRef, views, lesson.k, state.nonce);
  useFrame(({ scene }) => { if (scene.background?.isColor && !scene.background.equals(STUDIO)) scene.background = STUDIO; });
  useEffect(() => {
    const c = controlsRef.current; if (!c) return;
    const d = Math.hypot(...lesson.cam.pos.map((v, i) => v - lesson.cam.tgt[i])), narrow = window.innerWidth < 768;
    c.setFocalOffset(narrow ? 0 : d * 0.045, narrow && state.side ? d * 0.36 : 0, 0, true);
    if (narrow) c.dollyTo(d * 1.9, true);
  }, [controlsRef, lesson, state.nonce, state.side]);
  return (
    <>
      <AnchorTracker anchor={state.info?.a} />
      <fog attach="fog" args={['#161c22', 60, 240]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, lesson.under ? -1.65 : -0.01, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#4a545c" roughness={0.9} polygonOffset polygonOffsetFactor={4} polygonOffsetUnits={4} />
      </mesh>
      {Model && <Model key={lessonIndex} />}
    </>
  );
}

function GuidedViewer({ title, lessons, parts, defaults, models, calcs, Calc: CalcOverride }) {
  const controls = useRef(null);
  const q = useSettings((x) => x.quality), sound = useSettings((x) => x.sound);
  const [clean] = useState(() => new URLSearchParams(window.location.search).has('shot'));
  const [state, setState] = useState(() => ({ i: 0, nonce: 0, labels: !clean, side: window.innerWidth >= 768, info: null, hint: null, ...defaults }));
  const views = useMemo(() => Object.fromEntries(lessons.map((l) => [l.k, l.cam])), [lessons]);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search), i = lessons.findIndex((l) => l.k === p.get('ders'));
    if (i > 0) setState((s) => ({ ...s, i, nonce: s.nonce + 1 }));
    setState((s) => ({ ...s, labels: !clean, side: window.innerWidth >= 768 }));
  }, [clean, lessons]);

  const lesson = lessons[state.i];
  const api = useMemo(() => ({
    v: state, parts,
    set: (patch) => setState((s) => ({ ...s, ...patch })),
    show: (k, a) => setState((s) => ({ ...s, info: { key: k, a, ...(parts[k] ?? {}) } })),
    closeInfo: () => setState((s) => ({ ...s, info: null })),
    setHint: (hint) => setState((s) => (s.hint === hint ? s : { ...s, hint })),
  }), [state, parts]);
  const go = (i) => {
    const n = lessons.length, next = ((i % n) + n) % n;
    setState((s) => ({ ...s, i: next, nonce: s.nonce + 1, info: null, hint: null }));
    window.history.replaceState(null, '', `?ders=${lessons[next].k}`);
  };
  const shot = () => {
    const a = document.createElement('a');
    a.download = `rehber-${lesson.k}.png`; a.href = document.querySelector('canvas').toDataURL('image/png'); a.click();
  };
  const Calc = CalcOverride ?? calcs[lesson.calc];
  return (
    <GuideCtx.Provider value={api}>
      <Shell>
        <Stage controlsRef={controls} camera={lessons[0].cam.pos} studio reach={90} far={600}>
          <Scene controlsRef={controls} lesson={lesson} state={state} models={models} views={views} lessonIndex={state.i} />
        </Stage>
        {!clean && (
          <div className="pointer-events-none absolute inset-0 z-10">
            <Panel className="pointer-events-auto absolute left-3 top-3 w-60 p-2 max-md:w-auto max-md:max-w-[calc(100%-8rem)]">
              <h1 className="px-2 py-1.5 text-sm font-bold text-white">{title}</h1>
              <nav aria-label="Dersler" className="max-md:hidden">
                <ol>
                  {lessons.map((l, i) => (
                    <li key={l.k}>
                      {l.g !== lessons[i - 1]?.g && <p className="px-2 pb-1 pt-3 text-xs font-bold text-gray-400">{l.g}</p>}
                      <button type="button" aria-current={i === state.i ? 'step' : undefined} onClick={() => go(i)} className={cn('flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]', i === state.i ? 'bg-[#e8c547] text-[#0e1b12]' : 'text-gray-200 hover:bg-white/10')}>
                        <span className="w-4 shrink-0 text-right tabular-nums opacity-70">{i + 1}</span>{l.t}
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            </Panel>

            <InfoCard info={state.info} onClose={api.closeInfo} />

            {state.side && (
              <Panel key={lesson.k} className="pointer-events-auto absolute bottom-20 right-3 top-16 w-[min(23rem,calc(100%-1.5rem))] overflow-y-auto overflow-x-hidden break-words p-5 max-md:bottom-36 max-md:top-auto max-md:max-h-[42%]">
                <h2 className="text-xl font-bold leading-tight text-white">{lesson.t}</h2>
                <p className="mb-3 mt-1 text-xs text-gray-400">{lesson.real}</p>
                <div className="grid gap-3 text-sm leading-relaxed text-gray-200">{lesson.p.map((p) => <p key={p}><Rich>{p}</Rich></p>)}</div>
                <H>Nerede Kullanılır?</H>
                <p className="text-sm leading-relaxed text-gray-200"><Rich>{lesson.use}</Rich></p>
                {Calc && <Calc />}
              </Panel>
            )}

            <div className="pointer-events-auto absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-center gap-2">
              <Panel className="flex items-center gap-1 rounded-2xl p-1.5">
                <Icon label="Önceki ders" onClick={() => go(state.i - 1)}><ChevronLeft size={18} /></Icon>
                <div className="min-w-44 px-2 text-center leading-tight">
                  <div className="text-xs text-gray-400">{state.i + 1} / {lessons.length}</div>
                  <div className="text-sm font-bold text-white">{lesson.t}</div>
                </div>
                <Icon label="Sonraki ders" onClick={() => go(state.i + 1)}><ChevronRight size={18} /></Icon>
              </Panel>
              <Panel className="flex flex-wrap items-center justify-center gap-0.5 rounded-2xl p-1.5">
                <Icon label="Etiketler" active={state.labels} onClick={() => setState((s) => ({ ...s, labels: !s.labels }))}><Tag size={18} /></Icon>
                <Icon label="Kamerayı sıfırla" onClick={() => setState((s) => ({ ...s, nonce: s.nonce + 1 }))}><Maximize2 size={18} /></Icon>
                <Icon label={state.side ? 'Anlatımı gizle' : 'Anlatımı göster'} active={state.side} onClick={() => setState((s) => ({ ...s, side: !s.side }))}>{state.side ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}</Icon>
                <Icon label={`Ses ${sound ? 'açık' : 'kapalı'}`} active={sound} onClick={() => useSettings.getState().toggleSound()}>{sound ? <Volume2 size={18} /> : <VolumeX size={18} />}</Icon>
                <Icon label={`Kalite: ${QUALITY[q].label} (değiştirmek için tıklayın)`} onClick={() => useSettings.getState().cycleQuality()} wide><span className="flex items-center gap-1.5 text-sm font-semibold"><Gauge size={18} />{QUALITY[q].label}</span></Icon>
                <Icon label="Ekran görüntüsü" onClick={shot}><Camera size={18} /></Icon>
              </Panel>
            </div>
            {state.hint && <Panel className="absolute bottom-20 left-3 px-3 py-1.5 text-xs font-semibold max-md:hidden">{state.hint}</Panel>}
          </div>
        )}
      </Shell>
    </GuideCtx.Provider>
  );
}

export { Row, SelectField, SliderField };
