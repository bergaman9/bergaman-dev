'use client';
import { GuideConfig, H, Note, Row, SelectField, SliderField, useGuide } from '../rehber/GuidedViewer';
import { LESSONS, PARTS, SECTIONS, calcAkim, calcGerilim, calcIsil, calcKilif, cableProps, fmt } from './data';
import { MODELS } from './scenes';

const S_OPTS = SECTIONS.map((s) => [s, `1×${s} mm²`]);
const Section = () => { const { v, set } = useGuide(); return <SelectField label="Kablo kesiti $S$" value={v.S} onChange={(S) => set({ S: +S })} options={S_OPTS} />; };

function YapiC() {
  const { v } = useGuide();
  const p = cableProps(v.S);
  return (
    <>
      <H>Kesit Seçin</H>
      <Section />
      <H>Kablo Değerleri (temsili)</H>
      <Row value={`${fmt(p.R, 3)} Ω/km`}>{'İletken direnci $R$ (90 °C)'}</Row>
      <Row value={`${fmt(p.X, 2)} Ω/km`}>{'Reaktans $X$'}</Row>
      <Row value={`${fmt(p.Iz, 0)} A`}>{'Tablodaki akım taşıma $I_{tablo}$'}</Row>
      <Row value={`${fmt(p.C, 2)} µF/km`}>Kapasite $C$</Row>
      <Note>Değerler 1× bakır XLPE OG kablosu için tipik katalog mertebeleridir; üreticiye ve gerilim sınıfına göre değişir. Seçimde üreticinin güncel katalog değerleri esastır.</Note>
    </>
  );
}

function AkisC() {
  const { v, set } = useGuide();
  const r = calcAkim(v);
  return (
    <>
      <H>Kablo ve Ortam</H>
      <div className="grid gap-3">
        <Section />
        <SliderField label="Yük akımı $I_b$" value={v.Ib} min={50} max={800} step={10} unit="A" onChange={(Ib) => set({ Ib })} />
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Toprak sıcaklığı" value={v.soilT} onChange={(soilT) => set({ soilT: +soilT })} options={[[10, '10 °C'], [15, '15 °C'], [20, '20 °C'], [25, '25 °C'], [30, '30 °C'], [35, '35 °C'], [40, '40 °C']]} />
          <SelectField label="Isı özdirenci" value={v.soilRho} onChange={(soilRho) => set({ soilRho: +soilRho })} options={[[0.7, '0,7 K·m/W'], [1, '1,0 K·m/W'], [1.5, '1,5 K·m/W'], [2, '2,0 K·m/W'], [3, '3,0 K·m/W']]} />
          <SelectField label="Gömme derinliği" value={v.depth} onChange={(depth) => set({ depth: +depth })} options={[[0.5, '0,5 m'], [0.7, '0,7 m'], [1, '1,0 m'], [1.2, '1,2 m'], [1.5, '1,5 m']]} />
          <SelectField label="Yan yana kablo" value={v.group} onChange={(group) => set({ group: +group })} options={[[1, '1'], [2, '2'], [3, '3'], [4, '4'], [6, '6']]} />
        </div>
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.base, 0)} A`}>Tablo değeri (standart koşul)</Row>
      <Row value={`${fmt(r.k, 2)}`}>Toplam düzeltme katsayısı</Row>
      <Row value={`${fmt(r.Iz, 0)} A`}>Düzeltilmiş taşıma $I_z$</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Uygun' : 'Kesit yetmez'}>{'$I_b \\le I_z$'}</Row>
      <Note>Standart koşullar: 20 °C toprak, 1 K·m/W özdirenç, 0,7 m derinlik, tek kablo. Paralel kablo kullanılıyorsa her kabloya düşen akım ayrı hesaplanır; nötr ve ekran akımı ayrıca denetlenir.</Note>
    </>
  );
}

function GerilimC() {
  const { v, set } = useGuide();
  const r = calcGerilim(v);
  return (
    <>
      <H>Hat ve Yük</H>
      <div className="grid gap-3">
        <Section />
        <SliderField label="Yük akımı $I_b$" value={v.Ib} min={50} max={700} step={10} unit="A" onChange={(Ib) => set({ Ib })} />
        <SliderField label="Hat boyu $L$" value={v.Lkm} min={0.2} max={10} step={0.2} unit="km" onChange={(Lkm) => set({ Lkm })} />
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Güç katsayısı" value={v.cosphi} onChange={(cosphi) => set({ cosphi: +cosphi })} options={[[1, '1,00'], [0.95, '0,95'], [0.9, '0,90'], [0.85, '0,85']]} />
          <SelectField label="Anma gerilimi $U_n$" value={v.Un} onChange={(Un) => set({ Un: +Un })} options={[[6300, '6,3 kV'], [10500, '10,5 kV'], [15800, '15,8 kV'], [33000, '33 kV'], [34500, '34,5 kV']]} />
        </div>
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.R, 3)} Ω/km`}>Birim direnç $R$</Row>
      <Row value={`${fmt(r.X, 2)} Ω/km`}>Birim reaktans $X$</Row>
      <Row value={`${fmt(r.dU, 0)} V`}>{'Gerilim düşümü $\\Delta U$'}</Row>
      <Row ok={r.ok} warn={!r.ok} value={`%${fmt(r.pct, 2)}`}>Yüzde düşüm (hedef ≤ %1,5)</Row>
      <Row ok={r.ok} value={r.ok ? 'Uygun' : 'Kesit büyütülmeli'}>{'Değerlendirme'}</Row>
      <Note>Hedef yüzde, şebeke işletme kıstasına göre değişir. Reaktans kesitle fazla değişmediğinden çok uzun hatlarda kesit büyütmenin kazancı azalır; paralel kablo ya da kompanzasyon daha etkilidir.</Note>
    </>
  );
}

