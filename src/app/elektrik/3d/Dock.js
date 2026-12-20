'use client';
import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { Calculator, Camera, ChevronLeft, ChevronRight, Footprints, Gauge, ScanEye, Tag, Volume2, VolumeX } from 'lucide-react';
import { Panel, Hint } from './ui';
import { cn } from './cn';
import { QUALITY, useSettings } from './settings';

export function Icon({ label, active, onClick, children, wide }) {
  return (
    <Hint label={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        onClick={onClick}
        className={cn(
          'grid h-10 place-items-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]',
          wide ? 'min-w-10 px-2.5' : 'w-10',
          active ? 'bg-[#e8c547] text-[#0e1b12]' : 'text-gray-200 hover:bg-white/10',
        )}
      >
        {children}
      </button>
    </Hint>
  );
}

/** Alt menü: adım gezintisi, görünüm seçici, katman düğmeleri ve gezme. */
export default function Dock({ steps, step, onStep, views, view, onView, xray, onXray, labels, onLabels, calc, onCalc, walk, onWalk, shot }) {
  const q = useSettings((s) => s.quality);
  const sound = useSettings((s) => s.sound);
  const st = step >= 0 ? steps[step] : null;
  return (
    <div className="pointer-events-auto absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-center gap-2">
      <Panel className="flex items-center gap-1 rounded-2xl p-1.5">
        <Icon label="Önceki adım" onClick={() => onStep(step < 0 ? steps.length - 1 : step - 1)}><ChevronLeft size={18} /></Icon>
        <div className="min-w-32 px-2 text-center leading-tight">
          <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{st ? `Adım ${step + 1} / ${steps.length}` : 'Rehberli tur'}</div>
          <div className="text-sm font-bold text-white">{st ? st.t : 'Başlat'}</div>
        </div>
        <Icon label="Sonraki adım" onClick={() => onStep(step + 1)}><ChevronRight size={18} /></Icon>
      </Panel>

      <Panel className="rounded-2xl p-1.5">
        <ToggleGroup.Root type="single" value={view} onValueChange={(v) => v && onView(v)} className="flex flex-wrap items-center gap-0.5" aria-label="Kamera görünümü">
          {views.map(([k, t]) => (
            <ToggleGroup.Item key={k} value={k} className={cn('h-10 rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]', view === k ? 'bg-white/15 text-white' : 'text-gray-300 hover:bg-white/10')}>
              {t}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </Panel>

      <Panel className="flex items-center gap-0.5 rounded-2xl p-1.5">
        <Icon label="Röntgen: duvar içi boru ve buat" active={xray} onClick={onXray}><ScanEye size={18} /></Icon>
        <Icon label="Etiketler" active={labels} onClick={onLabels}><Tag size={18} /></Icon>
        <Icon label="Hesap kartı" active={calc} onClick={onCalc}><Calculator size={18} /></Icon>
        <Icon label={`Ses ${sound ? 'açık' : 'kapalı'}`} active={sound} onClick={() => useSettings.getState().toggleSound()}>{sound ? <Volume2 size={18} /> : <VolumeX size={18} />}</Icon>
        <Icon label={`Kalite: ${QUALITY[q].label} (değiştirmek için tıklayın)`} onClick={() => useSettings.getState().cycleQuality()} wide>
          <span className="flex items-center gap-1.5 text-sm font-semibold"><Gauge size={18} />{QUALITY[q].label}</span>
        </Icon>
        <Icon label="Ekran görüntüsü" onClick={shot}><Camera size={18} /></Icon>
      </Panel>

      <button
        type="button"
        onClick={onWalk}
        className={cn('flex h-[3.25rem] items-center gap-2 rounded-2xl border px-5 text-sm font-bold shadow-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]', walk ? 'border-[#e8c547] bg-[#e8c547] text-[#0e1b12]' : 'border-[#3e503e]/70 bg-[#0e1b12]/85 text-white backdrop-blur-md hover:border-[#e8c547]/70')}
      >
        <Footprints size={18} /> {walk ? 'Gezmeyi bitir' : 'Gez'}
      </button>
    </div>
  );
}
