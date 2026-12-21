'use client';
import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color } from 'three';
import { Camera, ChevronLeft, ChevronRight, Gauge, Maximize2, PanelRightClose, PanelRightOpen, ScanEye, Tag, Volume2, VolumeX } from 'lucide-react';
import Stage, { AnchorTracker, useCameraTo } from '../Stage';
import Shell from '../Shell';
import { Icon } from '../Dock';
import { Rich } from '../Tex';
import { InfoCard, Panel, Row, SelectField, SliderField } from '../ui';
import { QUALITY, useSettings } from '../settings';
import { cn } from '../cn';
import { CLS, LESSONS, VIEWS, cak, cone, down, earth, fmt, mesh, risk, spd, sphere } from './data';
import { useLp } from './store';
import { MODELS } from './models';

const H = ({ children }) => <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-[#e8c547]">{children}</h3>;
const Note = ({ children }) => <p className="mt-3 text-xs leading-relaxed text-gray-400"><Rich>{children}</Rich></p>;
const LPL = CLS.map((c, i) => [i, `Seviye ${c.n}`]);
const Lpl = () => { const s = useLp(); return <SelectField label="Koruma seviyesi (LPL)" value={s.cls} onChange={(v) => s.set({ cls: +v })} options={LPL} />; };

function Cak() {
  const s = useLp(), r = cak({ I: s.I, Rg: s.Rg });
  return (
    <>
      <H>Yıldırım Akımı</H>
      <div className="grid gap-3">
        <SliderField label="Tepe akımı $I$" value={s.I} min={3} max={200} unit="kA" onChange={(I) => s.set({ I })} />
        <SliderField label="Topraklama direnci $R_g$" value={s.Rg} min={1} max={50} unit="Ω" onChange={(Rg) => s.set({ Rg })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.r, 0)} m`}>{'Çarpma mesafesi $r = 10 I^{0{,}65}$'}</Row>
      <Row value={`%${fmt(r.p, r.p < 1 ? 2 : 0)}`}>Bu akımı aşan yıldırım oranı</Row>
      <Row ok={r.U < 300} warn={r.U >= 300 && r.U < 1000} value={`${fmt(r.U, 0)} kV`}>{'Toprak gerilim yükselmesi $U = I R_g$'}</Row>
      <Note>Küçük akımlı yıldırımlar daha yakından “görünür”, bu yüzden küre yarıçapı seviyeye göre sınırlandırılır. Büyük bir topraklama direnci, aynı akımda çok daha yüksek bir toprak potansiyeli demektir.</Note>
    </>
  );
}

function RiskC() {
  const s = useLp(), r = risk({ L: s.L, W: s.W, H: s.H, Ng: s.Ng, Cd: s.Cd, cls: s.cls });
  return (
    <>
      <H>Yapı ve Çevre</H>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3"><Lpl /><SelectField label="Çevre $C_D$" value={s.Cd} onChange={(v) => s.set({ Cd: +v })} options={[[0.25, 'Daha yüksek yapılar çevrede'], [0.5, 'Aynı yükseklikte yapılar'], [1, 'Tek başına'], [2, 'Tepede, tek başına']]} /></div>
        <SliderField label="Uzunluk $L$" value={s.L} min={6} max={60} unit="m" onChange={(L) => s.set({ L })} />
        <SliderField label="Genişlik $W$" value={s.W} min={6} max={40} unit="m" onChange={(W) => s.set({ W })} />
        <SliderField label="Yükseklik $H$" value={s.H} min={3} max={40} unit="m" onChange={(H) => s.set({ H })} />
        <SliderField label="Yıldırım yoğunluğu $N_g$" value={s.Ng} min={0.5} max={12} step={0.5} unit="/km²·yıl" onChange={(Ng) => s.set({ Ng })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.AD, 0)} m²`}>{'Toplama alanı $A_D$'}</Row>
      <Row value={`${fmt(r.reach, 0)} m`}>Kenardan taşma ($3H$)</Row>
      <Row value={`${fmt(r.ND, 4)} /yıl`}>{'Yıldırım sıklığı $N_D$'}</Row>
      <Row value={r.ND > 0 ? `${fmt(r.T, 0)} yılda bir` : '-'}>Ortalama tekrar</Row>
      <Row value={`%${fmt(r.E * 100, 0)}`}>Yakalama verimi $E$</Row>
      <Row ok={r.miss < 1e-3} warn={r.miss >= 1e-3} value={`${fmt(r.miss, 5)} /yıl`}>{'Yakalanamayan $N_D (1 - E)$'}</Row>
      <Note>Burada yalnızca doğrudan düşme sıklığı hesaplanır. Gerçek risk değerlendirmesi (IEC 62305-2) can, hizmet ve ekonomik kayıp bileşenlerini ayrıca içerir; sonuç bir ön değerlendirmedir.</Note>
    </>
  );
}

