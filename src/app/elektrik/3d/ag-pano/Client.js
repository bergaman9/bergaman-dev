'use client';
import { GuideConfig, H, Note, Row, SelectField, SliderField, useGuide } from '../rehber/GuidedViewer';
import { LESSONS, PARTS, calcCurve, calcIk, calcKaskad, calcKar, calcSelectivity, fmt } from './data';
import { MODELS } from './scenes';

const fmtT = (t) => (Number.isFinite(t) ? `${fmt(t, 2)} sn` : '—');

function IkC() {
  const { v, set } = useGuide();
  const r = calcIk(v);
  return (
    <>
      <H>Empedans ve Gerilim</H>
      <div className="grid gap-3">
        <SliderField label="Arıza noktasına empedans $Z_k$" value={v.Zk} min={0.005} max={0.15} step={0.005} unit="Ω" onChange={(Zk) => set({ Zk, ...calcIk({ ...v, Zk }) })} />
        <SelectField label="Gerilim katsayısı $c$" value={v.c} onChange={(c) => set({ c: +c })} options={[[1, '1,00'], [1.05, '1,05'], [1.1, '1,10']]} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.Ik, 1)} kA`}>{'Kısa devre akımı $I_k$'}</Row>
      <Row value={`${fmt(r.ip, 1)} kA`}>{'Tepe akım $i_p \\approx 2{,}1\\,I_k$'}</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Panoya uygun' : 'Yüksek: özel önlem'}>{'50 kA sınırı (tipik AG pano)'}</Row>
      <Note>Hesap, trafo ve kablo empedansını tek değerde toplar. Gerçek projede $Z_k$ bileşenleri (trafo, bara, kablo) ayrı ayrı toplanır ve en küçük arıza akımı için kablo sonu da ayrıca hesaplanır.</Note>
    </>
  );
}

function EgriC() {
  const { v, set } = useGuide();
  const r = calcCurve({ In: v.In, curve: v.curve, If: v.If });
  return (
    <>
      <H>Sigorta ve Arıza Akımı</H>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Eğri" value={v.curve} onChange={(curve) => set({ curve })} options={[['B', 'B (3–5)'], ['C', 'C (5–10)'], ['D', 'D (10–20)']]} />
          <SelectField label="Anma akımı $I_n$" value={v.In} onChange={(In) => set({ In: +In })} options={[[6, '6 A'], [10, '10 A'], [16, '16 A'], [20, '20 A'], [25, '25 A'], [32, '32 A'], [40, '40 A']]} />
        </div>
        <SliderField label="Arıza akımı $I_F$" value={v.If} min={50} max={10000} step={25} unit="A" onChange={(If) => set({ If })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${r.lo * v.In}–${r.hi * v.In} A`}>Manyetik açma aralığı</Row>
      <Row value={`${fmt(r.Ia, 0)} A`}>{'Garanti eşik $I_a = k\\,I_n$'}</Row>
      <Row ok={r.instant} warn={!r.instant} value={r.instant ? 'Anında (< 0,1 sn)' : r.M <= 1.13 ? 'Açmaz' : 'Termik gecikmeli'}>{'$I_F$ bölgesi'}</Row>
      <Row value={fmtT(r.t)}>Tahmini açma süresi</Row>
      <Note>Eğri çizgileri şematiktir; kesin süreler üreticinin t–I diyagramından okunur. Kabloyu korumak için kesicinizin açma süresi kısa devre dayanım süresini aşmamalıdır.</Note>
    </>
  );
}

