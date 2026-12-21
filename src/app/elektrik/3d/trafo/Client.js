'use client';
import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color } from 'three';
import { Camera, ChevronLeft, ChevronRight, Gauge, Magnet, Maximize2, PanelRightClose, PanelRightOpen, ScanEye, Tag, Volume2, VolumeX } from 'lucide-react';
import Stage, { AnchorTracker, useCameraTo } from '../Stage';
import Shell from '../Shell';
import { Icon } from '../Dock';
import { Rich } from '../Tex';
import { HudButton, InfoCard, Panel, Row, SelectField, SliderField, Toast } from '../ui';
import { QUALITY, useSettings } from '../settings';
import { cn } from '../cn';
import { LESSONS, LINES, VIEWS, fmt, line, power, single, sizes, village } from './data';
import { useTrafo } from './store';
import { MODELS as BASE } from './models';
import { Kosk } from './kosk';
import { Hat, Sectioner } from './sebeke';

const MODELS = { ...BASE, kosk: Kosk, hat: Hat, kesici: Sectioner };

const H = ({ children }) => <h3 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-[#e8c547]">{children}</h3>;
const Note = ({ children }) => <p className="mt-3 text-xs leading-relaxed text-gray-400"><Rich>{children}</Rich></p>;

function Single() {
  const s = useTrafo(), r = single(s), sat = r.B > 1.6;
  return (
    <>
      <H>Sarım Sayısıyla Oyna</H>
      <div className="grid gap-3">
        <SliderField label="Primer gerilimi $U_1$" value={s.V1} min={12} max={400} unit="V" onChange={(V1) => s.set({ V1 })} />
        <SliderField label="Primer sarım $N_1$" value={s.N1} min={120} max={1200} step={10} unit="sarım" onChange={(N1) => s.set({ N1 })} />
        <SliderField label="Sekonder sarım $N_2$" value={s.N2} min={30} max={1200} step={2} unit="sarım" onChange={(N2) => s.set({ N2 })} />
        <SliderField label="Yük gücü" value={s.P} min={5} max={200} step={5} unit="W" onChange={(P) => s.set({ P })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(s.N1 / s.N2, 2)} : 1`}>Dönüştürme oranı $N_1 / N_2$</Row>
      <Row value={`${fmt(r.V2)} V`}>Sekonder gerilimi $U_2$</Row>
      <Row value={`${fmt(r.I1, 2)} A`}>Primer akımı $I_1$</Row>
      <Row value={`${fmt(r.I2, 2)} A`}>Sekonder akımı $I_2$</Row>
      <Row value={s.N2 === s.N1 ? 'Yalıtım (1:1)' : s.N2 < s.N1 ? 'Düşürücü' : 'Yükseltici'}>Trafo türü</Row>
      <Row ok={!sat} value={`${fmt(r.B, 2)} T`}>{sat ? 'Çekirdek doyar' : 'Akı yoğunluğu (sınır 1,6 T)'}</Row>
      <Note>{'Kayıpsız ideal trafo. Akı yoğunluğu $$B = \\dfrac{U_1}{4{,}44 \\cdot f \\cdot N_1 \\cdot A}$$ bağıntısıyla, $f = 50$ Hz ve $A = 12$ cm² çekirdek için hesaplanır. Primer sarımı azaltırsanız çekirdek doyar ve trafo aşırı akım çeker.'}</Note>
    </>
  );
}

function Group() {
  const s = useTrafo(), v2 = 400 / Math.sqrt(3), k = (s.U1 * 1000) / v2;
  return (
    <>
      <H>Dyn11 Ne Demek?</H>
      <Row value="OG sargısı üçgen">D</Row>
      <Row value="AG sargısı yıldız">y</Row>
      <Row value="Nötr dışarı çıkar">n</Row>
      <Row value="AG, OG’den 30° ileride">11</Row>
      <div className="mt-4"><SelectField label="OG gerilimi" value={s.U1} onChange={(v) => s.set({ U1: +v })} options={[[34.5, '34,5 kV'], [33, '33 kV'], [15.8, '15,8 kV'], [10.5, '10,5 kV']]} /></div>
      <H>Bir Fazın Sarımları</H>
      <Row value={`${fmt(s.U1 * 1000, 0)} V`}>OG sargısı (üçgen: hat gerilimi)</Row>
      <Row value={`${fmt(v2, 0)} V`}>AG sargısı (yıldız: $400 / \sqrt{3}$)</Row>
      <Row value={`${fmt(k, 1)} : 1`}>Sarım oranı</Row>
      <Row value={`${fmt(20 * k, 0)} sarım`}>AG 20 sarımsa OG</Row>
      <Note>Saat benzetmesi: OG gerilimi 12’yi gösterirken AG gerilimi 11’i gösterir. Paralel çalışacak trafoların bağlantı grubu aynı olmalıdır.</Note>
    </>
  );
}

function Power({ dry }) {
  const s = useTrafo(), r = power(s, dry);
  return (
    <>
      <H>Güç ve Kayıplar</H>
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Anma gücü" value={r.size} onChange={(v) => s.set({ S: +v })} options={sizes(dry).map((v) => [v, `${v} kVA`])} />
          <SelectField label="OG gerilimi" value={s.U1} onChange={(v) => s.set({ U1: +v })} options={[[34.5, '34,5 kV'], [33, '33 kV'], [15.8, '15,8 kV'], [10.5, '10,5 kV']]} />
        </div>
        <SliderField label="Yüklenme" value={s.load} min={5} max={120} unit="%" onChange={(load) => s.set({ load })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.I1)} A`}>{'OG anma akımı $I_{n,OG}$'}</Row>
      <Row value={`${fmt(r.I2, 0)} A`}>{'AG anma akımı $I_{n,AG}$'}</Row>
      <Row value={`${fmt(r.Ik)} kA`}>AG kısa devre akımı ($u_k$ %{r.uk})</Row>
      <Row ok={s.load <= 80} warn={s.load > 80 && s.load <= 100} value={s.load <= 80 ? 'Uygun' : s.load <= 100 ? 'Sınırda' : 'Aşırı yük'}>Yüklenme durumu</Row>
      <Row value={`${fmt(r.P0, 0)} W`}>Boşta kayıp $P_0$ (sürekli)</Row>
      <Row value={`${fmt(r.loss, 0)} W`}>Bu yükte toplam kayıp</Row>
      <Row value={`%${fmt(r.eff, 2)}`}>Verim ($\cos\varphi = 1$)</Row>
      <Row value={`%${fmt(r.best, 0)} yükte`}>En yüksek verim</Row>
      <Row value={`${fmt(r.day)} kWh`}>Günlük kayıp enerji</Row>
      <Note>Kayıplar, AB Ekotasarım Kademe 2 üst sınırlarıdır ($U_m \le 24$ kV); 36 kV sınıfında bir miktar yüksektir. Kısa devre akımı $I_k = I_n / u_k$ ile, sonsuz güçlü şebeke varsayılarak bulunur. Seçimde üreticinin etiket değerleri esastır.</Note>
    </>
  );
}