function UcC() {
  return (
    <>
      <H>Ne Zaman Hangisi?</H>
      <Row value="≥ 16 mm çap">Franklin çubuğu</Row>
      <Row value="Küre yöntemi">Askı teli</Row>
      <Row warn value="Şartnameyle">ESE ucu</Row>
      <Note>Üç uç da aynı iniş iletkenine ve topraklamaya bağlanır. Fark yalnızca yakalama noktasının yerinde ve doğrulanabilirliğindedir: çubuk ve tel, standart yöntemlerle hesaplanabilir; ESE’nin iddia edilen yarıçapı bu standartta tasarım girdisi değildir. Bir uca tıklayarak açıklamasını okuyun.</Note>
    </>
  );
}

function KureC() {
  const s = useLp(), r = sphere({ cls: s.cls, hr: s.hr, s: s.s, L: 14 });
  return (
    <>
      <H>Çubukları Yerleştirin</H>
      <div className="grid gap-3">
        <Lpl />
        <SliderField label="Çubuk yüksekliği $h$" value={s.hr} min={0.5} max={6} step={0.5} unit="m" onChange={(hr) => s.set({ hr })} />
        <SliderField label="İstenen aralık $s$" value={s.s} min={1} max={30} unit="m" onChange={(sv) => s.set({ s: sv })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${r.R} m`}>Küre yarıçapı $R$</Row>
      <Row value={`${r.n} adet`}>14 m’lik sırada çubuk</Row>
      <Row value={`${fmt(r.sa, 1)} m`}>Gerçek aralık</Row>
      <Row ok={r.ok} value={`${fmt(r.dip, 2)} m`}>{'Sarkma $\\delta$'}</Row>
      <Row value={`${fmt(r.smax, 1)} m`}>{'Olabilecek en büyük aralık $s_{maks}$'}</Row>
      <Row ok={r.ok} value={r.ok ? 'Korunuyor' : 'Korumasız nokta var'}>Çatı</Row>
      <Note>Aralığı büyütün: küre çubukların arasına sarkıp çatıya değer ve kırmızı işaret görünür. Çubuk boyunu uzatmak ya da seviyeyi (küre yarıçapını) küçültmek açıklığı kapatır.</Note>
    </>
  );
}

function AciC() {
  const s = useLp(), r = cone({ cls: s.cls, h: s.h }), inside = Math.abs(s.dx) + 0.8 <= (r.r0 * (s.h - 1.6)) / s.h;
  return (
    <>
      <H>Çubuk ve Nesne</H>
      <div className="grid gap-3">
        <Lpl />
        <SliderField label="Çubuk yüksekliği $h$" value={s.h} min={1} max={40} unit="m" onChange={(h) => s.set({ h })} />
        <SliderField label="Çatıdaki nesnenin uzaklığı" value={s.dx} min={0} max={30} unit="m" onChange={(dx) => s.set({ dx })} />
      </div>
      <H>Sonuçlar</H>
      <Row ok={r.ok} value={r.ok ? 'Geçerli' : '$h > R$: küre yöntemi'}>Yöntemin geçerliliği</Row>
      <Row value={`${fmt(r.r0, 1)} m`}>{'Koruma yarıçapı $r_0$'}</Row>
      <Row value={`${fmt(r.alpha, 0)}°`}>{'Koruma açısı $\\alpha$'}</Row>
      <Row value={`${fmt(r.area, 0)} m²`}>Korunan taban alanı</Row>
      <Row ok={inside && r.ok} value={inside && r.ok ? 'Koni içinde' : 'Korumasız'}>Yeşil/kırmızı kutu</Row>
      <Note>Koni, küre yöntemiyle aynı $R$’den türetilmiştir. Çubuk uzadıkça koruma yarıçapı artar, ama koni daralır; $h$ sınırı $R$’dir.</Note>
    </>
  );
}

function KafesC() {
  const s = useLp(), r = mesh({ cls: s.cls, L: 20, W: 12 });
  return (
    <>
      <H>Seviye Seçin</H>
      <Lpl />
      <H>Sonuçlar</H>
      <Row value={`${r.m} × ${r.m} m`}>İstenen göz</Row>
      <Row value={`${r.nx} × ${r.nz}`}>Göz sayısı (20 × 12 m çatı)</Row>
      <Row value={`${fmt(r.cx, 1)} × ${fmt(r.cz, 1)} m`}>Gerçek göz</Row>
      <Row value={`${fmt(r.len, 0)} m`}>Toplam iletken boyu</Row>
      <Note>Seviye küçüldükçe gözler sıklaşır; iletken boyu ve maliyet yükselir. Çatıdaki metal parçalar kafese kısa ve kalın iletkenle bağlanır.</Note>
    </>
  );
}

function InisC() {
  const s = useLp(), r = down({ cls: s.cls, km: s.km, l: s.l, L: 14, W: 9 });
  return (
    <>
      <H>İniş İletkenleri</H>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3"><Lpl /><SelectField label="Aradaki malzeme $k_m$" value={s.km} onChange={(v) => s.set({ km: +v })} options={[[1, 'Hava (1)'], [0.5, 'Beton, tuğla (0,5)']]} /></div>
        <SliderField label="İletken uzunluğu $l$" value={s.l} min={1} max={40} unit="m" onChange={(l) => s.set({ l })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.P, 0)} m`}>Yapı çevresi</Row>
      <Row value={`${r.n} adet`}>En az iniş iletkeni sayısı</Row>
      <Row value={`${fmt(r.spacing, 1)} m`}>İletkenler arası aralık</Row>
      <Row value={`${r.ki} · ${r.kc}`}>{'$k_i$ · $k_c$'}</Row>
      <Row ok={r.s < 1.5} warn={r.s >= 1.5} value={`${fmt(r.s, 2)} m`}>{'Ayırma mesafesi $s$'}</Row>
      <Note>İletken sayısı arttıkça $k_c$ azalır: akım paylaşılır, ayırma mesafesi küçülür. Gerekli mesafe sağlanamıyorsa ilgili metale doğrudan bağlantı yapılır.</Note>
    </>
  );
}

