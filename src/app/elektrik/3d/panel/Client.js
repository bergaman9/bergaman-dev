'use client';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Box3, Color, MathUtils, Object3D, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Camera, Gauge, Maximize2, RotateCw, ScanEye, DoorOpen, PanelRightClose, PanelRightOpen, Volume2, VolumeX } from 'lucide-react';
import Stage from '../Stage';
import Shell from '../Shell';
import { Icon } from '../Dock';
import { Panel, SelectField, SliderField, Row } from '../ui';
import { QUALITY, useSettings } from '../settings';
import { sfx } from '../audio';
import Loading from '../Loading';
import { disposeObject } from '../geo';

const S = (s) => String(s).replace(/\s/g, '_').replace(/[[\].:/]/g, '');
/** CAD koordinatı (mm, Z yukarı) -> sahne (m, Y yukarı). */
const mm = (p) => [p[0] / 1000, p[2] / 1000, -p[1] / 1000];

const LOADERS = {
  tdp: () => import('./data/tdp'), mkp: () => import('./data/mkp'), hcp: () => import('./data/hcp'),
  kap: () => import('./data/kap'), vpo: () => import('./data/vpo'), ogh: () => import('./data/ogh'),
  ges: () => import('./data/ges'), ygs: () => import('./data/ygs'), evs: () => import('./data/evs'),
};

/** GLB yüklenir. Site CSP'si blob: okumaya izin vermediği için, doku çözümleme <img> yoluna zorlanır. */
function useGlb(url) {
  const [gltf, setGltf] = useState(null);
  const [err, setErr] = useState(null);
  useEffect(() => {
    let dead = false;
    const prev = window.createImageBitmap;
    window.createImageBitmap = undefined;
    new GLTFLoader().load(url, (g) => { window.createImageBitmap = prev; if (!dead) setGltf(g); }, undefined, (e) => { window.createImageBitmap = prev; if (!dead) setErr(String(e?.message ?? e)); });
    return () => { dead = true; window.createImageBitmap = prev; };
  }, [url]);
  return { gltf, err };
}