function Village() {
  const s = useTrafo(), r = village(s);
  return (
    <>
      <H>Kaç Ev Besler?</H>
      <div className="grid gap-3">
        <SliderField label="Ev sayısı" value={s.homes} min={5} max={300} step={5} unit="ev" onChange={(homes) => s.set({ homes })} />
        <SliderField label="Ev başına eş zamanlı güç" value={s.kw} min={1} max={6} step={0.5} unit="kW" onChange={(kw) => s.set({ kw })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.kva, 0)} kVA`}>{'Toplam güç ($\\cos\\varphi = 0{,}95$)'}</Row>
      <Row value={`${fmt(r.I, 0)} A`}>400 V’ta faz akımı</Row>
      <Row ok={!!r.pick} value={r.pick ? `${r.pick} kVA` : '1600 kVA üstü'}>Seçilen trafo</Row>
      {r.pick && <Row value={`%${fmt(r.use, 0)}`}>Yüklenme</Row>}
      {r.pick > 400 && <Row ok={false} value="Bina veya köşk tipi">Direk için çok ağır</Row>}
      <Note>Ev başına güç bir varsayımdır: bütün evler aynı anda tam güç çekmez. Trafo en fazla %80 yüklenecek biçimde seçilir. Gerçek projede dağıtım şirketinin talep ölçütleri kullanılır.</Note>
    </>
  );
}

function CT() {
  const s = useTrafo(), I2 = (s.I1 * 5) / s.ct, over = s.I1 > s.ct * 1.2;
  return (
    <>
      <H>Ölçü Oranı</H>
      <div className="grid gap-3">
        <SelectField label="Akım trafosu" value={s.ct} onChange={(v) => s.set({ ct: +v })} options={[100, 150, 200, 300, 400].map((v) => [v, `${v}/5 A`])} />
        <SliderField label="Bara akımı" value={s.I1} min={0} max={480} step={5} unit="A" onChange={(I1) => s.set({ I1 })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${s.ct / 5}`}>Çarpan (ve sekonder sarım)</Row>
      <Row value={`${fmt(I2, 2)} A`}>Sekonder akımı $I_2$</Row>
      <Row ok={!over} value={over ? 'Aşıldı' : 'İçinde'}>Ölçme aralığı (en çok %120)</Row>
      <Note>Sayaçta okunan enerji bu çarpanla çarpılarak gerçek tüketim bulunur.</Note>
    </>
  );
}
function Line() {
  const s = useTrafo(), r = line({ P: s.lineP, L: s.lineL, type: s.lineT, U1: s.U1 * 1 });
  return (
    <>
      <H>Hat Seçimi</H>
      <div className="grid gap-3">
        <SelectField label="Hat türü" value={s.lineT} onChange={(v) => s.set({ lineT: v })} options={Object.entries(LINES).map(([k, v]) => [k, v.t])} />
        <SliderField label="İletilen güç $P$" value={s.lineP} min={1} max={25} step={0.5} unit="MW" onChange={(lineP) => s.set({ lineP })} />
        <SliderField label="Uzunluk $L$" value={s.lineL} min={1} max={40} unit="km" onChange={(lineL) => s.set({ lineL })} />
      </div>
      <H>Sonuçlar</H>
      <Row value={`${fmt(r.I, 0)} A`}>Hat akımı $I$</Row>
      <Row ok={r.use <= 100} value={`%${fmt(r.use, 0)}`}>Taşıma akımına oranı</Row>
      <Row ok={r.dU <= 5} warn={r.dU > 5 && r.dU <= 8} value={`%${fmt(r.dU, 2)}`}>{'Gerilim düşümü $\\Delta U$'}</Row>
      <Row value={`${fmt(r.loss, 0)} kW`}>Hat kayıpları</Row>
      <Note>{'Tipik hat sabitleri ve $\\cos\\varphi = 0{,}95$ ile yaklaşık hesap. Uzun yeraltı kablolarında kapasitif akım ayrıca hesaba katılır. Gerçek tasarımda iletken üreticisi ve işletme koşulları esastır.'}</Note>
    </>
  );
}