function ToprakC() {
  const s = useLp(), r = earth({ rho: s.rho, Lr: s.Lr, n: s.n, I: s.Ie });
  return (
    <>
      <H>Toprak ve Elektrot</H>
      <div className="grid gap-3">
        <SelectField label="Toprak türü" value={s.rho} onChange={(v) => s.set({ rho: +v })} options={[[30, 'Bataklık, 30 Ωm'], [100, 'Tınlı toprak, 100 Ωm'], [300, 'Kum, çakıl, 300 Ωm'], [1000, 'Kayalık, 1000 Ωm']]} />
        <SliderField label="Çubuk boyu $L$" value={s.Lr} min={1} max={9} step={0.5} unit="m" onChange={(Lr) => s.set({ Lr })} />
        <SliderField label="Çubuk sayısı" value={s.n} min={1} max={4} unit="adet" onChange={(n) => s.set({ n })} />
        <SliderField label="Yıldırım akımı $I$" value={s.Ie} min={3} max={200} unit="kA" onChange={(Ie) => s.set({ Ie })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.R1, 1)} Ω`}>Tek çubuk</Row>
      <Row ok={r.R <= 10} warn={r.R > 10 && r.R <= 30} value={`${fmt(r.R, 1)} Ω`}>{'Toplam direnç $R$ (hedef ≤ 10 Ω)'}</Row>
      <Row value={`${fmt(r.U, 0)} kV`}>Toprak potansiyeli $U$</Row>
      <Row ok={r.step < 5000} warn={r.step >= 5000} value={`${fmt(r.step / 1000, 1)} kV`}>1 m ile 2 m arası adım gerilimi</Row>
      <Note>{'Çubuklar birbirine yakınsa etkileşir: verim $\\eta < 1$ alınır. Adım gerilimi, tek elektrot ve homojen toprak varsayımıyla $V(r) = I\\rho / 2\\pi r$ farkından bulunur; gerçek düzende halka iletken bu farkı azaltır. Tasarım değerleri yerinde ölçümle doğrulanır.'}</Note>
    </>
  );
}

function SpdC() {
  const s = useLp(), r = spd({ cls: s.cls, cat: s.cat, Up: s.Up });
  return (
    <>
      <H>Cihaz ve SPD</H>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <Lpl />
          <SelectField label="Cihaz dayanımı $U_w$" value={s.cat} onChange={(v) => s.set({ cat: +v })} options={[[4, 'Şebeke girişi, 6 kV'], [3, 'Dağıtım, 4 kV'], [2, 'Cihaz, 2,5 kV'], [1, 'Hassas cihaz, 1,5 kV']]} />
        </div>
        <SliderField label="SPD koruma seviyesi $U_p$" value={s.Up} min={0.5} max={6} step={0.1} unit="kV" onChange={(Up) => s.set({ Up })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.Uw, 1)} kV`}>Cihazın dayanımı $U_w$</Row>
      <Row value={`${fmt(r.lim, 1)} kV`}>{'İzin verilen $U_p \\le 0{,}8\\, U_w$'}</Row>
      <Row ok={r.ok} value={r.ok ? 'Yeterli' : 'Yetersiz'}>Seçilen SPD</Row>
      <Row value={`${fmt(r.Iimp, 1)} kA`}>{'Ana pano $I_{imp}$ (4 iletken)'}</Row>
      <Note>Ana pano, dağıtım panosu ve priz SPD’leri birlikte çalışır; her kademe kalan darbeyi küçültür. Bağlantı kabloları kısa tutulmazsa bu koruma yok olur. Modeldeki turuncu darbeyi izleyin.</Note>
    </>
  );
}

