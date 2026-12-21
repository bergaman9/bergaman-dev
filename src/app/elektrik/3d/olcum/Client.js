'use client';
import { GuideConfig, H, Note, Row, SelectField, SliderField, useGuide } from '../rehber/GuidedViewer';
import { LESSONS, PARTS, calcDongu, calcDusum, calcRapor, calcRcdTest, calcWenner, fmt } from './data';
import { MODELS } from './scenes';

function WennerC() {
  const { v, set } = useGuide();
  const r = calcWenner(v);
  return (
    <>
      <H>Temiz / Tınlı Toprak</H>
      <div className="grid gap-3">
        <SliderField label="Çubuk aralığı $a$" value={v.aWen} min={1} max={20} step={0.5} unit="m" onChange={(aWen) => set({ aWen })} />
        <SliderField label="Ölçülen direnç $R$" value={v.Rw} min={0.5} max={100} step={0.5} unit="Ω" onChange={(Rw) => set({ Rw })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.rho, 0)} Ωm`}>{'Özdirenç $\\rho = 2\\pi a R$'}</Row>
      <Row value={`≈ ${fmt(r.depth, 1)} m`}>Temsil edilen derinlik</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.label}>Toprak sınıfı</Row>
      <Note>Gerçek ölçümde dört çubuk da düz bir hatta ve eşit aralıkla çakılır. Aralık büyüdükçe sonuç daha derin katmanları yansıtır; yüzeydeki kuru tabaka sonucu yanıltmasın diye ölçümler birkaç aralıkta tekrarlanır.</Note>
    </>
  );
}

function DusumC() {
  const { v, set } = useGuide();
  const r = calcDusum({ sPos: v.sPos, Rtrue: v.Rtrue });
  return (
    <>
      <H>Gerilim Çubuğu Konumu</H>
      <div className="grid gap-3">
        <SliderField label="Konum (E→C mesafesinin oranı)" value={v.sPos} min={0.2} max={0.95} step={0.02} unit="×D" onChange={(sPos) => set({ sPos })} />
        <SliderField label="Gerçek elektrot direnci" value={v.Rtrue} min={0.5} max={10} step={0.1} unit="Ω" onChange={(Rtrue) => set({ Rtrue })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.Rm, 2)} Ω`}>Cihazın okuduğu değer</Row>
      <Row ok={r.ok} warn={!r.ok} value={`%${fmt(r.err, 0)}`}>Yanılgı (hedef ≈ %0)</Row>
      <Row ok={r.ok} value={r.ok ? 'Düz bölgede' : 'Düz bölge dışında'}>Konum değerlendirmesi</Row>
      <Note>Eğri şematiktir; gerçek düz bölge toprak yapısına ve elektrot boyuna göre değişir. Okumanın ±%2 değiştiği bölge düz bölge kabul edilir ve gerilim çubuğu oraya taşınır.</Note>
    </>
  );
}

