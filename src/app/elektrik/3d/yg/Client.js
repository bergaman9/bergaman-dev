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
import { LESSONS, VIEWS, allowable, breakerCheck, coordination, fmt, gridResistance, idt, interlock } from './data';
import { useYg } from './store';
import { MODELS } from './models';

const H = ({ children }) => <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-[#e8c547]">{children}</h3>;
const Note = ({ children }) => <p className="mt-3 text-xs leading-relaxed text-gray-400"><Rich>{children}</Rich></p>;
const SOILS = [[100, 'Tınlı, 100 Ωm'], [200, 'Kuru toprak, 200 Ωm'], [500, 'Kum/çakıl, 500 Ωm'], [1000, 'Kayalık, 1000 Ωm']];
const fmtT = (t) => (Number.isFinite(t) ? `${fmt(t, 2)} sn` : '—');

function HucreC() {
  const s = useYg(), r = breakerCheck({ Isc: s.Isc, rating: s.rated });
  return (
    <>
      <H>Baradaki Kısa Devre</H>
      <div className="grid gap-3">
        <SliderField label="Bara kısa devre akımı $I_{cc}$" value={s.Isc} min={5} max={63} step={1} unit="kA" onChange={(Isc) => s.set({ Isc })} />
        <SelectField label="Kesici anma kesme kapasitesi" value={s.rated} onChange={(v) => s.set({ rated: +v })} options={[[20, '20 kA'], [25, '25 kA'], [31.5, '31,5 kA'], [40, '40 kA'], [50, '50 kA']]} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(s.rated, s.rated % 1 ? 1 : 0)} kA`}>Kesici etiketi</Row>
      <Row value={`×${fmt(r.margin, 1)}`}>Kesme payı</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Uygun' : 'Yetkisiz hücre'}>{'$I_{cc} \\le I_{kesme}$'}</Row>
      <Note>{'Gerçek $I_{cc}$ trafo gücü, kablo empedansı ve şebeke kısa devre gücüyle hesaplanır. Hücre termik dayanımı (Ith) de aynı mertebede seçilir.'}</Note>
    </>
  );
}

const POS = [['acik', 'Açık'], ['kapali', 'Kapalı']];
function KilitlemeC() {
  const s = useYg(), r = interlock({ cb: s.cb, iso: s.iso, earth: s.earth, door: s.door });
  const sw = (label, key, value) => <SelectField label={label} value={value} onChange={(v) => s.set({ [key]: v })} options={POS} />;
  return (
    <>
      <H>Konumları Değiştirin</H>
      <div className="grid grid-cols-2 gap-3">
        {sw('Kesici', 'cb', s.cb)}
        {sw('Ayırıcı', 'iso', s.iso)}
        {sw('Toprak anahtarı', 'earth', s.earth)}
        {sw('Hücre kapağı', 'door', s.door)}
      </div>
      <H>Durum</H>
      <Row ok={!r.energized} warn={r.energized} value={r.energized ? 'Enerjili' : 'Enerjisiz'}>Bara durumu</Row>
      <Row ok={r.earthed} value={r.earthed ? 'Topraklı' : 'Topraksız'}>Kablo bölmesi</Row>
      <Row ok={!r.danger} value={r.danger ? 'Tehlikeli' : 'Yok'}>Enerji + toprak çakışması</Row>
      <Row ok={!r.doorRisk} warn={r.doorRisk} value={r.doorRisk ? 'Riskli' : 'Uygun'}>Kapak açılabilirliği</Row>
      <Row ok={r.safe} value={r.safe ? 'Bakım güvenli' : 'Sıra tamam değil'}>Beş kuralın özeti</Row>
      <Note>Güvenli durum: kesici açık, ayırıcı açık, toprak kapalı, kapak kapalı. Enerji varken toprak kapatma kilitlerle engellenir; paneldeki aykırı kombinasyon gerçekte mekanik olarak kurulamaz.</Note>
    </>
  );
}

function GridControls() {
  const s = useYg();
  return (
    <div className="grid gap-3">
      <SelectField label="Toprak özdirenci $\\rho$" value={s.rhoG} onChange={(v) => s.set({ rhoG: +v })} options={SOILS} />
      <div className="grid grid-cols-2 gap-3">
        <SliderField label="Boy $L$" value={s.GL} min={20} max={80} unit="m" onChange={(GL) => s.set({ GL })} />
        <SliderField label="En $W$" value={s.GW} min={15} max={60} unit="m" onChange={(GW) => s.set({ GW })} />
      </div>
      <SliderField label="Göz aralığı" value={s.spG} min={2.5} max={10} step={2.5} unit="m" onChange={(spG) => s.set({ spG })} />
      <SliderField label="Köşe/kenar çubuğu" value={s.nRodG} min={0} max={16} unit="adet" onChange={(nRodG) => s.set({ nRodG })} />
      <SliderField label="Çubuk boyu" value={s.LrodG} min={1.5} max={6} step={0.5} unit="m" onChange={(LrodG) => s.set({ LrodG })} />
    </div>
  );
}

function IzgaraC() {
  const s = useYg(), r = gridResistance({ rho: s.rhoG, L: s.GL, W: s.GW, spacing: s.spG, nRod: s.nRodG, Lrod: s.LrodG });
  return (
    <>
      <H>Izgara Boyutları</H>
      <GridControls />
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.LT, 0)} m`}>{'Toplam iletken $L_T$'}</Row>
      <Row value={`${fmt(r.A, 0)} m²`}>Izgara alanı $A$</Row>
      <Row value={`${fmt(r.Rg, 2)} Ω`}>Yalnız ızgara direnci</Row>
      <Row value={`${fmt(r.Rrod, 0)} Ω`}>Tek çubuk direnci</Row>
      <Row ok={r.R <= 5} warn={r.R > 5 && r.R <= 10} value={`${fmt(r.R, 2)} Ω`}>Toplam $R_g$ (çubuklarla)</Row>
      <Note>Sverak yaklaşımı basitleştirilmiştir. Göz aralığını küçültmek iletken boyunu artırır; asıl güvenlik ölçütü adım/dokunma gerilimidir, direncin tek başına küçük olması yetmez.</Note>
    </>
  );
}

