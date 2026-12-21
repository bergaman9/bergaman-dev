import { create } from 'zustand';
import { LESSONS, PARTS } from './data';

export const useYg = create((set) => ({
  i: 0, nonce: 0, labels: true, side: true, info: null, hint: null,
  // 1: hücre
  Isc: 25, rated: 31.5,
  // 2: kilitleme
  cb: 'acik', iso: 'acik', earth: 'kapali', door: 'kapali',
  // 3-4: ızgara
  rhoG: 200, GL: 40, GW: 30, spG: 5, nRodG: 8, LrodG: 3,
  Ig: 5, ts: 0.5, rhoS: 3000, meshF: 15,
  // 5: röle
  load: 250, IpR: 400, TMSr: 0.2, IR: 4000,
  // 6-7: koordinasyon
  IpD: 400, TMSd: 0.1, IpU: 800, TMSu: 0.3, Ifed: 8000,
  loc: 'feeder',
  set: (patch) => set(patch),
  go: (i) => { const n = LESSONS.length; set((s) => ({ i: ((i % n) + n) % n, nonce: s.nonce + 1, info: null, hint: null })); },
  toggle: (k) => set((s) => ({ [k]: !s[k] })),
  show: (k, a) => set({ info: { key: k, a, ...PARTS[k] } }),
  closeInfo: () => set({ info: null }),
  setHint: (hint) => set((s) => (s.hint === hint ? s : { hint })),
}));