function SenaryoC() {
  const s = useLp(), c = cone({ cls: s.cls, h: s.senH }), d = down({ cls: s.cls, km: s.km, l: 10, L: 12, W: 8 });
  return (
    <>
      <H>Koruma Varsayımları</H>
      <div className="grid gap-3">
        <Lpl />
        <SliderField label="Çubuk yüksekliği $h$" value={s.senH} min={1} max={20} step={0.5} unit="m" onChange={(senH) => s.set({ senH })} />
      </div>
      <H>Senaryoyu Okuyun</H>
      <Row ok={false} value="Hayır">Tek paratoner her şeyi korur mu?</Row>
      <Row value={`${fmt(c.R, 0)} m`}>Küre yarıçapı $R$</Row>
      <Row ok={c.ok} value={c.ok ? 'Geçerli' : '$h > R$'}>Koni yöntemi</Row>
      <Row value={`${fmt(c.r0, 1)} m`}>{fmt(s.senH, 1)} m çubukla koruma yarıçapı $r_0$</Row>
      <Row value={`${fmt(c.alpha, 0)}°`}>Koruma açısı $\\alpha$</Row>
      <Row value={`${fmt(d.s, 2)} m`}>{'Gerekli ayırma mesafesi $s$'}</Row>
      <Row warn value="Zorunlu">Hassas elektronik için SPD</Row>
      <Row value="Evet">Yıldırım başka yere düşebilir mi?</Row>
      <Note>Küre hesabı yalnızca koruma hacmini verir; hacmin dışı korunmaz. Paneldeki çubuk boyu varsayımsaldır; modeldeki çubuklar sahneyi okunabilir kılmak için temsilidir. Hassas elektronik için yakalama ucu, iniş iletkeni ve topraklama yanında kademeli SPD ve eşpotansiyel bağlama gerekir. Duvar çubuğu çatı kotunun altında kalırsa koruma alanı yetersiz kalır. Ayrıntılı yanıtlar anlatım panelindedir.</Note>
    </>
  );
}

