'use client';
import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color } from 'three';
import { Camera, ChevronLeft, ChevronRight, Gauge, Maximize2, PanelRightClose, PanelRightOpen, Tag, Volume2, VolumeX } from 'lucide-react';
import Stage, { AnchorTracker, useCameraTo } from '../Stage';
import Shell from '../Shell';
import { Icon } from '../Dock';
import { Rich } from '../Tex';
import { InfoCard, Panel, Row, SelectField, SliderField } from '../ui';
import { QUALITY, useSettings } from '../settings';
import { cn } from '../cn';
import { LESSONS, VIEWS, bodyCurrent, bondingSection, coordination, electrode, fmt, potential, rcd, systemCalc, wenner } from './data';
import { useTop } from './store';
import { MODELS } from './models';

const H = ({ children }) => <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-[#e8c547]">{children}</h3>;
const Note = ({ children }) => <p className="mt-3 text-xs leading-relaxed text-gray-400"><Rich>{children}</Rich></p>;
const SOILS = [[30, 'Bataklık, 30 Ωm'], [100, 'Tınlı toprak, 100 Ωm'], [300, 'Kum, çakıl, 300 Ωm'], [1000, 'Kayalık, 1000 Ωm']];

function NedenC() {
  const s = useTop(), r = bodyCurrent({ body: s.body });
  return (
    <>
      <H>Temas Durumu</H>
      <SelectField label="El / ayak durumu" value={s.body} onChange={(body) => s.set({ body })} options={[['kuru', 'Kuru el'], ['islak', 'Islak el'], ['yalitli', 'Yalıtımlı ayakkabı / zemin']]} />
      <H>Sonuçlar</H>
      <Row value="230 V">Dokunulabilir gövde gerilimi $U_T$</Row>
      <Row value={`${fmt(r.R, 0)} Ω`}>Toplam vücut direnci $R_B$</Row>
      <Row ok={!r.danger && !r.warn} warn={r.warn} value={`${fmt(r.I, r.I < 10 ? 1 : 0)} mA`}>Vücut akımı $I_B$</Row>
      <Row ok={!r.danger} warn={r.warn} value={r.danger ? 'Tehlikeli' : r.warn ? 'Dikkat' : 'Düşük'}>Durum</Row>
      <Note>Değerler tipik temas varsayımlarıdır; gerçek akım temas alanı, süre ve akım yoluna göre değişir. 30 mA ek koruma eşiği bu yüzden kritik kabul edilir.</Note>
    </>
  );
}

function SistemlerC() {
  const s = useTop(), r = systemCalc({ system: s.system, Zs: s.Zs, peShare: s.peShare, Ra: s.Ra, Rb: s.Rb, Idn: s.Idn, Ia: s.Ia, itmA: s.itmA });
  return (
    <>
      <H>Sistem ve Değerler</H>
      <div className="grid gap-3">
        <SelectField label="Topraklama sistemi" value={s.system} onChange={(system) => s.set({ system })} options={[['TN', 'TN — gövde kaynağa PE ile'], ['TT', 'TT — gövde kendi elektroduna'], ['IT', 'IT — kaynak yalıtılmış']]} />
        {s.system === 'TN' && (
          <>
            <SliderField label="Arıza çevrimi $Z_S$" value={s.Zs} min={0.1} max={5} step={0.1} unit="Ω" onChange={(Zs) => s.set({ Zs })} />
            <SliderField label="PE payı (çevrimin %)" value={s.peShare} min={10} max={90} unit="%" onChange={(peShare) => s.set({ peShare })} />
            <SliderField label="Garanti açma akımı $I_a$" value={s.Ia} min={10} max={250} step={5} unit="A" onChange={(Ia) => s.set({ Ia })} />
          </>
        )}
        {s.system === 'TT' && (
          <>
            <SliderField label="Tesisat toprağı $R_A$" value={s.Ra} min={1} max={200} unit="Ω" onChange={(Ra) => s.set({ Ra })} />
            <SliderField label="Kaynak toprağı $R_B$" value={s.Rb} min={1} max={50} unit="Ω" onChange={(Rb) => s.set({ Rb })} />
            <SelectField label="KAR eşik akımı $I_{\\Delta n}$" value={s.Idn} onChange={(v) => s.set({ Idn: +v })} options={[[10, '10 mA'], [30, '30 mA'], [100, '100 mA'], [300, '300 mA']]} />
          </>
        )}
        {s.system === 'IT' && (
          <>
            <SliderField label="Tesisat toprağı $R_A$" value={s.Ra} min={1} max={200} unit="Ω" onChange={(Ra) => s.set({ Ra })} />
            <SliderField label="İlk arıza akımı" value={s.itmA} min={1} max={500} step={5} unit="mA" onChange={(itmA) => s.set({ itmA })} />
          </>
        )}
      </div>
      <H>Sonuçlar</H>
      {s.system === 'TN' && (
        <>
          <Row value={`${fmt(r.If, r.If < 10 ? 1 : 0)} A`}>{'Arıza akımı $I_F = U_0 / Z_S$'}</Row>
          <Row value={`${fmt(r.Ut, 0)} V`}>Gövde gerilimi (PE payı)</Row>
          <Row ok={r.ok} value={r.ok ? 'Açma var' : 'Gecikmeli / yok'}>{'$Z_S \\cdot I_a \\le U_0$'}</Row>
        </>
      )}
      {s.system === 'TT' && (
        <>
          <Row value={`${fmt(r.loop, 0)} Ω`}>{'Toprak çevrimi $R_A + R_B$'}</Row>
          <Row value={`${fmt(r.If, 1)} A`}>Küçük arıza akımı</Row>
          <Row value={`${fmt(r.Ut, 0)} V`}>Gövde gerilimi</Row>
          <Row ok={r.ok} value={`≤ ${fmt(r.limit, 0)} Ω`}>{'$R_A I_{\\Delta n} \\le 50\\,V$'}</Row>
        </>
      )}
      {s.system === 'IT' && (
        <>
          <Row value={`${fmt(r.If * 1000, 0)} mA`}>İlk arıza akımı</Row>
          <Row value={`${fmt(r.Ut, 1)} V`}>Gövde gerilimi</Row>
          <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Çalışma sürer' : 'Alarm / ikinci arıza'}>İlk arıza davranışı</Row>
        </>
      )}
      <Note>Aynı arıza üç sistemde üç farklı davranış üretir: TN açar, TT KAR ile açar, IT alarm verir ve çalışmayı sürdürür.</Note>
    </>
  );
}

function ElektrotC() {
  const s = useTop(), r = electrode({ rho: s.rho, L: s.Lr, n: s.n, spacing: s.sp });
  return (
    <>
      <H>Toprak ve Çubuklar</H>
      <div className="grid gap-3">
        <SelectField label="Toprak özdirenci $\\rho$" value={s.rho} onChange={(v) => s.set({ rho: +v })} options={SOILS} />
        <SliderField label="Çubuk boyu $L$" value={s.Lr} min={1} max={9} step={0.5} unit="m" onChange={(Lr) => s.set({ Lr })} />
        <SliderField label="Çubuk sayısı" value={s.n} min={1} max={4} unit="adet" onChange={(n) => s.set({ n })} />
        <SliderField label="Çubuk aralığı" value={s.sp} min={1} max={12} step={0.5} unit="m" onChange={(sp) => s.set({ sp })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.R1, 1)} Ω`}>Tek çubuk direnci</Row>
      <Row value={`%${fmt(r.eta * 100, 0)}`}>Grup verimi $\\eta$</Row>
      <Row ok={r.ok} warn={!r.ok} value={`${fmt(r.R, 1)} Ω`}>Toplam direnç $R$</Row>
      <Row ok={r.ok} value={r.ok ? 'Hedef ≤ 10 Ω sağlandı' : 'Halka / temel eklenmeli'}>Değerlendirme</Row>
      <Note>Modeldeki çubuk boyu sahneye sığması için temsilidir; panel gerçek boyu kullanır. Aralık çubuk boyundan küçükse çubuklar birbirinin alanını paylaşır, verim düşer.</Note>
    </>
  );
}

function PotansiyelC() {
  const s = useTop(), r = potential({ I: s.Ipot, rho: s.rho, r: s.rfoot });
  return (
    <>
      <H>Arıza ve Konum</H>
      <div className="grid gap-3">
        <SliderField label="Toprağa giren akım $I$" value={s.Ipot} min={100} max={5000} step={50} unit="A" onChange={(Ipot) => s.set({ Ipot })} />
        <SelectField label="Toprak özdirenci $\\rho$" value={s.rho} onChange={(v) => s.set({ rho: +v })} options={SOILS} />
        <SliderField label="Elektroda uzaklık $r$" value={s.rfoot} min={0.5} max={10} step={0.5} unit="m" onChange={(rfoot) => s.set({ rfoot })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.V1, 0)} V`}>{'Ayak/hesap noktası $V(r)$'}</Row>
      <Row value={`${fmt(r.V2, 0)} V`}>{'Bir metre ötesi $V(r+1)$'}</Row>
      <Row ok={r.ok} warn={!r.ok} value={`${fmt(r.step, 0)} V`}>Adım gerilimi</Row>
      <Row value={`${fmt(r.touch, 0)} V`}>Temas gerilimi (uzağa göre)</Row>
      <Note>Metal bir elektrota dokunuyorsanız temas gerilimi ayak noktanızdaki potansiyeldir. Uzaklık arttıkça fark azalır; akım ve özdirenç büyüdükçe ikisi de büyür.</Note>
    </>
  );
}

