import { create } from 'zustand';

/** Kalite ve ses tercihleri (iki simülasyon da paylaşır). */
export const QUALITY = {
  low: { label: 'Düşük', dpr: [1, 1], shadow: 2048, ao: false, bloom: false },
  med: { label: 'Orta', dpr: [1, 1.5], shadow: 4096, ao: false, bloom: false },
  high: { label: 'Yüksek', dpr: [1, 2], shadow: 4096, ao: true, bloom: true },
};
const ORDER = ['low', 'med', 'high'];

export const useSettings = create((set, get) => ({
  quality: 'high',
  sound: true,
  cycleQuality: () => set({ quality: ORDER[(ORDER.indexOf(get().quality) + 1) % 3] }),
  lower: () => { const i = ORDER.indexOf(get().quality); if (i > 0) set({ quality: ORDER[i - 1] }); },
  toggleSound: () => set((s) => ({ sound: !s.sound })),
}));