function SecicilikC() {
  const { v, set } = useGuide();
  const r = calcSelectivity({ InUp: v.InUp, InDn: v.InDn, If: v.If });
  return (
    <>
      <H>Kesici Anma Akımları</H>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Ana kesici $I_{n,üst}$" value={v.InUp} onChange={(InUp) => set({ InUp: +InUp })} options={[[40, '40 A'], [50, '50 A'], [63, '63 A'], [80, '80 A'], [100, '100 A'], [125, '125 A'], [160, '160 A']]} />
          <SelectField label="Çıkış kesici $I_{n,alt}$" value={v.InDn} onChange={(InDn) => set({ InDn: +InDn })} options={[[10, '10 A'], [16, '16 A'], [20, '20 A'], [25, '25 A'], [32, '32 A'], [40, '40 A']]} />
        </div>
        <SliderField label="Çıkıştaki arıza akımı $I_F$" value={v.If} min={100} max={8000} step={50} unit="A" onChange={(If) => set({ If })} />
      </div>
      <H>Sonuçlar</H>
      <Row ok={r.okRatio} value={`×${fmt(r.ratio, 2)}`}>Akım oranı (hedef ≥ 1,6)</Row>
      <Row value={`${fmt(r.limit, 0)} A`}>Seçicilik sınırı (1,6 × In,alt)</Row>
      <Row ok={r.okCurrent} value={r.okCurrent ? 'Sınırın altında' : 'Sınırın üstünde'}>Arıza akımı</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Seçici' : 'Seçici değil'}>Değerlendirme</Row>
      <Note>Akım oranı tek başına yetmez; arıza akımı da seçicilik sınırının altında kalmalıdır. Sınırın üstünde üreticinin akım sınırlama tabloları ve ayarlı MCCB kullanılır.</Note>
    </>
  );
}

function KaskadC() {
  const { v, set } = useGuide();
  const r = calcKaskad({ Ik: v.Ik, limit: v.Klimit });
  return (
    <>
      <H>Bara Akımı ve Kombinasyon</H>
      <div className="grid gap-3">
        <SliderField label="Baradaki olası kısa devre $I_k$" value={v.Ik} min={3} max={50} step={0.5} unit="kA" onChange={(Ik) => set({ Ik })} />
        <SelectField label="Kombinasyonun koşullu dayanımı" value={v.Klimit} onChange={(Klimit) => set({ Klimit: +Klimit })} options={[[10, '10 kA'], [15, '15 kA'], [25, '25 kA'], [36, '36 kA'], [50, '50 kA']]} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(v.Klimit, 0)} kA`}>Test edilmiş kombinasyon sınırı</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Kaskad uygun' : 'Kombinasyon yetmez'}>Değerlendirme</Row>
      <Row value={`×${fmt(r.margin, 2)}`}>Dayanım payı</Row>
      <Note>Kaskad tabloları markaya ve kesici ailesine özeldir. Sınırlama, üst kesicinin kısa devreyi ilk yarım periyotta kesmesine dayanır; alt kesici tek başına bu akıma yetmez.</Note>
    </>
  );
}

function KarC() {
  const { v, set } = useGuide();
  const r = calcKar({ mainRm: v.mainRm, sub: v.sub, mainType: v.mainType });
  return (
    <>
      <H>KAR Seçimi</H>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Ana KAR akımı" value={v.mainRm} onChange={(mainRm) => set({ mainRm: +mainRm })} options={[[300, '300 mA'], [500, '500 mA'], [1000, '1000 mA']]} />
          <SelectField label="Ana KAR tipi" value={v.mainType} onChange={(mainType) => set({ mainType })} options={[['S', 'S (gecikmeli)'], ['AC', 'AC (ani)']]} />
        </div>
        <SelectField label="Çıkış KAR akımı" value={v.sub} onChange={(sub) => set({ sub: +sub })} options={[[10, '10 mA'], [30, '30 mA']]} />
      </div>
      <H>Sonuçlar</H>
      <Row ok={r.ok} warn={!r.ok} value={`×${fmt(r.ratio, 1)}`}>Akım oranı (hedef ≥ 3)</Row>
      <Row ok={v.mainType === 'S'} value={v.mainType === 'S' ? 'Gecikmeli (S)' : 'Ani açma'}>Ana cihaz tipi</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Seçici' : 'Birlikte açabilir'}>KAR seçiciliği</Row>
      <Note>Alt çıkışta 30 mA kaçak olduğunda yalnız o çıkışın KAR’ı açmalıdır. Ana cihazın gecikmeli (S) olması, alt cihaz açtıktan sonra onun da açmasını engeller.</Note>
    </>
  );
}

const CALCS = { ik: IkC, egri: EgriC, secicilik: SecicilikC, kaskad: KaskadC, kar: KarC };

export default function AgPanoClient() {
  return (
    <GuideConfig
      title="AG Pano Seçiciliği"
      lessons={LESSONS}
      parts={PARTS}
      models={MODELS}
      calcs={CALCS}
      defaults={{ Zk: 0.03, c: 1.05, Ik: 22.7, ip: 47.7, In: 16, curve: 'C', If: 2000, Ia: 160, InUp: 63, InDn: 16, Klimit: 25, mainRm: 300, mainType: 'S', sub: 30 }}
    />
  );
}