function Model({ gltf, cfg, ui, controlsRef, hl }) {
  const { invalidate } = useThree();
  const { model, groups, doors } = useMemo(() => {
    const model = gltf.scene.clone(true);
    const groups = {};
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      const n = o.name || o.parent?.name || '';
      const key = n.includes('|') ? n.split('|')[0] : '';
      if (key) (groups[key] = groups[key] || []).push(o);
      o.userData.mat = n.includes('|') ? n.split('|')[1] : n;
      if (o.material) { o.material = o.material.clone(); o.userData.baseEm = o.material.emissive ? o.material.emissive.clone() : null; }
    });
    const doors = [];
    (cfg.doors || []).forEach((d) => {
      const piv = new Object3D(); piv.position.set(...mm(d.pivot)); model.add(piv); piv.updateMatrixWorld();
      (groups[S(d.grp)] || []).forEach((m) => piv.attach(m));
      doors.push({ piv, side: d.side || 'left', max: d.max || 105, cur: 0 });
    });
    return { model, groups, doors };
  }, [gltf, cfg]);
  useEffect(() => () => disposeObject(model), [model]);

  const frames = useRef(0);

  // kapak açıklığı hedefi
  useFrame((_, dt) => {
    frames.current += 1;
    if ((frames.current === 4 || frames.current === 30) && controlsRef.current) controlsRef.current.setLookAt(...mm(cfg.camera.pos), ...mm(cfg.camera.target), false);
    doors.forEach((d) => {
      const target = ui.door;
      d.cur += (target - d.cur) * Math.min(1, dt * 3.2);
      d.piv.rotation.y = MathUtils.degToRad(d.side === 'left' ? -d.cur : d.cur);
    });
    const c = controlsRef.current;
    if (ui.auto && c) c.azimuthAngle += dt * 0.35;
  });

  // gövdeyi saydam yap
  useEffect(() => {
    const xs = cfg.xray || [];
    model.traverse((o) => { if (o.isMesh && xs.includes(o.userData.mat)) { o.material.transparent = ui.xray; o.material.opacity = ui.xray ? 0.18 : 1; o.material.depthWrite = !ui.xray; o.material.needsUpdate = true; } });
    invalidate();
  }, [model, cfg, ui.xray, invalidate]);

  // hesap sonucuna göre uygun / uygun değil vurgusu
  useEffect(() => {
    Object.values(groups).forEach((g) => g.forEach((m) => { if (m.material?.emissive && m.userData.baseEm) m.material.emissive.copy(m.userData.baseEm); }));
    Object.entries(hl || {}).forEach(([pre, col]) => {
      Object.keys(groups).forEach((k) => {
        if (k === S(pre) || k.startsWith(`${S(pre)}_`)) groups[k].forEach((m) => { if (m.material?.emissive) { m.material.emissive.set(new Color(col)); m.material.emissiveIntensity = 0.55; } });
      });
    });
  }, [groups, hl]);

  const size = useMemo(() => new Box3().setFromObject(model).getSize(new Vector3()), [model]);
  return (
    <group>
      <primitive object={model} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[Math.max(40, size.length() * 8), Math.max(40, size.length() * 8)]} />
        <meshStandardMaterial color="#222a33" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Bar({ cfg, calc, ui, setUi, vals, setVals, hasDoor, shot }) {
  const q = useSettings((s) => s.quality);
  const sound = useSettings((s) => s.sound);
  void cfg; void calc; void vals; void setVals;
  return (
    <div className="pointer-events-auto absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-center gap-2">
      <Panel className="flex items-center gap-0.5 rounded-2xl p-1.5">
        {hasDoor && <Icon label={ui.door > 0 ? 'Kapağı kapat' : 'Kapağı aç'} active={ui.door > 0} onClick={() => { sfx.click(); setUi((u) => ({ ...u, door: u.door > 0 ? 0 : cfg.doors[0].max || 105 })); }}><DoorOpen size={18} /></Icon>}
        <Icon label="Gövdeyi saydam yap" active={ui.xray} onClick={() => setUi((u) => ({ ...u, xray: !u.xray }))}><ScanEye size={18} /></Icon>
        <Icon label="Otomatik dön" active={ui.auto} onClick={() => setUi((u) => ({ ...u, auto: !u.auto }))}><RotateCw size={18} /></Icon>
        <Icon label="Kamerayı sıfırla" onClick={() => setUi((u) => ({ ...u, reset: u.reset + 1 }))}><Maximize2 size={18} /></Icon>
        <Icon label={ui.side ? 'Hesap panelini gizle' : 'Hesap panelini göster'} active={ui.side} onClick={() => setUi((u) => ({ ...u, side: !u.side }))}>{ui.side ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}</Icon>
        <Icon label={`Ses ${sound ? 'açık' : 'kapalı'}`} active={sound} onClick={() => useSettings.getState().toggleSound()}>{sound ? <Volume2 size={18} /> : <VolumeX size={18} />}</Icon>
        <Icon label={`Kalite: ${QUALITY[q].label}`} onClick={() => useSettings.getState().cycleQuality()} wide><span className="flex items-center gap-1.5 text-sm font-semibold"><Gauge size={18} />{QUALITY[q].label}</span></Icon>
        <Icon label="Ekran görüntüsü" onClick={shot}><Camera size={18} /></Icon>
      </Panel>
    </div>
  );
}

