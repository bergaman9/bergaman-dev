'use client';

import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Camera, ChevronLeft, ChevronRight, Gauge, Maximize2, PanelRightClose, PanelRightOpen, ScanEye, Tag } from 'lucide-react';
import Stage, { AnchorTracker, useCameraTo } from '../Stage';
import { Icon } from '../Dock';
import Shell from '../Shell';
import { Rich } from '../Tex';
import { HudButton, InfoCard, Panel, Row, SliderField, Toast } from '../ui';
import { QUALITY, useSettings } from '../settings';
import { cn } from '../cn';
import { LESSONS, VIEWS, fmt, power, line } from './data';
import { usePanelStore } from './store';
import { MODELS } from './models';

const STUDIO = '#161c22';
const H = ({ children }) => <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-[#e8c547]">{children}</h3>;
const Note = ({ children }) => <p className="mt-3 text-xs leading-relaxed text-gray-400"><Rich>{children}</Rich></p>;

function MainCalc() {
  const s = usePanelStore(), r = power(s);
  return <>
    <H>Çalışma noktası</H>
    <div className="grid gap-3">
      <SliderField label="Hat gerilimi" value={s.V} min={200} max={690} step={10} unit="V" onChange={(V) => s.set({ V })} />
      <SliderField label="Hat akımı" value={s.I} min={10} max={1250} step={10} unit="A" onChange={(I) => s.set({ I })} />
      <SliderField label="Güç faktörü" value={s.pf} min={0.5} max={1} step={0.01} onChange={(pf) => s.set({ pf })} />
    </div>
    <H>Hesaplanan değerler</H>
    <Row value={`${fmt(r.S, 1)} kVA`}>Görünür güç</Row>
    <Row value={`${fmt(r.P, 1)} kW`}>Aktif güç</Row>
    <Row value={`${fmt(r.Q, 1)} kvar`}>Reaktif güç</Row>
    <Note>Üç faz dengeli yük varsayımı: S = √3 · U · I. Kablo, bara ve koruma elemanı seçimi için kısa devre hesabı, döşeme koşulları ve ilgili standartlar ayrıca değerlendirilmelidir.</Note>
  </>;
}

function CompCalc() {
  const s = usePanelStore();
  const p = power(s), target = 0.98;
  const qNeed = Math.max(0, p.P * (Math.tan(Math.acos(Math.max(0.01, s.pf))) - Math.tan(Math.acos(target))));
  return <>
    <H>Kompanzasyon ayarı</H>
    <SliderField label="Mevcut güç faktörü" value={s.pf} min={0.5} max={0.99} step={0.01} onChange={(pf) => s.set({ pf })} />
    <SliderField label="Kondansatör kademesi" value={s.kvar} min={5} max={200} step={5} unit="kvar" onChange={(kvar) => s.set({ kvar })} />
    <H>Sonuç</H>
    <Row value={`${fmt(p.Q, 1)} kvar`}>Mevcut reaktif güç</Row>
    <Row value={`${fmt(qNeed, 1)} kvar`}>0,98 hedefi için yaklaşık ihtiyaç</Row>
    <Row ok={s.kvar >= qNeed} value={s.kvar >= qNeed ? 'Yaklaşık yeterli' : 'Yetersiz'}>Seçili kademe</Row>
    <Note>Bu ekran temel cosφ yaklaşımıdır. Harmonikler, kondansatör toleransı, kademe çözünürlüğü, rezonans ve dağıtım şirketi sınırları ayrıca incelenmelidir.</Note>
  </>;
}

function MotorCalc() {
  const s = usePanelStore();
  const I = s.motorKw * 1000 / (Math.sqrt(3) * s.motorV * 0.88 * 0.9);
  return <>
    <H>Motor parametreleri</H>
    <SliderField label="Motor gücü" value={s.motorKw} min={1.5} max={250} step={1.5} unit="kW" onChange={(motorKw) => s.set({ motorKw })} />
    <Row value={`${fmt(s.motorV, 0)} V`}>Besleme gerilimi</Row>
    <Row value={`${fmt(I, 1)} A`}>Tahmini anma akımı</Row>
    <Row value={`${fmt(s.rpm, 0)} d/d`} >Örnek motor hızı</Row>
    <Note>Akım tahmini η = 0,88 ve cosφ = 0,90 varsayımlarıyla hesaplanmıştır. Gerçek seçim motor etiket akımı ve üretici verileriyle yapılmalıdır.</Note>
  </>;
}

function ControlCalc() {
  return <>
    <H>PLC pano kontrolü</H>
    <Row value="24 V DC">Tipik kontrol beslemesi</Row>
    <Row value="Dijital / analog">Giriş-çıkış türleri</Row>
    <Row value="Modbus / Profinet">Örnek haberleşme</Row>
    <Note>Gerçek I/O listesi, emniyet fonksiyonları, haberleşme topolojisi ve kablo ekranlama yöntemi projeye göre belirlenir.</Note>
  </>;
}

function MeterCalc() {
  const s = usePanelStore(), r = line(s);
  return <>
    <H>Ölçüm oranı</H>
    <SliderField label="Hat akımı" value={s.I} min={5} max={1250} step={5} unit="A" onChange={(I) => s.set({ I })} />
    <Row value={`${fmt(s.I, 0)} / 5 A`}>Örnek akım trafosu oranı</Row>
    <Row value={`${fmt(s.I / 100, 2)} A`}>5 A sekonderde karşılık</Row>
    <Row value={`${fmt(r.S, 1)} kVA`}>Görünür güç (yaklaşık)</Row>
    <Note>Örnek oran gösterimidir; akım trafosu oranı, sınıfı ve burden değeri gerçek ölçüm devresine göre seçilir. Akım trafosu sekonderi enerjiliyken açık bırakılmaz.</Note>
  </>;
}

function AtsCalc() {
  const s = usePanelStore();
  return <>
    <H>Kaynak transferi</H>
    <div className="grid grid-cols-2 gap-2">
      <HudButton active={s.ats === 'Şebeke'} onClick={() => s.set({ ats: 'Şebeke' })}>Şebeke</HudButton>
      <HudButton active={s.ats === 'Jeneratör'} onClick={() => s.set({ ats: 'Jeneratör' })}>Jeneratör</HudButton>
    </div>
    <Row value={s.ats}>Seçili kaynak</Row>
    <Row ok value="Kilitlemeli">Temsili transfer durumu</Row>
    <Note>Bu kontrol görsel bir eğitim senaryosudur; gerçek ATS kumanda mantığı, kaynak uygunluk kontrolleri, mekanik kilitleme ve jeneratör gecikmeleriyle uygulanır.</Note>
  </>;
}

const CALC = { main: MainCalc, comp: CompCalc, motor: MotorCalc, control: ControlCalc, meter: MeterCalc, ats: AtsCalc };

function SwitchCalc() {
  const s = usePanelStore();
  return <>
    <H>Kesici / ayırıcı senaryosu</H>
    <div className="grid grid-cols-2 gap-2">
      <HudButton active={s.breaker} onClick={s.toggleCb}>Kesici: {s.breaker ? 'Kapalı' : 'Açık'}</HudButton>
      <HudButton active={s.iso} onClick={s.toggleIso}>Ayırıcı: {s.iso ? 'Kapalı' : 'Açık'}</HudButton>
      <HudButton active={s.es} onClick={s.toggleEs}>Topraklama: {s.es ? 'Kapalı' : 'Açık'}</HudButton>
      <HudButton onClick={s.makeFault}>Arıza oluştur</HudButton>
    </div>
    <button type="button" onClick={s.resetSwitch} className="mt-2 text-xs font-semibold text-[#e8c547]">Durumu sıfırla</button>
    <Row ok={!s.trip} warn={s.trip} value={s.trip ? 'Koruma açtı' : s.breaker ? 'Kapalı' : 'Açık'}>Kesici durumu</Row>
    <Note>Ayırıcı, yük akımını kesmek için kullanılmaz. Bakım senaryosunda kesici açılır, devre ayrılır, gerilimsizlik doğrulanır ve uygun topraklama prosedürü uygulanır.</Note>
  </>;
}

function Scene({ controlsRef, lesson }) {
  const s = usePanelStore();
  const Model = MODELS[lesson.k];
  useCameraTo(controlsRef, VIEWS, lesson.k, s.nonce);
  useFrame(({ scene }) => { if (scene.background?.isColor && !scene.background.equals(STUDIO)) scene.background.set(STUDIO); });
  return <>
    <AnchorTracker anchor={s.info?.anchor} />
    <fog attach="fog" args={[STUDIO, 40, 150]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
      <planeGeometry args={[400, 400]} /><meshStandardMaterial color="#59646e" roughness={0.86} polygonOffset polygonOffsetFactor={4} polygonOffsetUnits={4} />
    </mesh>
    <ambientLight intensity={0.55} />
    <directionalLight position={[5, 9, 6]} intensity={2.2} castShadow />
    <Model key={lesson.k} />
  </>;
}

const SWITCH = new Set(['anaDP', 'ats']);

export default function PanolarClient() {
  const controls = useRef(null);
  const s = usePanelStore();
  const q = useSettings((x) => x.quality);
  const [clean] = useState(() => new URLSearchParams(window.location.search).has('shot'));
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), i = LESSONS.findIndex((l) => l.k === q.get('ders'));
    if (i > 0) usePanelStore.getState().go(i);
    usePanelStore.setState({ labels: !clean, side: window.innerWidth >= 768, xray: q.has('ic') });
  }, [clean]);
  const lesson = LESSONS[s.i], Calc = CALC[lesson.calc];
  const go = (i) => { s.go(i); const n = LESSONS.length; window.history.replaceState(null, '', `?ders=${LESSONS[((i % n) + n) % n].k}`); };
  const shot = () => {
    const a = document.createElement('a');
    a.download = `pano-${lesson.k}.png`; a.href = document.querySelector('canvas').toDataURL('image/png'); a.click();
  };
  return (
    <Shell>
      <Stage controlsRef={controls} camera={LESSONS[0].cam.pos} studio>
        <Scene controlsRef={controls} lesson={lesson} />
      </Stage>
      {!clean && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <Panel className="pointer-events-auto absolute left-3 top-3 w-60 p-2 max-md:w-auto max-md:max-w-[calc(100%-8rem)]">
            <h1 className="px-2 py-1.5 text-sm font-bold text-white">Elektrik Panoları Rehberi</h1>
            <nav aria-label="Dersler" className="max-md:hidden">
              <ol>
                {LESSONS.map((l, i) => (
                  <li key={l.k}>
                    {l.g !== LESSONS[i - 1]?.g && <p className="px-2 pb-1 pt-3 text-xs font-bold text-gray-400">{l.g}</p>}
                    <button type="button" aria-current={i === s.i ? 'step' : undefined} onClick={() => go(i)} className={cn('flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]', i === s.i ? 'bg-[#e8c547] text-[#0e1b12]' : 'text-gray-200 hover:bg-white/10')}>
                      <span className="w-4 shrink-0 text-right tabular-nums opacity-70">{i + 1}</span>{l.t}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          </Panel>

          <InfoCard info={s.info} onClose={s.closeInfo} />

          {s.side && (
            <Panel key={lesson.k} className="pointer-events-auto absolute bottom-20 right-3 top-16 w-[min(23rem,calc(100%-1.5rem))] overflow-y-auto overflow-x-hidden break-words p-5 max-md:bottom-36 max-md:top-auto max-md:max-h-[42%]">
              <h2 className="text-xl font-bold leading-tight text-white">{lesson.t}</h2>
              <p className="mb-3 mt-1 text-xs text-gray-400">{lesson.real}</p>
              <div className="grid gap-3 text-sm leading-relaxed text-gray-200">{lesson.p.map((p) => <p key={p}><Rich>{p}</Rich></p>)}</div>
              {lesson.use && <><H>Nerede Kullanılır?</H><p className="text-sm leading-relaxed text-gray-200"><Rich>{lesson.use}</Rich></p></>}
              <Calc />
              {SWITCH.has(lesson.k) && <SwitchCalc />}
            </Panel>
          )}

          <div className="pointer-events-auto absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-center gap-2">
            <Panel className="flex items-center gap-1 rounded-2xl p-1.5">
              <Icon label="Önceki ders" onClick={() => go(s.i - 1)}><ChevronLeft size={18} /></Icon>
              <div className="min-w-44 px-2 text-center leading-tight">
                <div className="text-xs text-gray-400">{s.i + 1} / {LESSONS.length}</div>
                <div className="text-sm font-bold text-white">{lesson.t}</div>
              </div>
              <Icon label="Sonraki ders" onClick={() => go(s.i + 1)}><ChevronRight size={18} /></Icon>
            </Panel>
            <Panel className="flex flex-wrap items-center justify-center gap-0.5 rounded-2xl p-1.5">
              {lesson.xr && <Icon label="Röntgen: içini göster" active={s.xray} onClick={() => s.toggle('xray')} wide><span className="flex items-center gap-1.5 text-sm font-semibold"><ScanEye size={18} /><span className="max-md:hidden">İçini Göster</span></span></Icon>}
              <Icon label="Etiketler" active={s.labels} onClick={() => s.toggle('labels')}><Tag size={18} /></Icon>
              <Icon label="Kamerayı sıfırla" onClick={() => s.set({ nonce: s.nonce + 1 })}><Maximize2 size={18} /></Icon>
              <Icon label={s.side ? 'Anlatımı gizle' : 'Anlatımı göster'} active={s.side} onClick={() => s.toggle('side')}>{s.side ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}</Icon>
              <Icon label={`Kalite: ${QUALITY[q].label} (değiştirmek için tıklayın)`} onClick={() => useSettings.getState().cycleQuality()} wide><span className="flex items-center gap-1.5 text-sm font-semibold"><Gauge size={18} /><span className="max-md:hidden">{QUALITY[q].label}</span></span></Icon>
              <Icon label="Ekran görüntüsü" onClick={shot}><Camera size={18} /></Icon>
            </Panel>
          </div>
          <Toast toast={s.toast} />
          {s.hint && <Panel className="absolute bottom-20 left-3 px-3 py-1.5 text-xs font-semibold max-md:hidden">{s.hint}</Panel>}
        </div>
      )}
    </Shell>
  );
}
