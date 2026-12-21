import { create } from 'zustand';
import { LESSONS, PARTS } from './data';

export const useTop = create((set) => ({
  i: 0, nonce: 0, labels: true, side: true, info: null, hint: null,
  // 1: neden
  body: 'islak',
  // 2: sistemler
  system: 'TN', Zs: 0.8, peShare: 50, Ra: 20, Rb: 10, Idn: 30, Ia: 100, itmA: 20,
  // 3: elektrot
  rho: 100, Lr: 3, n: 2, sp: 4,
  // 4: potansiyel
  Ipot: 1000, rfoot: 2,
  // 5: eşpotansiyel
  bondI: 5, bondT: 1,
  // 6: KAR
  imbal: 45,
  // 7: açma koordinasyonu
  curve: 'C', In: 16, zCoord: 1.2,
  // 8: ölçüm
  aWen: 5, Rmeas: 8,
  set: (patch) => set(patch),
  go: (i) => { const n = LESSONS.length; set((s) => ({ i: ((i % n) + n) % n, nonce: s.nonce + 1, info: null, hint: null })); },
  toggle: (k) => set((s) => ({ [k]: !s[k] })),
  show: (k, a) => set({ info: { key: k, a, ...PARTS[k] } }),
  closeInfo: () => set({ info: null }),
  setHint: (hint) => set((s) => (s.hint === hint ? s : { hint })),
}));