function IsilC() {
  const { v, set } = useGuide();
  const r = calcIsil(v);
  return (
    <>
      <H>Arıza ve Kesit</H>
      <div className="grid gap-3">
        <Section />
        <SliderField label="Kısa devre akımı $I_k$" value={v.Ik} min={1} max={40} step={0.5} unit="kA" onChange={(Ik) => set({ Ik })} />
        <SliderField label="Arıza süresi $t$" value={v.t} min={0.1} max={3} step={0.1} unit="sn" onChange={(t) => set({ t })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.req, 0)} mm²`}>{'Gerekli kesit $S_{min} = \\sqrt{I^2 t}/k$'}</Row>
      <Row value={`${fmt(r.tmax, 2)} sn`}>Bu kesitle en uzun arıza süresi</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Isıl olarak uygun' : 'Yetersiz kesit'}>Değerlendirme</Row>
      <Note>Katsayı $k$ bakır–XLPE için 143 A·√s/mm² alındı (90 °C’den 250 °C’ye). Alüminyum iletkende $k$ daha düşüktür ve kesit ona göre büyür. Ekranın kısa devre dayanımı ayrıca üretici tablosundan doğrulanır.</Note>
    </>
  );
}

function KilifC() {
  const { v, set } = useGuide();
  const r = calcKilif(v);
  return (
    <>
      <H>Hat ve Ekran Bağlantısı</H>
      <div className="grid gap-3">
        <Section />
        <SliderField label="Hat boyu $L$" value={v.Lkm} min={0.2} max={10} step={0.2} unit="km" onChange={(Lkm) => set({ Lkm })} />
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Anma gerilimi $U_n$" value={v.Un} onChange={(Un) => set({ Un: +Un })} options={[[10500, '10,5 kV'], [15800, '15,8 kV'], [33000, '33 kV'], [34500, '34,5 kV']]} />
          <SelectField label="Frekans" value={v.freq} onChange={(freq) => set({ freq: +freq })} options={[[50, '50 Hz'], [60, '60 Hz']]} />
        </div>
        <SelectField label="Metal ekran topraklama" value={v.bond} onChange={(bond) => set({ bond })} options={[['one', 'Tek uç (SEB)'], ['both', 'Çift uç (BEB)']]} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.C, 2)} µF/km`}>Kablo kapasitesi $C$</Row>
      <Row value={`${fmt(r.Ic, 1)} A`}>{'Şarj akımı $I_c = 2\\pi f C U_0 L$'}</Row>
      <Row value={`${fmt(r.Q, 1)} kVAr`}>Kapasitif reaktif güç</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Bağlantı uygun' : 'Kılıf gerilimi yüksek'}>{v.bond === 'both' ? 'Çift uç topraklama' : 'Tek uç topraklama'}</Row>
      <Note>Tek uç topraklamada kılıf gerilimi hat boyunca artar; belirli uzunluğun üstünde çift uç topraklama ya da ara geçişli özel bağlantı gerekir. Çift uçta ise ekranda dolaşım akımı oluşur ve kayıp getirir.</Note>
    </>
  );
}

const CALCS = { yapi: YapiC, akis: AkisC, gerilim: GerilimC, isil: IsilC, kilif: KilifC };

export default function OgKabloClient() {
  return (
    <GuideConfig
      title="OG Kablo Seçimi"
      lessons={LESSONS}
      parts={PARTS}
      models={MODELS}
      calcs={CALCS}
      defaults={{ S: 95, Ib: 260, soilT: 25, soilRho: 1.5, depth: 0.7, group: 2, Lkm: 2.4, cosphi: 0.92, Un: 34500, Ik: 12, t: 0.5, freq: 50, bond: 'one' }}
    />
  );
}