function Switch() {
  const s = useTrafo(), r = power(s, false), ikOg = r.I1 / (r.uk / 100);
  const live = s.iso && s.cb, safe = !s.cb && !s.iso && s.es;
  return (
    <>
      <H>Şalteri Çalıştırın</H>
      <div className="grid grid-cols-2 gap-2">
        <HudButton active={s.cb} onClick={s.toggleCb}>Kesici: {s.cb ? 'Kapalı' : 'Açık'}</HudButton>
        <HudButton active={s.iso} onClick={s.toggleIso}>Ayırıcı: {s.iso ? 'Kapalı' : 'Açık'}</HudButton>
        <HudButton active={s.es} onClick={s.toggleEs}>Topraklama: {s.es ? 'Kapalı' : 'Açık'}</HudButton>
        <HudButton onClick={s.makeFault}>Arıza oluştur</HudButton>
      </div>
      <button type="button" onClick={s.resetSwitch} className="mt-2 text-xs font-semibold text-[#e8c547] underline-offset-2 hover:underline">Sıfırla</button>
      <H>Durum</H>
      <Row ok={live} warn={!live && s.tripped} value={live ? 'Enerjili' : s.tripped ? 'Röle attı' : 'Enerjisiz'}>Trafo</Row>
      <Row ok={safe} warn={!safe} value={safe ? 'Güvenli' : 'Bakıma uygun değil'}>Bakım için</Row>
      {live && <Row value={`${fmt(r.I1)} A`}>Hat akımı (OG)</Row>}
      {s.tripped && <Row ok={false} value={`${fmt(ikOg, 0)} A`}>Kısa devre akımı (OG)</Row>}
      <H>Güvenli Bakım Sırası</H>
      <Row ok={!s.cb} value={!s.cb ? 'Tamam' : 'Bekliyor'}>1. Kesiciyi aç</Row>
      <Row ok={!s.iso && !s.cb} value={!s.iso && !s.cb ? 'Tamam' : 'Bekliyor'}>2. Ayırıcıyı aç</Row>
      <Row ok={s.es && !s.iso} value={s.es && !s.iso ? 'Tamam' : 'Bekliyor'}>3. Topraklamayı kapat</Row>
      <Note>4. Kilitle ve etiketle. 5. Gerilim olmadığını ölç. Kapatırken ters sıra izlenir. Modelde kilitlemeler gerçek şalttaki gibidir: yanlış sırada işlem reddedilir.</Note>
    </>
  );
}
const CALC = { tek: Single, grup: Group, guc: Power, ev: Village, ct: CT, hat: Line, kesici: Switch };

