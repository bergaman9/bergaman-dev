'use client';

import { create } from 'zustand';
import { sfx } from '../audio';
import { LESSONS, PARTS } from './data';

// Pano simülasyonunun tek doğruluk kaynağı olan Zustand durumu.
export const usePanelStore = create((set, get) => ({
  i: 0, nonce: 0, xray: false, flux: false, labels: true, side: true,
  info: null, hint: null, toast: null,
  V: 400, I: 160, P: 99.7, pf: 0.9, load: 65,
  breaker: true, iso: true, es: false, trip: false, arc: false,
  stages: 6, kvar: 25, motorKw: 30, motorV: 400, rpm: 1470,
  source: 'sebek', ats: 'Şebeke',
  set: (patch) => set(patch),
  say: (msg, bad = false) => { set({ toast: { msg, bad } }); clearTimeout(get()._toastTimer); const timer = setTimeout(() => set({ toast: null }), 3200); set({ _toastTimer: timer }); },
  go: (i) => { const n = LESSONS.length, k = ((i % n) + n) % n; set((s) => ({ i: k, nonce: s.nonce + 1, info: null, hint: null, toast: null, xray: false })); },
  toggle: (k) => set((s) => ({ [k]: !s[k], info: k === 'xray' ? null : s.info })),
  toggleCb: () => { const s = get(); if (s.breaker) { set({ breaker: false }); sfx.click?.(); return; } if (s.trip) { get().say('Koruma açma konumunda. Önce arıza durumunu sıfırlayın.', true); sfx.warn?.(); return; } set({ breaker: true }); sfx.click?.(); },
  toggleIso: () => { const s = get(); if (s.breaker) { set({ arc: true }); setTimeout(() => set({ arc: false }), 900); get().say('Kesici açık olmadan ayırıcı manevrası yapılmamalıdır.', true); sfx.warn?.(); return; } set((v) => ({ iso: !v.iso })); },
  toggleEs: () => { const s = get(); if (s.breaker || s.iso) { get().say('Topraklama için kaynak ayrılmış ve ayırıcı açık olmalıdır.', true); sfx.warn?.(); return; } set((v) => ({ es: !v.es })); },
  makeFault: () => { if (!get().breaker) { get().say('Arıza senaryosu için kesiciyi kapatın.', true); return; } set({ breaker: false, trip: true }); sfx.trip?.(); get().say('Temsili aşırı akım: koruma kesiciyi açtı.'); },
  resetSwitch: () => set({ breaker: true, iso: true, es: false, trip: false, arc: false, toast: null }),
  show: (k, anchor) => set({ info: { key: k, anchor, ...(PARTS[k] || {}) } }),
  closeInfo: () => set({ info: null }),
  setHint: (hint) => { if (get().hint !== hint) set({ hint }); },
}));
