'use client';
import { ChevronLeft, ChevronRight, Camera, Footprints } from 'lucide-react';
import { HudButton, Panel, SelectField, SliderField, Row, InfoCard, Toast } from '../ui';
import { fmt, IZ_B1, RHO_DROP } from '../calc';
import { useApt, analyse, STEPS, PHASE_COL } from './store';

const VIEWS = [['genel', 'Genel'], ['sayac', 'Sayaç panosu'], ['kolon', 'Kolon'], ['kat', 'Katlar'], ['trafo', 'Trafo'], ['ust', 'Plan']];
const opt = (arr, f = (v) => v) => arr.map((v) => [v, f(v)]);

function Bar({ label, value, max, color }) {
  return (
    <div className="grid grid-cols-[2rem_1fr_3.5rem] items-center gap-2 text-xs">
      <span className="font-bold text-gray-300">{label}</span>
      <div className="h-2.5 overflow-hidden rounded-full bg-[#3e503e]/60">
        <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
      </div>
      <b className="text-right text-gray-100">{fmt(value, 1)} A</b>
    </div>
  );
}

function CalcCard() {
  const s = useApt();
  const a = analyse(s);
  const f = s.flats[s.sel];
  const Iz = IZ_B1[s.kolonS] * 0.8;
  const dU = (Math.sqrt(3) * RHO_DROP * (s.kolonL + s.svcL) * a.Imax * 0.95) / s.kolonS;
  const dUp = (dU / 400) * 100;
  const okI = a.Imax <= s.mainA && s.mainA <= Iz;
  const maxBar = Math.max(40, a.max * 1.2);
  return (
    <Panel className="pointer-events-auto absolute bottom-20 left-3 z-10 max-h-[calc(100%-6.5rem)] w-[min(22rem,calc(100%-1.5rem))] overflow-auto p-4">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#e8c547]">{f.name}</h2>
      <div className="grid gap-3">
        <SelectField label="Daire" value={f.id} onChange={(v) => s.select(+v)} options={s.flats.map((x) => [x.id, x.name])} />
        <SliderField label="Daire gücü" value={f.P} min={500} max={9000} step={100} unit="W" onChange={(P) => s.patch(f.id, { P })} />
        <SelectField label="Bağlı olduğu faz" value={f.phase} onChange={(phase) => s.patch(f.id, { phase })} options={opt(['L1', 'L2', 'L3'])} />
        <HudButton onClick={s.balance}>Fazları dengele</HudButton>
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Kolon kesiti" value={s.kolonS} onChange={(v) => s.set({ kolonS: +v })} options={opt([10, 16, 25, 35, 50], (v) => `4×${v} mm²`)} />
          <SelectField label="Ana şalter" value={s.mainA} onChange={(v) => s.set({ mainA: +v })} options={opt([40, 50, 63, 80, 100], (v) => `${v} A`)} />
        </div>
        <SliderField label="Kolon + servis uzunluğu" value={s.kolonL + s.svcL} min={10} max={120} unit="m" onChange={(v) => s.set({ svcL: v - s.kolonL })} />
      </div>
      <h3 className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-gray-400">Faz akımları (eş zamanlılık %{75})</h3>
      <div className="grid gap-2">
        {['L1', 'L2', 'L3'].map((p) => <Bar key={p} label={p} value={a.kd[p]} max={maxBar} color={PHASE_COL[p] === '#1f2328' ? '#64748b' : PHASE_COL[p]} />)}
        <Bar label="N" value={a.N * 0.75} max={maxBar} color="#3b82f6" />
      </div>
      <h3 className="mb-1 mt-4 text-xs font-bold uppercase tracking-wider text-gray-400">Sonuçlar</h3>
      <Row ok={a.unbalance <= 20} value={`%${fmt(a.unbalance, 0)}`}>Faz dengesizliği (hedef ≤ %20)</Row>
      <Row ok={okI} value={`${fmt(a.Imax)} / ${s.mainA} / ${fmt(Iz, 0)} A`}>Ib ≤ In ≤ Iz (kolon)</Row>
      <Row ok={dUp <= 3} value={`%${fmt(dUp)}`}>Kolon gerilim düşümü (sınır %3)</Row>
      <p className="mt-3 text-xs leading-relaxed text-gray-500">Eğitim amaçlı sadeleştirilmiş hesap (cosφ 0,95, eş zamanlılık 0,75, PVC bakır kablo). Gerçek proje için güncel yönetmelik ve yetkili mühendis esastır.</p>
    </Panel>
  );
}

export default function Hud({ shot }) {
  const s = useApt();
  const st = s.step >= 0 ? STEPS[s.step] : null;
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <Panel className="pointer-events-auto absolute left-3 top-3 px-4 py-2.5">
        <h1 className="text-base font-bold text-white">Apartman Elektrik Tesisatı</h1>
        <p className="text-xs text-gray-400">Üç faz, kolon hattı ve altı daire. Modele tıklayarak kullanın.</p>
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
          {VIEWS.map(([k, t]) => <HudButton key={k} active={s.view === k} onClick={() => s.goTo(k)}>{t}</HudButton>)}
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