function Side({ cfg, rows, vals, setVals, ui, setUi, hasDoor }) {
  const setV = (id, v) => setVals((s) => ({ ...s, [id]: v }));
  return (
    <Panel className="pointer-events-auto absolute bottom-20 right-3 top-16 z-10 w-[min(23rem,calc(100%-1.5rem))] overflow-y-auto overflow-x-hidden break-words p-4 max-md:top-auto max-md:max-h-[55%]">
      {hasDoor && (
        <div className="mb-4">
          <SliderField label="Kapak açıklığı" value={ui.door} min={0} max={cfg.doors[0].max || 105} unit="°" onChange={(v) => setUi((u) => ({ ...u, door: v }))} />
        </div>
      )}
      {((cfg.controls || []).length > 0 || (cfg.selects || []).length > 0) && <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#e8c547]">Değerlerle oyna</h2>}
      <div className="grid gap-3">
        {(cfg.selects || []).map((sel) => (
          <SelectField key={sel.id} label={sel.label} value={vals[sel.id]} options={sel.options}
            onChange={(x) => {
              const val = Number.isNaN(+x) ? x : +x;
              setVals((s) => ({ ...s, [sel.id]: val, ...((sel.presets || {})[x] || {}) }));
            }} />
        ))}
        {(cfg.controls || []).map((c) => (
          <SliderField key={c.id} label={c.label} value={vals[c.id]} min={c.min} max={c.max} step={c.step} unit={c.unit || ''} onChange={(v) => setV(c.id, v)} />
        ))}
      </div>
      <h2 className="mb-1 mt-5 text-xs font-bold uppercase tracking-wider text-[#e8c547]">Hesap sonuçları</h2>
      <div>
        {rows.map(([a, b, s], i) => <Row key={i} ok={s === 'ok' ? true : s === 'bad' ? false : undefined} warn={s === 'warn'} value={b}>{a}</Row>)}
      </div>
      {(cfg.facts || []).length > 0 && (
        <>
          <h2 className="mb-1 mt-5 text-xs font-bold uppercase tracking-wider text-[#e8c547]">Proje bilgisi</h2>
          <dl className="divide-y divide-[#3e503e]/50 text-xs">
            {cfg.facts.map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-1.5"><dt className="text-gray-400">{k}</dt><dd className="text-right font-semibold text-gray-100">{v}</dd></div>)}
          </dl>
        </>
      )}
      <p className="mt-4 text-[11px] leading-relaxed text-gray-500">Hesaplar projedeki Excel dosyasının sadeleştirilmiş canlı karşılığıdır. Model temsilidir; ölçüler proje çizimlerinden alınmıştır.</p>
    </Panel>
  );
}

function initVals(cfg) {
  const v = {};
  (cfg.controls || []).forEach((c) => { v[c.id] = c.value; });
  (cfg.selects || []).forEach((s) => { v[s.id] = s.value; });
  return v;
}

function Inner({ slug, mod }) {
  const { CFG: cfg, calc } = mod;
  const controls = useRef(null);
  const { gltf, err } = useGlb(`/elektrik/models/panel/${slug}.glb`);
  const [vals, setVals] = useState(() => initVals(cfg));
  const [ui, setUi] = useState({ door: 0, xray: false, auto: false, side: true, reset: 0 });
  const hasDoor = (cfg.doors || []).length > 0;
  const res = useMemo(() => { try { return calc(vals, cfg) || { rows: [] }; } catch (e) { return { rows: [['Hesap hatası', String(e), 'bad']] }; } }, [calc, vals, cfg]);
  useEffect(() => {
    const c = controls.current;
    if (c && cfg.camera) c.setLookAt(...mm(cfg.camera.pos), ...mm(cfg.camera.target), true);
  }, [ui.reset, cfg]);
  const shot = () => {
    const a = document.createElement('a');
    a.download = `${cfg.code || slug}.png`;
    a.href = document.querySelector('canvas').toDataURL('image/png');
    a.click();
  };
  return (
    <Shell hum={0.2}>
      <Stage controlsRef={controls} camera={[2, 1.5, 3]} studio far={200}>
        {gltf && <Model gltf={gltf} cfg={cfg} ui={ui} controlsRef={controls} hl={res.hl} />}
      </Stage>
      <div className="pointer-events-none absolute inset-0 z-10">
        <Panel className="pointer-events-auto absolute left-3 top-3 max-w-[min(34rem,calc(100%-9rem))] rounded-2xl px-4 py-2.5">
          <div className="flex items-center gap-3">
            <span className="size-2.5 shrink-0 rounded-full bg-[#e8c547] shadow-[0_0_10px_#e8c547]" />
            <div className="leading-tight">
              <h1 className="text-sm font-bold text-white">{cfg.title}</h1>
              <p className="mt-0.5 hidden text-xs text-gray-400 sm:block">{cfg.subtitle}</p>
            </div>
          </div>
        </Panel>
        {!gltf && !err && <div className="absolute inset-0 grid place-items-center text-sm text-gray-300">3B model yükleniyor…</div>}
        {err && <div className="absolute inset-0 grid place-items-center text-sm text-red-300">Model yüklenemedi: {err}</div>}
        {ui.side && <Side cfg={cfg} rows={res.rows} vals={vals} setVals={setVals} ui={ui} setUi={setUi} hasDoor={hasDoor} />}
        <Bar cfg={cfg} calc={calc} ui={ui} setUi={setUi} vals={vals} setVals={setVals} hasDoor={hasDoor} shot={shot} />
      </div>
    </Shell>
  );
}

export default function PanelClient({ slug }) {
  const [mod, setMod] = useState(null);
  useEffect(() => { let on = true; LOADERS[slug]().then((m) => on && setMod(m)); return () => { on = false; }; }, [slug]);
  if (!mod) return <Loading />;
  return <Suspense fallback={<Loading />}><Inner slug={slug} mod={mod} /></Suspense>;
}
