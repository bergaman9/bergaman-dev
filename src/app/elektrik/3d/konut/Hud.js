'use client';
import { ChevronLeft, ChevronRight, Camera, Footprints } from 'lucide-react';
import { HudButton, Panel, SelectField, SliderField, Row, InfoCard, Toast } from '../ui';
import { calcCircuit, fmt, K_TEMP, U0 } from '../calc';
import { useKonut } from './store';
import { STEPS } from './data';

const VIEWS = [['genel', 'Genel'], ['pano', 'Pano'], ['mutfak', 'Mutfak'], ['banyo', 'Banyo'], ['toprak', 'Topraklama'], ['ust', 'Plan']];
const opt = (arr, f = (v) => v) => arr.map((v) => [v, f(v)]);

function CalcCard() {
  const s = useKonut();
  const c = s.circuits.find((x) => x.id === s.sel);
  const r = calcCircuit(c, s.temp);
  const set = (patch) => s.patchCircuit(c.id, patch);
  const total = s.circuits.reduce((a, x) => a + x.P / (U0 * x.cos), 0) * 0.6;
  const raOk = s.Ra * 0.03 <= 50;
  return (
    <Panel className="pointer-events-auto absolute bottom-20 left-3 z-10 max-h-[calc(100%-6.5rem)] w-[min(21rem,calc(100%-1.5rem))] overflow-auto p-4">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#e8c547]">{c.tag} · {c.name}</h2>
      <div className="grid gap-3">
        <SelectField label="Devre" value={c.id} onChange={(v) => s.select(v)} options={s.circuits.map((x) => [x.id, `${x.tag} · ${x.name}`])} />
        <SliderField label="Yük gücü" value={c.P} min={100} max={4600} step={50} unit="W" onChange={(P) => set({ P })} />
        <SliderField label="Kablo uzunluğu" value={c.L} min={2} max={60} unit="m" onChange={(L) => set({ L })} />
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Kesit" value={c.S} onChange={(v) => set({ S: +v })} options={opt([1.5, 2.5, 4, 6, 10], (v) => `${v} mm²`)} />
          <SelectField label="Eğri" value={c.curve} onChange={(curve) => set({ curve })} options={opt(['B', 'C', 'D'])} />
          <SelectField label="MCB" value={c.In} onChange={(v) => set({ In: +v })} options={opt([6, 10, 13, 16, 20, 25, 32], (v) => `${v} A`)} />
          <SelectField label="Aynı boruda" value={c.grp} onChange={(v) => set({ grp: +v })} options={opt([1, 2, 3, 4])} />
          <SelectField label="Sıcaklık" value={s.temp} onChange={(v) => s.setGlobal({ temp: +v })} options={opt(Object.keys(K_TEMP), (v) => `${v} °C`)} />
          <SelectField label="Ana şalter" value={s.mainA} onChange={(v) => s.setGlobal({ mainA: +v })} options={opt([25, 32, 40, 50], (v) => `${v} A`)} />
        </div>
        <SliderField label="Topraklama direnci Ra" value={s.Ra} min={1} max={300} unit="Ω" onChange={(Ra) => s.setGlobal({ Ra })} />
      </div>
      <h3 className="mb-1 mt-4 text-xs font-bold uppercase tracking-wider text-gray-400">Sonuçlar</h3>
      <Row value={`${fmt(r.Ib)} A`}>Yük akımı Ib</Row>
      <Row value={`${fmt(r.Iz)} A`}>Düzeltilmiş Iz</Row>
      <Row ok={r.ok.load} value={r.ok.load ? 'Uygun' : 'Uygun değil'}>Ib ≤ In ≤ Iz</Row>
      <Row ok={r.ok.drop} value={`%${fmt(r.dUp)}`}>Gerilim düşümü (sınır %{c.lim})</Row>
      <Row ok={r.ok.trip} value={`${fmt(r.Ik, 0)} / ${fmt(r.Ia, 0)} A`}>Ik ≥ Ia (otomatik açma)</Row>
      <h3 className="mb-1 mt-4 text-xs font-bold uppercase tracking-wider text-gray-400">Daire</h3>
      <Row ok={total <= s.mainA} value={`${fmt(total)} A`}>Eş zamanlı akım / ana şalter {s.mainA} A</Row>
      <Row ok={raOk} value={`${fmt(s.Ra * 0.03, 1)} V`}>Ra × 0,03 A ≤ 50 V</Row>
      <p className="mt-3 text-xs leading-relaxed text-gray-500">Eğitim amaçlı sadeleştirilmiş hesap (B1 yöntemi, PVC, bakır). Gerçek tesisatta güncel yönetmelik ve yetkili mühendis esastır.</p>
    </Panel>
  );
}

export default function Hud({ shot }) {
  const s = useKonut();
  const st = s.step >= 0 ? STEPS[s.step] : null;
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <Panel className="pointer-events-auto absolute left-3 top-3 px-4 py-2.5">
        <h1 className="text-base font-bold text-white">Konut Elektrik Tesisatı</h1>
        <p className="text-xs text-gray-400">Sayaçtan prize · tek fazlı daire. Modele tıklayarak kullanın.</p>
      </Panel>
      <InfoCard info={s.info} onClose={s.closeInfo} />
      <Toast toast={s.toast} />
      {s.hint && <Panel className="absolute bottom-[5.5rem] right-3 px-3 py-1.5 text-xs font-semibold">{s.hint}</Panel>}
      {s.calcOpen && <CalcCard />}
      {s.walk && <Panel className="absolute left-1/2 top-3 -translate-x-1/2 px-4 py-2 text-xs font-semibold">WASD veya oklar: yürü · Shift: koş · sürükle: etrafa bak · Esc: çık</Panel>}
      <div className="pointer-events-auto absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-center gap-2">
        <Panel className="flex items-center gap-1 p-1">
          <HudButton aria-label="Önceki adım" onClick={() => s.goStep(s.step < 0 ? STEPS.length - 1 : s.step - 1)}><ChevronLeft size={16} /></HudButton>
          <span className="min-w-28 px-2 text-center text-sm font-bold">{st ? `${s.step + 1}/${STEPS.length} · ${st.t}` : 'Adım adım'}</span>
          <HudButton aria-label="Sonraki adım" onClick={() => s.goStep(s.step + 1)}><ChevronRight size={16} /></HudButton>
        </Panel>
        <Panel className="flex flex-wrap items-center justify-center gap-1 p-1">
          {VIEWS.map(([k, t]) => <HudButton key={k} active={s.view === k} onClick={() => { if (k === 'pano') useKonut.setState({ doorOpen: true }); s.goTo(k); }}>{t}</HudButton>)}
          <HudButton active={s.ghost} onClick={() => s.toggle('ghost')}>Duvar saydam</HudButton>
          <HudButton active={s.labels} onClick={() => s.toggle('labels')}>Etiket</HudButton>
          <HudButton active={s.calcOpen} onClick={() => s.toggle('calcOpen')}>Hesap</HudButton>
          <HudButton active={s.walk} onClick={() => s.toggle('walk')}><span className="flex items-center gap-1.5"><Footprints size={15} /> Gez</span></HudButton>
          <HudButton aria-label="Ekran görüntüsü" onClick={shot}><Camera size={16} /></HudButton>
        </Panel>
      </div>
    </div>
  );
}
