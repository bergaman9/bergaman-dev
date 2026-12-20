'use client';
import * as Select from '@radix-ui/react-select';
import * as Slider from '@radix-ui/react-slider';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Check, ChevronDown, X } from 'lucide-react';
import { cn } from './cn';
import { Rich, plain } from './Tex';

import { SCROLL } from '@/lib/scroll';

export const glass = 'rounded-xl border border-white/15 bg-[#0e1b12]/40 text-gray-100 shadow-xl backdrop-blur-xl backdrop-saturate-150 ring-1 ring-inset ring-[#e8c547]/10';

export function Panel({ className, ...p }) {
  return <div className={cn(glass, SCROLL, className)} {...p} />;
}

export function HudButton({ active, className, ...p }) {
  return (
    <button
      type="button"
      className={cn(
        'h-9 whitespace-nowrap rounded-lg border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]',
        active
          ? 'border-[#e8c547] bg-[#e8c547] text-[#0e1b12]'
          : 'border-[#3e503e]/80 bg-[#1a2e1a]/70 text-gray-100 hover:border-[#e8c547]/60',
        className,
      )}
      {...p}
    />
  );
}

export function Hint({ label, children }) {
  return (
    <Tooltip.Provider delayDuration={150}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content sideOffset={6} className={cn(glass, 'z-[300] px-3 py-1.5 text-xs font-semibold')}>
            {label}
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <label className="grid gap-1 text-xs font-medium text-gray-400">
      <Rich>{label}</Rich>
      <Select.Root value={String(value)} onValueChange={onChange}>
        <Select.Trigger className="flex h-9 items-center justify-between rounded-lg border border-[#3e503e]/80 bg-[#1a2e1a]/70 px-3 text-sm font-semibold text-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]">
          <Select.Value />
          <Select.Icon><ChevronDown size={16} /></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content position="popper" sideOffset={4} className={cn(glass, 'z-[300] max-h-64 min-w-[var(--radix-select-trigger-width)] overflow-auto bg-[#0e1b12]/80 p-1')}>
            <Select.Viewport>
              {options.map(([v, t]) => (
                <Select.Item key={v} value={String(v)} className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-sm outline-none data-[highlighted]:bg-[#e8c547] data-[highlighted]:text-[#0e1b12]">
                  <Select.ItemText>{t}</Select.ItemText>
                  <Select.ItemIndicator><Check size={14} /></Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </label>
  );
}

export function SliderField({ label, value, onChange, min, max, step = 1, unit }) {
  return (
    <div className="grid gap-1.5 text-xs font-medium text-gray-400">
      <div className="flex justify-between">
        <span><Rich>{label}</Rich></span>
        <b className="text-[#e8c547]">{String(value).replace('.', ',')} {unit}</b>
      </div>
      <Slider.Root value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} className="relative flex h-5 touch-none select-none items-center">
        <Slider.Track className="relative h-1.5 grow rounded-full bg-[#3e503e]">
          <Slider.Range className="absolute h-full rounded-full bg-[#e8c547]" />
        </Slider.Track>
        <Slider.Thumb aria-label={plain(label)} className="block size-4 rounded-full border-2 border-[#0e1b12] bg-[#e8c547] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white" />
      </Slider.Root>
    </div>
  );
}

export function Row({ ok, warn, children, value }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#3e503e]/40 py-1.5 text-sm last:border-0">
      <span className="flex items-center gap-2 text-gray-300">
        {(ok !== undefined || warn) && <span className={cn('size-2 shrink-0 rounded-full', warn ? 'bg-amber-400' : ok ? 'bg-emerald-400' : 'bg-red-400')} />}
        <Rich>{children}</Rich>
      </span>
      <b className={cn('shrink-0 text-right', warn ? 'text-amber-300' : ok === undefined ? 'text-gray-100' : ok ? 'text-emerald-300' : 'text-red-300')}>{value}</b>
    </div>
  );
}

export function InfoCard({ info, onClose }) {
  if (!info) return null;
  return (
    <>
      <svg className="pointer-events-none absolute inset-0 z-[19] h-full w-full" aria-hidden="true">
        <line id="info-line" className="stroke-[#e8c547] stroke-[1.5]" x1="0" y1="0" x2="0" y2="0" />
        <circle id="info-dot" className="fill-[#e8c547]" r="4" cx="0" cy="0" />
      </svg>
      <Panel id="info-card" className="pointer-events-auto absolute left-0 top-0 z-20 w-[min(20rem,calc(100%-1.5rem))] border-[#e8c547]/70 p-4 opacity-0">
        <button type="button" aria-label="Kapat" onClick={onClose} className="absolute right-2 top-2 rounded p-1 text-gray-400 hover:text-white">
          <X size={16} />
        </button>
        {info.step && <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">{info.step}</p>}
        <h3 className="mb-1.5 pr-6 text-base font-bold text-[#e8c547]">{info.t}</h3>
        <p className="text-sm leading-relaxed text-gray-200"><Rich>{info.b}</Rich></p>
        {info.tip && <p className="mt-2 text-xs leading-relaxed text-gray-400"><Rich>{info.tip}</Rich></p>}
      </Panel>
    </>
  );
}

export function Toast({ toast }) {
  if (!toast) return null;
  return (
    <Panel className={cn('pointer-events-none absolute bottom-20 left-1/2 z-20 w-max max-w-[min(34rem,calc(100%-2rem))] -translate-x-1/2 px-4 py-2.5 text-sm font-semibold', toast.bad && 'border-red-400')}>
      {toast.msg}
    </Panel>
  );
}