function SeviyeC() {
  const s = useLp(), r = risk({ L: s.L, W: s.W, H: s.H, Ng: s.Ng, Cd: s.Cd, cls: s.cls }), P = (1 - Math.exp(-r.miss * s.yrs)) * 100;
  return (
    <>
      <H>Seviye ve Ömür</H>
      <div className="grid gap-3">
        <Lpl />
        <SliderField label="Yapının ömrü $T$" value={s.yrs} min={5} max={80} unit="yıl" onChange={(yrs) => s.set({ yrs })} />
        <SliderField label="Yıldırım yoğunluğu $N_g$" value={s.Ng} min={0.5} max={12} step={0.5} unit="/km²·yıl" onChange={(Ng) => s.set({ Ng })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`%${fmt(CLS[s.cls].E * 100, 0)}`}>Yakalama verimi $E$</Row>
      <Row value={`${CLS[s.cls].imin}-${CLS[s.cls].imax} kA`}>Tasarım akım aralığı</Row>
      <Row value={`${fmt(r.miss, 5)} /yıl`}>{'Yakalanamayan $N_D (1 - E)$'}</Row>
      <Row ok={P < 5} warn={P >= 5 && P < 20} value={`%${fmt(P, 1)}`}>Ömürde en az bir korumasız çarpma</Row>
      <Note>Bu, doğrudan çarpma için bir ön değerlendirmedir. Yapı boyutları ve çevre katsayısı “Risk” dersindeki değerlerden alınır. Kesin karar risk analizi ve yönetmelik şartı ile verilir.</Note>
    </>
  );
}

function BakimC() {
  return (
    <>
      <H>Muayene Takvimi</H>
      <Row value="Kuruluşta">İlk (kabul) muayenesi</Row>
      <Row value="Yılda 1 görsel">Seviye I ve II</Row>
      <Row value="2 yılda 1 görsel">Seviye III ve IV</Row>
      <Row value="Sistem değişince">Ölçümlü muayene</Row>
      <Row ok value="≤ 10 Ω">Topraklama direnci hedefi</Row>
      <Note>{'Aralıklar yönetmelik ve ilgili standarda göre kesinleşir; kritik tesislerde daha sık yapılır. Yıldırım düştükten ya da çatıya metal eklendikten sonra muayene tekrarlanır.'}</Note>
    </>
  );
}

const CALC = { seviye: SeviyeC, bakim: BakimC, cak: Cak, risk: RiskC, uc: UcC, kure: KureC, aci: AciC, kafes: KafesC, inis: InisC, toprak: ToprakC, spd: SpdC, senaryo: SenaryoC };

