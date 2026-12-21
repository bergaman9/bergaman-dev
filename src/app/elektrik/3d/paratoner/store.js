import { create } from 'zustand';
import { LESSONS, PARTS } from './data';

export const useLp = create((set) => ({
  i: 0, nonce: 0, xray: false, labels: true, side: true, info: null, hint: null,
  cls: 1,
  I: 30, Rg: 10,
  L: 24, W: 16, H: 12, Ng: 2, Cd: 1,
  hr: 2, s: 10,
  h: 8, dx: 4,
  km: 1, l: 10,
  rho: 100, Lr: 3, n: 2, Ie: 20,
  cat: 3, Up: 2.5,
  yrs: 25, senH: 8,
  set: (patch) => set(patch),
  go: (i) => { const n = LESSONS.length; set((s) => ({ i: ((i % n) + n) % n, nonce: s.nonce + 1, info: null, hint: null, xray: false })); },
  toggle: (k) => set((s) => ({ [k]: !s[k], info: k === 'xray' ? null : s.info })),
  show: (k, a) => set({ info: { key: k, a, ...PARTS[k] } }),
  closeInfo: () => set({ info: null }),
  setHint: (hint) => set((s) => (s.hint === hint ? s : { hint })),
}));
