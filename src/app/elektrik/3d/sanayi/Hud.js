'use client';
import Dock from '../Dock';
import { Panel, SelectField, SliderField, Row, InfoCard, Toast } from '../ui';
import { fmt } from '../calc';
import { useInd, analyse, STEPS, START, IZ_CU, STAGES } from './store';

const VIEWS = [['genel', 'Genel'], ['trafo', 'Trafo'], ['pano', 'Ana pano'], ['komp', 'Kompanzasyon'], ['motor', 'Motorlar'], ['ust', 'Plan']];
const opt = (arr, f = (v) => v) => arr.map((v) => [v, f(v)]);

function Bar({ label, value, max, color, unit = 'kW' }) {
  return (
    <div className="grid grid-cols-[2.6rem_1fr_4.6rem] items-center gap-2 text-xs">
      <span className="font-bold text-gray-300">{label}</span>
      <div className="h-2.5 overflow-hidden rounded-full bg-[#3e503e]/60">
        <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (Math.abs(value) / max) * 100)}%`, background: color }} />
      </div>
      <b className="text-right text-gray-100">{fmt(value, 0)} {unit}</b>
    </div>
  );
}

function CalcCard() {
  const s = useInd();
  const a = analyse(s);
  const m = a.sel, sm = s.motors.find((x) => x.id === s.sel) ?? s.motors[0];
  const max = Math.max(100, a.S * 1.15);
  const okFeeder = a.I2 <= a.Iz;
  return (
    <Panel className="pointer-events-auto absolute bottom-20 left-3 z-10 max-h-[calc(100%-6.5rem)] w-[min(23rem,calc(100%-1.5rem))] overflow-auto p-4">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#e8c547]">Güç ve kompanzasyon</h2>
      <div className="grid gap-2">
        <Bar label="P" value={a.P} max={max} color="#e8c547" />
        <Bar label="Q" value={a.Q} max={max} color="#f97316" unit="kVAr" />
        <Bar label="Qc" value={a.Qc} max={max} color="#38bdf8" unit="kVAr" />
        <Bar label="S" value={a.S2} max={max} color="#a3e635" unit="kVA" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl bg-white/5 p-2"><div className="text-[10px] uppercase tracking-wider text-gray-400">cosφ önce</div><b className="text-lg text-orange-300">{fmt(a.cos1)}</b></div>
        <div className="rounded-xl bg-white/5 p-2"><div className="text-[10px] uppercase tracking-wider text-gray-400">cosφ sonra</div><b className="text-lg text-emerald-300">{fmt(a.cos2)}</b></div>
      </div>

      <h3 className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-gray-400">Kompanzasyon ve trafo</h3>
      <div className="grid gap-3">
        <SliderField label="Hedef $\cos\varphi$" value={s.cosTarget} min={0.9} max={1} step={0.01} unit="" onChange={(v) => s.set({ cosTarget: v })} />
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Trafo gücü" value={s.trafoKVA} onChange={(v) => s.set({ trafoKVA: +v })} options={opt([400, 630, 800, 1000], (v) => `${v} kVA`)} />
          <SelectField label="Besleme kablosu" value={s.feederS} onChange={(v) => s.set({ feederS: +v })} options={opt(Object.keys(IZ_CU).map(Number), (v) => `3×${v} mm²`)} />
        </div>
        <SliderField label="Besleme uzunluğu" value={s.feederL} min={5} max={150} unit="m" onChange={(v) => s.set({ feederL: v })} />
      </div>

      <h3 className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-gray-400">Seçili motor: {m.tag} {m.name}</h3>
      <div className="grid gap-3">
        <SelectField label="Motor" value={s.sel} onChange={(v) => s.set({ sel: v })} options={s.motors.map((x) => [x.id, `${x.tag} · ${x.name}`])} />
        <SliderField label="Motor gücü" value={sm.P} min={3} max={90} step={1} unit="kW" onChange={(P) => s.patchMotor(sm.id, { P })} />
        <SelectField label="Yol verme" value={sm.starter} onChange={(v) => s.patchMotor(sm.id, { starter: v })} options={Object.entries(START).map(([k, v]) => [k, v.t])} />
      </div>

      <h3 className="mb-1 mt-4 text-xs font-bold uppercase tracking-wider text-gray-400">Sonuçlar</h3>
      <Row ok value={`${fmt(m.In, 1)} A`}>{'Motor anma akımı $I_n$ ($\\eta = 0{,}93$, $\\cos\\varphi = 0{,}85$)'}</Row>
      <Row ok={a.dUstart <= 10} value={`${fmt(m.Ia, 0)} A · %${fmt(a.dUstart, 1)}`}>Kalkış akımı ve anlık gerilim düşümü (sınır %10)</Row>
      <Row ok={a.load <= 90} value={`%${fmt(a.load, 0)}`}>Trafo yüklenmesi ({fmt(a.load1, 0)}% kompanzasyonsuz)</Row>
      <Row ok={okFeeder} value={`${fmt(a.I2, 0)} / ${fmt(a.Iz, 0)} A`}>Besleme kablosu $I \le I_z$</Row>
      <Row ok={a.dUp <= 3} value={`%${fmt(a.dUp)}`}>Besleme gerilim düşümü (sınır %3)</Row>
      <Row ok={!a.penalty} value={`${fmt(a.ratio2)} (önce ${fmt(a.ratio1)})`}>Reaktif/aktif oranı (endüktif ≤ 0,33, kapasitif ≤ 0,20)</Row>
      <p className="mt-3 text-xs leading-relaxed text-gray-500">Kademeler: {STAGES.join(' + ')} kVAr. Eğitim amaçlı sadeleştirilmiş hesaptır; gerçek proje için güncel yönetmelik ve yetkili mühendis esastır.</p>
    </Panel>
  );
}

export default function Hud({ shot }) {
  const s = useInd();
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <Panel className="pointer-events-auto absolute left-3 top-3 flex items-center gap-3 rounded-2xl px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-[#e8c547] shadow-[0_0_10px_#e8c547]" />
        <div className="leading-tight">
          <h1 className="text-sm font-bold text-white">Sanayi Tesisi Elektrik Tesisatı</h1>
          <p className="hidden text-xs text-gray-400 sm:block">Trafo, ana pano, kompanzasyon ve motorlar · tıklayarak kullanın</p>
        </div>
      </Panel>
      <InfoCard info={s.info} onClose={s.closeInfo} />
      <Toast toast={s.toast} />
      {s.hint && <Panel className="absolute bottom-[5.5rem] right-3 px-3 py-1.5 text-xs font-semibold">{s.hint}</Panel>}
      {s.calcOpen && <CalcCard />}
      {s.walk && <Panel className="absolute left-1/2 top-3 -translate-x-1/2 px-4 py-2 text-xs font-semibold">WASD veya oklar: yürü · Shift: koş · Boşluk: zıpla · sürükle: etrafa bak · Esc: çık</Panel>}
      <Dock
        steps={STEPS} step={s.step} onStep={s.goStep}
        views={VIEWS} view={s.view} onView={s.goTo}
        xray={s.ghost} onXray={() => s.toggle('ghost')}
        labels={s.labels} onLabels={() => s.toggle('labels')}
        calc={s.calcOpen} onCalc={() => s.toggle('calcOpen')}
        walk={s.walk} onWalk={() => s.toggle('walk')} shot={shot}
      />
    </div>
  );
}