function EsitC() {
  const s = useTop(), r = bondingSection({ I: s.bondI, t: s.bondT });
  return (
    <>
      <H>Arıza Varsayımı</H>
      <div className="grid gap-3">
        <SliderField label="Arıza akımı $I$" value={s.bondI} min={0.5} max={25} step={0.5} unit="kA" onChange={(bondI) => s.set({ bondI })} />
        <SliderField label="Açma süresi $t$" value={s.bondT} min={0.1} max={5} step={0.1} unit="sn" onChange={(bondT) => s.set({ bondT })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.req, 1)} mm²`}>{'Gerekli kesit $S \\ge \\sqrt{I^2 t}/k$'}</Row>
      <Row ok={r.ok} value={`${r.sel} mm²`}>Seçilen standart kesit</Row>
      <Note>Eşpotansiyel iletkenleri arıza akımını açma süresince taşımalı; erimeden ve aşırı ısınmadan görevini yapmalıdır. Bağlantılar gevşekse direnç ısı üretir.</Note>
    </>
  );
}

function KarC() {
  const s = useTop(), r = rcd({ Idn: s.Idn, imbal: s.imbal, Ra: s.Ra });
  return (
    <>
      <H>Kaçak ve Toprak</H>
      <div className="grid gap-3">
        <SelectField label="KAR eşik akımı $I_{\\Delta n}$" value={s.Idn} onChange={(v) => s.set({ Idn: +v })} options={[[10, '10 mA'], [30, '30 mA'], [100, '100 mA'], [300, '300 mA'], [500, '500 mA']]} />
        <SliderField label="Artık (kaçak) akım" value={s.imbal} min={0} max={500} step={5} unit="mA" onChange={(imbal) => s.set({ imbal })} />
        <SliderField label="Tesisat toprağı $R_A$" value={s.Ra} min={1} max={200} unit="Ω" onChange={(Ra) => s.set({ Ra })} />
      </div>
      <H>Sonuçlar</H>
      <Row ok={r.trips} warn={!r.trips} value={r.trips ? 'Açar' : 'Açmaz'}>Artık akım eşiği</Row>
      <Row value={`≤ ${fmt(r.limit50, 0)} Ω`}>TT sınırı (50 V)</Row>
      <Row value={`≤ ${fmt(r.limit25, 0)} Ω`}>Islak hacim sınırı (25 V)</Row>
      <Row ok={r.ok} value={r.ok ? 'Uygun' : 'Direnç yüksek'}>{'$R_A I_{\\Delta n} \\le 50\\,V$'}</Row>
      <Note>30 mA kişisel ek koruma içindir. Daha büyük eşikler yangına ve seçiciliğe yarar; tek başına dokunma korumasını garanti etmez.</Note>
    </>
  );
}

function AcmaC() {
  const s = useTop(), r = coordination({ curve: s.curve, In: s.In, Zs: s.zCoord });
  return (
    <>
      <H>Sigorta ve Hat</H>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="MCB eğrisi" value={s.curve} onChange={(curve) => s.set({ curve })} options={[['B', 'B (3–5)'], ['C', 'C (5–10)'], ['D', 'D (10–20)']]} />
          <SelectField label="Anma akımı $I_n$" value={s.In} onChange={(v) => s.set({ In: +v })} options={[[6, '6 A'], [10, '10 A'], [16, '16 A'], [20, '20 A'], [25, '25 A'], [32, '32 A'], [40, '40 A'], [63, '63 A']]} />
        </div>
        <SliderField label="Çevrim empedansı $Z_S$" value={s.zCoord} min={0.1} max={5} step={0.1} unit="Ω" onChange={(zCoord) => s.set({ zCoord })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${r.lo * s.In}–${r.hi * s.In} A`}>{'Manyetik açma aralığı'}</Row>
      <Row value={`${fmt(r.If, r.If < 100 ? 1 : 0)} A`}>{'Arıza akımı $I_F = U_0 / Z_S$'}</Row>
      <Row value={`×${fmt(r.margin, 1)}`}>Garanti payı ($I_F / I_a$)</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Anında açar' : 'Geç / açmaz'}>{'$Z_S I_a \\le U_0$'}</Row>
      <Note>Hat uzadıkça $Z_S$ büyür. Koşul tutmuyorsa kesiti büyütmek, hattı kısaltmak ya da KAR kullanmak gerekir; eğriyi rastgele büyütmek sorunu çözmez.</Note>
    </>
  );
}

