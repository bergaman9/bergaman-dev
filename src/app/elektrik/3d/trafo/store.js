import { create } from 'zustand';
import { LESSONS, PARTS } from './data';

export const useTrafo = create((set, get) => ({
  i: 0, nonce: 0, xray: false, flux: true, labels: true, side: true, info: null, hint: null,
  // tek fazlı hesap
  V1: 230, N1: 720, N2: 76, P: 60,
  // üç fazlı hesap
  S: 400, U1: 34.5, load: 60,
  // dağıtım trafosu seçimi
  homes: 60, kw: 2.5,
  // akım trafosu
  ct: 200, I1: 150,

  set: (patch) => set(patch),
  go: (i) => { const n = LESSONS.length, k = ((i % n) + n) % n; set((s) => ({ i: k, S: LESSONS[k].k === 'kuru' ? 1000 : 400, nonce: s.nonce + 1, info: null, hint: null, xray: false })); },
  toggle: (k) => set((s) => ({ [k]: !s[k], info: k === 'xray' ? null : s.info })),
  show: (k, a) => set({ info: { key: k, a, ...PARTS[k] } }),
  closeInfo: () => set({ info: null }),
  setHint: (hint) => { if (get().hint !== hint) set({ hint }); },
}));