function DonguC() {
  const { v, set } = useGuide();
  const r = calcDongu(v);
  return (
    <>
      <H>Çevrim Bileşenleri</H>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Anma gerilimi $U_0$" value={v.U0} onChange={(U0) => set({ U0: +U0 })} options={[[230, '230 V'], [400, '400 V']]} />
          <SelectField label="Çıkış sigortası" value={v.In} onChange={(In) => set({ In: +In })} options={[[10, 'C10'], [16, 'C16'], [20, 'C20'], [25, 'C25'], [32, 'C32']]} />
        </div>
        <SliderField label="Besleme empedansı $Z_e$" value={v.Ze} min={0.05} max={1} step={0.05} unit="Ω" onChange={(Ze) => set({ Ze })} />
        <SliderField label="Faz iletkeni direnci $R_1$" value={v.R1} min={0.05} max={2} step={0.05} unit="Ω" onChange={(R1) => set({ R1 })} />
        <SliderField label="Koruma iletkeni direnci $R_2$" value={v.R2} min={0.05} max={2} step={0.05} unit="Ω" onChange={(R2) => set({ R2 })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.Zs, 2)} Ω`}>{'Döngü empedansı $Z_s = Z_e + R_1 + R_2$'}</Row>
      <Row value={`${fmt(r.If, 0)} A`}>{'Arıza akımı $I_F = U_0 / Z_s$'}</Row>
      <Row value={`${fmt(r.Ia, 0)} A`}>{'Garanti açma $I_a$ (10 × In)'}</Row>
      <Row value={`≤ ${fmt(r.limit, 2)} Ω`}>İzin verilen en büyük $Z_s$</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Otomatik açar' : 'Açma gecikir'}>{'$Z_s \\le U_0 / I_a$'}</Row>
      <Note>Ölçüm prizde cihazla yapılır; sonuç sıcaklık ve kablo boyuyla değişir. Uzun linyede koşul sağlanmıyorsa kesit büyütülür ya da kaçak akım rölesi beslemesi kontrol edilir.</Note>
    </>
  );
}

function RcdC() {
  const { v, set } = useGuide();
  const r = calcRcdTest(v);
  return (
    <>
      <H>Test Ayarları</H>
      <div className="grid gap-3">
        <SelectField label="RCD anma akımı $I_{\\Delta n}$" value={v.Idn} onChange={(Idn) => set({ Idn: +Idn })} options={[[10, '10 mA'], [30, '30 mA'], [100, '100 mA'], [300, '300 mA']]} />
        <SliderField label="1× IΔn açma süresi" value={v.t1} min={5} max={300} step={1} unit="ms" onChange={(t1) => set({ t1 })} />
        <SliderField label="5× IΔn açma süresi" value={v.t5} min={5} max={80} step={1} unit="ms" onChange={(t5) => set({ t5 })} />
        <SliderField label="0,5× IΔn kaçak (açmamalı)" value={v.halfLeak} min={0} max={100} step={1} unit="mA" onChange={(halfLeak) => set({ halfLeak })} />
      </div>
      <H>Sonuçlar</H>
      <Row ok={r.passHalf} warn={!r.passHalf} value={`${fmt(v.halfLeak, 0)} mA < ${v.Idn} mA`}>0,5× IΔn testi</Row>
      <Row ok={r.pass1} warn={!r.pass1} value={`${fmt(v.t1, 0)} ms ≤ 300 ms`}>1× IΔn testi</Row>
      <Row ok={r.pass5} warn={!r.pass5} value={`${fmt(v.t5, 0)} ms ≤ 40 ms`}>5× IΔn testi</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'RCD uygun' : 'Test başarısız'}>Genel değerlendirme</Row>
      <Note>5 kat testi 30 mA ve üstü röleler için geçerlidir. Mekanik T düğmesi her ay basılmalıdır; cihazla test ise yılda bir ve tesis değişikliğinden sonra yapılır.</Note>
    </>
  );
}

function RaporC() {
  const { v, set } = useGuide();
  const r = calcRapor(v);
  return (
    <>
      <H>Elektrot Direnci</H>
      <div className="grid gap-3">
        <SliderField label="Ölçülen elektrot direnci $R_g$" value={v.RgMeas} min={0.5} max={30} step={0.5} unit="Ω" onChange={(RgMeas) => set({ RgMeas })} />
      </div>
      <H>Özet</H>
      <Row value={`${fmt(r.rho, 0)} Ωm`}>Toprak özdirenci (Wenner)</Row>
      <Row ok={r.rodOk} warn={!r.rodOk} value={`${String(v.RgMeas).replace('.', ',')} Ω`}>Elektrot direnci (hedef ≤ 10 Ω)</Row>
      <Row value={`${fmt(r.Zs, 2)} Ω · ${fmt(r.If, 0)} A`}>Döngü empedansı ve arıza akımı</Row>
      <Row ok={r.dOk} warn={!r.dOk} value={r.dOk ? 'Açma sağlanır' : 'Açma gecikir'}>Döngü değerlendirmesi</Row>
      <Row ok={r.rcdOk} warn={!r.rcdOk} value={r.rcdOk ? 'Tüm testler geçti' : 'Test başarısız'}>RCD testleri</Row>
      <Row ok={r.ok} warn={!r.ok} value={r.ok ? 'Kabul edilebilir' : 'İyileştirme gerekli'}>Rapor sonucu</Row>
      <Note>Buradaki değerler örnek ölçümlerdir; gerçek tutanakta cihaz seri numarası, tarih ve hava durumu da yazılır. Toprak direnci kuru dönemde ölçülmeli, kritik tesislerde mevsimsel tekrar edilmelidir.</Note>
    </>
  );
}

const CALCS = { wenner: WennerC, dusum: DusumC, dongu: DonguC, rcd: RcdC, rapor: RaporC };

export default function OlcumClient() {
  return (
    <GuideConfig
      title="Topraklama Ölçümü ve RCD"
      lessons={LESSONS}
      parts={PARTS}
      models={MODELS}
      calcs={CALCS}
      defaults={{ aWen: 5, Rw: 8, sPos: 0.62, Rtrue: 2, U0: 230, In: 16, Ze: 0.35, R1: 0.45, R2: 0.55, Idn: 30, t1: 22, t5: 15, halfLeak: 12, RgMeas: 8.5 }}
    />
  );
}