function AdimC() {
  const s = useYg();
  const g = gridResistance({ rho: s.rhoG, L: s.GL, W: s.GW, spacing: s.spG, nRod: s.nRodG, Lrod: s.LrodG });
  const al = allowable({ rhoS: s.rhoS, ts: s.ts });
  const GPR = s.Ig * 1000 * g.R, Em = GPR * (s.meshF / 100), Es = Em * 0.5;
  return (
    <>
      <H>Izgara ve Arıza</H>
      <GridControls />
      <div className="mt-3 grid gap-3">
        <SliderField label="Arıza akımı $I_g$" value={s.Ig} min={1} max={20} step={0.5} unit="kA" onChange={(Ig) => s.set({ Ig })} />
        <SelectField label="Açma süresi $t_s$" value={s.ts} onChange={(v) => s.set({ ts: +v })} options={[[0.1, '0,1 sn'], [0.25, '0,25 sn'], [0.5, '0,5 sn'], [1, '1 sn'], [3, '3 sn']]} />
        <SliderField label="Yüzey özdirenci $\\rho_s$" value={s.rhoS} min={500} max={6000} step={250} unit="Ωm" onChange={(rhoS) => s.set({ rhoS })} />
        <SliderField label="Mesh gerilim payı (GPR’nin %)" value={s.meshF} min={5} max={40} unit="%" onChange={(meshF) => s.set({ meshF })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(g.R, 2)} Ω`}>Izgara direnci $R_g$</Row>
      <Row value={`${fmt(GPR / 1000, 1)} kV`}>Toprak potansiyel yükselmesi (GPR)</Row>
      <Row value={`${fmt(Em, 0)} V`}>Tahmini temas (mesh) gerilimi</Row>
      <Row value={`${fmt(Es, 0)} V`}>Tahmini adım gerilimi</Row>
      <Row ok={Em <= al.touch} value={`izin ${fmt(al.touch, 0)} V`}>Dokunma kontrolü</Row>
      <Row ok={Es <= al.step} value={`izin ${fmt(al.step, 0)} V`}>Adım kontrolü</Row>
      <Note>Mesh payı, göz geometrisine bağlı tipik bir ön değerlendirme varsayımıdır; kesin tasarım katmanlı toprak ve ızgara geometrisiyle yapılır. Açma süresi kısaldıkça izin verilen gerilim büyür.</Note>
    </>
  );
}

function RoleC() {
  const s = useYg();
  const t = idt({ I: s.IR, Ip: s.IpR, TMS: s.TMSr });
  const pickupOk = s.IpR >= 1.25 * s.load;
  return (
    <>
      <H>Yük ve Röle Ayarı</H>
      <div className="grid gap-3">
        <SliderField label="Besleme yük akımı" value={s.load} min={50} max={1000} step={10} unit="A" onChange={(load) => s.set({ load })} />
        <SliderField label="Eşik akımı $I_p$" value={s.IpR} min={100} max={2000} step={50} unit="A" onChange={(IpR) => s.set({ IpR })} />
        <SliderField label="Zaman çarpanı TMS" value={s.TMSr} min={0.05} max={1} step={0.05} unit="" onChange={(TMSr) => s.set({ TMSr })} />
        <SliderField label="Arıza akımı $I$" value={s.IR} min={500} max={20000} step={250} unit="A" onChange={(IR) => s.set({ IR })} />
      </div>
      <H>Sonuçlar</H>
      <Row ok={pickupOk} warn={!pickupOk} value={pickupOk ? 'Uygun' : 'Çok düşük'}>{'$I_p \\ge 1{,}25\\,I_{yük}$'}</Row>
      <Row value={`×${fmt(s.IR / s.IpR, 1)}`}>Akım katı $M = I / I_p$</Row>
      <Row value={fmtT(t)}>Açma süresi (IEC SI)</Row>
      <Note>M büyüdükçe süre hızla kısalır. Eşik çok düşükse motor kalkışı röleyi çalıştırır; çok yüksekse hat sonu arızası geç açar.</Note>
    </>
  );
}

function CoordCalc({ scenario = false }) {
  const s = useYg();
  const I = scenario && s.loc === 'bus' ? s.Ifed * 2.5 : s.Ifed;
  const r = coordination({ I, IpD: s.IpD, TMSd: s.TMSd, IpU: s.IpU, TMSu: s.TMSu });
  return (
    <>
      <H>Röle Ayarları</H>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <SliderField label="Alt eşik $I_{p,D}$" value={s.IpD} min={100} max={1500} step={50} unit="A" onChange={(IpD) => s.set({ IpD })} />
          <SliderField label="Alt TMS" value={s.TMSd} min={0.05} max={0.6} step={0.05} unit="" onChange={(TMSd) => s.set({ TMSd })} />
          <SliderField label="Üst eşik $I_{p,U}$" value={s.IpU} min={200} max={3000} step={50} unit="A" onChange={(IpU) => s.set({ IpU })} />
          <SliderField label="Üst TMS" value={s.TMSu} min={0.1} max={1} step={0.05} unit="" onChange={(TMSu) => s.set({ TMSu })} />
        </div>
        {scenario ? (
          <>
            <SelectField label="Arıza konumu" value={s.loc} onChange={(loc) => s.set({ loc })} options={[['feeder', 'Hat sonu / çıkış arızası'], ['bus', 'Bara arızası']]} />
            <SliderField label="Hat arıza akımı" value={s.Ifed} min={1000} max={20000} step={250} unit="A" onChange={(Ifed) => s.set({ Ifed })} />
          </>
        ) : (
          <SliderField label="Arıza akımı $I$" value={s.Ifed} min={1000} max={20000} step={250} unit="A" onChange={(Ifed) => s.set({ Ifed })} />
        )}
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(I, 0)} A`}>Değerlendirilen arıza akımı</Row>
      <Row value={fmtT(r.td)}>Alt (çıkış) rölesi</Row>
      <Row value={fmtT(r.tu)}>Üst (giriş) rölesi</Row>
      <Row ok={r.ok} warn={!r.ok} value={`${fmt(r.margin, 2)} sn`}>Zaman payı (≥ 0,30 sn)</Row>
      <Row ok={r.ok} value={r.ok ? 'Seçici' : 'Seçicilik yok'}>Değerlendirme</Row>
      <Note>Pay, en büyük arıza akımında da korunmalıdır; eğriler akım büyüdükçe yakınlaşır. Bara arızasında akım hat arızasının kat kat büyüğüdür.</Note>
    </>
  );
}
const KoordinasyonC = () => <CoordCalc />;
const SenaryoC = () => <CoordCalc scenario />;

