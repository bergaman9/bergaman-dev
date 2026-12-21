import { create } from 'zustand';

/** Kalite ve ses tercihleri (iki simülasyon da paylaşır). */
export const QUALITY = {
  low: { label: 'Düşük', dpr: [1, 1], shadow: 2048, ao: false, bloom: false },
  med: { label: 'Orta', dpr: [1, 1.5], shadow: 4096, ao: false, bloom: false },
  high: { label: 'Yüksek', dpr: [1, 2], shadow: 4096, ao: true, bloom: true },
};
const ORDER = ['low', 'med', 'high'];

/** İlk açılış koruması: mobil/düşük cihaz en ağır profille (2x dpr, 4096 shadow, N8AO+Bloom) başlamaz.
 *  Güçlü masaüstü 'high' davranışını korur; kullanıcı Dock'tan kademeyi yine değiştirebilir,
 *  çalışma anında da Stage'deki PerformanceMonitor fps düşünce lower() ile kademe indirir. */
function initialQuality() {
  if (typeof window === 'undefined') return 'high';
  try {
    const { hardwareConcurrency: cores, deviceMemory: mem } = window.navigator || {};
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const small = (window.innerWidth || 0) < 768;
    const lowPower = (mem && mem <= 4) || (cores && cores <= 4);
    if (coarse && (small || lowPower)) return 'low';
    if (coarse || lowPower) return 'med';
    return 'high';
  } catch {
    return 'high';
  }
}

export const useSettings = create((set, get) => ({
  quality: initialQuality(),
  sound: true,
  cycleQuality: () => set({ quality: ORDER[(ORDER.indexOf(get().quality) + 1) % 3] }),
  lower: () => { const i = ORDER.indexOf(get().quality); if (i > 0) set({ quality: ORDER[i - 1] }); },
  toggleSound: () => set((s) => ({ sound: !s.sound })),
}));