function OlcmeC() {
  const s = useTop(), r = wenner({ a: s.aWen, R: s.Rmeas });
  return (
    <>
      <H>Wenner Ölçümü</H>
      <div className="grid gap-3">
        <SliderField label="Çubuk aralığı $a$" value={s.aWen} min={1} max={20} step={0.5} unit="m" onChange={(aWen) => s.set({ aWen })} />
        <SliderField label="Ölçülen direnç $R$" value={s.Rmeas} min={0.5} max={100} step={0.5} unit="Ω" onChange={(Rmeas) => s.set({ Rmeas })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.rho, 0)} Ωm`}>{'Toprak özdirenci $\\rho = 2\\pi a R$'}</Row>
      <Row warn={r.rho >= 200} value={r.label}>Toprak sınıfı</Row>
      <Note>Özdirenç mevsime göre değişir; tek ölçümle yıl boyu direnç garanti edilemez. Çubuk aralığı derinliği, toplam uzunluk yatay yayılımı belirler.</Note>
    </>
  );
}

const CALC = { neden: NedenC, sistemler: SistemlerC, elektrot: ElektrotC, potansiyel: PotansiyelC, esit: EsitC, kar: KarC, acma: AcmaC, olcme: OlcmeC };

const STUDIO = new Color('#161c22');
function Scene({ controlsRef, lesson }) {
  const s = useTop(), Model = MODELS[lesson.k];
  useCameraTo(controlsRef, VIEWS, lesson.k, s.nonce);
  useFrame(({ scene }) => { if (!lesson.out && scene.background?.isColor && !scene.background.equals(STUDIO)) scene.background = STUDIO; });
  useEffect(() => {
    const c = controlsRef.current; if (!c) return;
    const d = Math.hypot(...lesson.cam.pos.map((v, i) => v - lesson.cam.tgt[i])), narrow = window.innerWidth < 768;
    c.setFocalOffset(narrow ? 0 : d * 0.045, narrow && s.side ? d * 0.36 : 0, 0, true);
    if (narrow) c.dollyTo(d * 1.9, true);
  }, [controlsRef, lesson, s.nonce, s.side]);
  return (
    <>
      <AnchorTracker anchor={s.info?.a} />
      {!lesson.out && (
        <>
          {/* Kesit derslerinde zemin, toprak bloğunun altında kalır; çakışma ve titreme oluşmaz. */}
          <fog attach="fog" args={['#161c22', 60, 240]} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, lesson.under ? -9 : -0.03, 0]} receiveShadow>
            <planeGeometry args={[400, 400]} />
            <meshStandardMaterial color="#4a545c" roughness={0.9} polygonOffset polygonOffsetFactor={4} polygonOffsetUnits={4} />
          </mesh>
        </>
      )}
      <Model key={lesson.k} />
    </>
  );
}

export default function TopraklamaClient() {
  const controls = useRef(null);
  const s = useTop();
  const q = useSettings((x) => x.quality), sound = useSettings((x) => x.sound);
  const [clean] = useState(() => new URLSearchParams(window.location.search).has('shot'));
  useEffect(() => {
    const p = new URLSearchParams(window.location.search), i = LESSONS.findIndex((l) => l.k === p.get('ders'));
    if (i > 0) useTop.getState().go(i);
    useTop.setState({ labels: !clean, side: window.innerWidth >= 768 });
  }, [clean]);
  const lesson = LESSONS[s.i], Calc = CALC[lesson.calc];
  const go = (i) => { s.go(i); const n = LESSONS.length; window.history.replaceState(null, '', `?ders=${LESSONS[((i % n) + n) % n].k}`); };
  const shot = () => {
    const a = document.createElement('a');
    a.download = `topraklama-${lesson.k}.png`; a.href = document.querySelector('canvas').toDataURL('image/png'); a.click();
  };
  return (
    <Shell>
      <Stage controlsRef={controls} camera={LESSONS[0].cam.pos} studio={!lesson.out} reach={90} far={600}>
        <Scene controlsRef={controls} lesson={lesson} />
      </Stage>
      {!clean && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <Panel className="pointer-events-auto absolute left-3 top-3 w-60 p-2 max-md:w-auto max-md:max-w-[calc(100%-8rem)]">
            <h1 className="px-2 py-1.5 text-sm font-bold text-white">Topraklama Rehberi</h1>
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
              <H>Nerede Kullanılır?</H>
              <p className="text-sm leading-relaxed text-gray-200"><Rich>{lesson.use}</Rich></p>
              <Calc />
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
              <Icon label="Etiketler" active={s.labels} onClick={() => s.toggle('labels')}><Tag size={18} /></Icon>
              <Icon label="Kamerayı sıfırla" onClick={() => s.set({ nonce: s.nonce + 1 })}><Maximize2 size={18} /></Icon>
              <Icon label={s.side ? 'Anlatımı gizle' : 'Anlatımı göster'} active={s.side} onClick={() => s.toggle('side')}>{s.side ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}</Icon>
              <Icon label={`Ses ${sound ? 'açık' : 'kapalı'}`} active={sound} onClick={() => useSettings.getState().toggleSound()}>{sound ? <Volume2 size={18} /> : <VolumeX size={18} />}</Icon>
              <Icon label={`Kalite: ${QUALITY[q].label} (değiştirmek için tıklayın)`} onClick={() => useSettings.getState().cycleQuality()} wide><span className="flex items-center gap-1.5 text-sm font-semibold"><Gauge size={18} />{QUALITY[q].label}</span></Icon>
              <Icon label="Ekran görüntüsü" onClick={shot}><Camera size={18} /></Icon>
            </Panel>
          </div>
          {s.hint && <Panel className="absolute bottom-20 left-3 px-3 py-1.5 text-xs font-semibold max-md:hidden">{s.hint}</Panel>}
        </div>
      )}
    </Shell>
  );
}