const CALC = { hucre: HucreC, kilitleme: KilitlemeC, izgara: IzgaraC, adim: AdimC, role: RoleC, koordinasyon: KoordinasyonC, senaryo: SenaryoC };

const STUDIO = new Color('#161c22');
function Scene({ controlsRef, lesson }) {
  const s = useYg(), Model = MODELS[lesson.k];
  useCameraTo(controlsRef, VIEWS, lesson.k, s.nonce);
  useFrame(({ scene }) => { if (scene.background?.isColor && !scene.background.equals(STUDIO)) scene.background = STUDIO; });
  useEffect(() => {
    const c = controlsRef.current; if (!c) return;
    const d = Math.hypot(...lesson.cam.pos.map((v, i) => v - lesson.cam.tgt[i])), narrow = window.innerWidth < 768;
    c.setFocalOffset(narrow ? 0 : d * 0.045, narrow && s.side ? d * 0.36 : 0, 0, true);
    if (narrow) c.dollyTo(d * 1.9, true);
  }, [controlsRef, lesson, s.nonce, s.side]);
  const lowFloor = lesson.k === 'izgara' || lesson.k === 'adim';
  return (
    <>
      <AnchorTracker anchor={s.info?.a} />
      <fog attach="fog" args={['#161c22', 60, 240]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, lowFloor ? -1.65 : -0.01, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#4a545c" roughness={0.9} polygonOffset polygonOffsetFactor={4} polygonOffsetUnits={4} />
      </mesh>
      <Model key={lesson.k} />
    </>
  );
}

export default function YgClient() {
  const controls = useRef(null);
  const s = useYg();
  const q = useSettings((x) => x.quality), sound = useSettings((x) => x.sound);
  const [clean] = useState(() => new URLSearchParams(window.location.search).has('shot'));
  useEffect(() => {
    const p = new URLSearchParams(window.location.search), i = LESSONS.findIndex((l) => l.k === p.get('ders'));
    if (i > 0) useYg.getState().go(i);
    useYg.setState({ labels: !clean, side: window.innerWidth >= 768 });
  }, [clean]);
  const lesson = LESSONS[s.i], Calc = CALC[lesson.calc];
  const go = (i) => { s.go(i); const n = LESSONS.length; window.history.replaceState(null, '', `?ders=${LESSONS[((i % n) + n) % n].k}`); };
  const shot = () => {
    const a = document.createElement('a');
    a.download = `yg-${lesson.k}.png`; a.href = document.querySelector('canvas').toDataURL('image/png'); a.click();
  };
  return (
    <Shell>
      <Stage controlsRef={controls} camera={LESSONS[0].cam.pos} studio reach={90} far={600}>
        <Scene controlsRef={controls} lesson={lesson} />
      </Stage>
      {!clean && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <Panel className="pointer-events-auto absolute left-3 top-3 w-60 p-2 max-md:w-auto max-md:max-w-[calc(100%-8rem)]">
            <h1 className="px-2 py-1.5 text-sm font-bold text-white">YG Hücre ve Koordinasyon</h1>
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