/** Uğultu şiddeti: küçük trafolar kısık, dağıtım trafoları yüke ve güce göre değişir. */
const humLevel = (k, load, S) => ({ temel: 0.12, mantel: 0.15, toroid: 0.1, akim: 0.08 }[k] ?? Math.min(1, 0.22 + 0.5 * (load / 100) ** 2 + 0.2 * Math.min(1, S / 1000)));

const STUDIO = new Color('#39434d');
/** Dış sahnelerde gökyüzü görüntüsü yerine kullanılan düz zemin: arka plan = sis rengi, ufukta keskin çizgi yok. */
const OUT_BACKDROP = '#7c858b';
const OUT_COLOR = new Color(OUT_BACKDROP);
function Scene({ controlsRef, lesson }) {
  const s = useTrafo();
  const Model = MODELS[lesson.k];
  useCameraTo(controlsRef, VIEWS, lesson.k, s.nonce);
  // gökyüzünden stüdyoya dönünce arka plan rengi geri gelsin
  useFrame(({ scene }) => {
    const want = lesson.out ? OUT_COLOR : STUDIO;
    if (scene.background?.isColor && !scene.background.equals(want)) scene.background = want;
    if (lesson.out && scene.fog?.color && !scene.fog.color.equals(OUT_COLOR)) scene.fog.color.copy(OUT_COLOR);
  });
  // dar ekranda model, alttaki anlatım kartının üstünde kalsın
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
          <fog attach="fog" args={['#39434d', ...(lesson.fog ?? [30, 140])]} />
          {/* Kesit derslerinde (under) zemin modelin kendisinde var; saydam düzlem çakışma yapmasın diye eklenmez. */}
          {!lesson.under && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
              <planeGeometry args={[500, 500]} />
              <meshStandardMaterial color="#59646e" roughness={0.85} polygonOffset polygonOffsetFactor={4} polygonOffsetUnits={4} />
            </mesh>
          )}
        </>
      )}
      <Model key={lesson.k} />
    </>
  );
}

export default function TrafoClient() {
  const controls = useRef(null);
  const s = useTrafo();
  const q = useSettings((x) => x.quality), sound = useSettings((x) => x.sound);
  // ?shot=1: arayüzsüz temiz görüntü · ?ders=yagli: doğrudan derse gider · &ic=1: içi açık
  const [clean] = useState(() => new URLSearchParams(window.location.search).has('shot'));
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), i = LESSONS.findIndex((l) => l.k === q.get('ders'));
    if (i > 0) useTrafo.getState().go(i);
    useTrafo.setState({ labels: !clean, side: window.innerWidth >= 768, xray: q.has('ic') });
  }, [clean]);
  const lesson = LESSONS[s.i], Calc = CALC[lesson.calc];
  const go = (i) => { s.go(i); const n = LESSONS.length; window.history.replaceState(null, '', `?ders=${LESSONS[((i % n) + n) % n].k}`); };
  const shot = () => {
    const a = document.createElement('a');
    a.download = `trafo-${lesson.k}.png`; a.href = document.querySelector('canvas').toDataURL('image/png'); a.click();
  };
  return (
    <Shell hum={humLevel(lesson.k, s.load, s.S)} wind={!!lesson.out}>
      <Stage controlsRef={controls} camera={LESSONS[0].cam.pos} studio={!lesson.out} backdrop={lesson.out ? OUT_BACKDROP : undefined} fogRange={lesson.out ? [28, 150] : undefined}>
        <Scene controlsRef={controls} lesson={lesson} />
      </Stage>
      {!clean && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <Panel className="pointer-events-auto absolute left-3 top-3 w-60 p-2 max-md:w-auto max-md:max-w-[calc(100%-8rem)]">
            <h1 className="px-2 py-1.5 text-sm font-bold text-white">Trafo Tipleri Rehberi</h1>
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
              <Calc dry={lesson.k === 'kuru'} />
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
              <Icon label="Manyetik akı okları" active={s.flux} onClick={() => s.toggle('flux')}><Magnet size={18} /></Icon>
              <Icon label="Etiketler" active={s.labels} onClick={() => s.toggle('labels')}><Tag size={18} /></Icon>
              <Icon label="Kamerayı sıfırla" onClick={() => s.set({ nonce: s.nonce + 1 })}><Maximize2 size={18} /></Icon>
              <Icon label={s.side ? 'Anlatımı gizle' : 'Anlatımı göster'} active={s.side} onClick={() => s.toggle('side')}>{s.side ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}</Icon>
              <Icon label={`Ses ${sound ? 'açık' : 'kapalı'}`} active={sound} onClick={() => useSettings.getState().toggleSound()}>{sound ? <Volume2 size={18} /> : <VolumeX size={18} />}</Icon>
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