const STUDIO = new Color('#161c22');
function Scene({ controlsRef, lesson }) {
  const s = useLp(), Model = MODELS[lesson.k];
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
          {/* Sis, en uzak kamera mesafesinin ötesinde bitmeli: yoksa uzaklaşınca model kaybolur. */}
          <fog attach="fog" args={['#161c22', ...(lesson.fog ?? [60, 240])]} />
          {/* Kesit dersinde (toprak) saydam zemin düzlemi modelle çakışmasın diye eklenmez. */}
          {!lesson.under && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} receiveShadow>
              <planeGeometry args={[400, 400]} />
              <meshStandardMaterial color="#4a545c" roughness={0.9} polygonOffset polygonOffsetFactor={4} polygonOffsetUnits={4} />
            </mesh>
          )}
        </>
      )}
      <Model key={lesson.k} />
    </>
  );
}

export default function ParatonerClient() {
  const controls = useRef(null);
  const s = useLp();
  const q = useSettings((x) => x.quality), sound = useSettings((x) => x.sound);
  const [clean] = useState(() => new URLSearchParams(window.location.search).has('shot'));
  useEffect(() => {
    const p = new URLSearchParams(window.location.search), i = LESSONS.findIndex((l) => l.k === p.get('ders'));
    if (i > 0) useLp.getState().go(i);
    useLp.setState({ labels: !clean, side: window.innerWidth >= 768, xray: p.has('ic') });
  }, [clean]);
  const lesson = LESSONS[s.i], Calc = CALC[lesson.calc];
  const go = (i) => { s.go(i); const n = LESSONS.length; window.history.replaceState(null, '', `?ders=${LESSONS[((i % n) + n) % n].k}`); };
  const shot = () => {
    const a = document.createElement('a');
    a.download = `paratoner-${lesson.k}.png`; a.href = document.querySelector('canvas').toDataURL('image/png'); a.click();
  };
  return (
    <Shell>
      <Stage controlsRef={controls} camera={LESSONS[0].cam.pos} studio={!lesson.out} reach={120} far={600}>
        <Scene controlsRef={controls} lesson={lesson} />
      </Stage>
      {!clean && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <Panel className="pointer-events-auto absolute left-3 top-3 w-60 p-2 max-md:w-auto max-md:max-w-[calc(100%-8rem)]">
            <h1 className="px-2 py-1.5 text-sm font-bold text-white">Paratoner Rehberi</h1>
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
              {lesson.xr && <Icon label="Röntgen: içini göster" active={s.xray} onClick={() => s.toggle('xray')} wide><span className="flex items-center gap-1.5 text-sm font-semibold"><ScanEye size={18} /><span className="max-md:hidden">İçini Göster</span></span></Icon>}
              <Icon label="Etiketler" active={s.labels} onClick={() => s.toggle('labels')}><Tag size={18} /></Icon>
              <Icon label="Kamerayı sıfırla" onClick={() => s.set({ nonce: s.nonce + 1 })}><Maximize2 size={18} /></Icon>
              <Icon label={s.side ? 'Anlatımı gizle' : 'Anlatımı göster'} active={s.side} onClick={() => s.toggle('side')}>{s.side ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}</Icon>
              <Icon label={`Ses ${sound ? 'açık' : 'kapalı'}`} active={sound} onClick={() => useSettings.getState().toggleSound()}>{sound ? <Volume2 size={18} /> : <VolumeX size={18} />}</Icon>
              <Icon label={`Kalite: ${QUALITY[q].label} (değiştirmek için tıklayın)`} onClick={() => useSettings.getState().cycleQuality()} wide><span className="flex items-center gap-1.5 text-sm font-semibold"><Gauge size={18} /><span className="max-md:hidden">{QUALITY[q].label}</span></span></Icon>
              <Icon label="Ekran görüntüsü" onClick={shot}><Camera size={18} /></Icon>
            </Panel>
          </div>
          {s.hint && <Panel className="absolute bottom-20 left-3 px-3 py-1.5 text-xs font-semibold max-md:hidden">{s.hint}</Panel>}
        </div>
      )}
    </Shell>
  );
}
