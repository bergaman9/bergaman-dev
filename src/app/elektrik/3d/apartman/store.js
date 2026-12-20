import { create } from 'zustand';
import { sfx } from '../audio';
import { phaseLoads, fmt } from '../calc';

export const PHASE_COL = { L1: '#d62828', L2: '#d9b81f', L3: '#2d5fd0' };
export const FLATS0 = [
  { id: 0, name: 'Zemin üstü 1 · sol', P: 3200, phase: 'L1' },
  { id: 1, name: 'Zemin üstü 1 · sağ', P: 2400, phase: 'L2' },
  { id: 2, name: 'Kat 2 · sol', P: 4100, phase: 'L3' },
  { id: 3, name: 'Kat 2 · sağ', P: 2800, phase: 'L1' },
  { id: 4, name: 'Kat 3 · sol', P: 3600, phase: 'L2' },
  { id: 5, name: 'Kat 3 · sağ', P: 2000, phase: 'L3' },
];
export const VIEWS = {
  genel: { pos: [17, 11.5, 22], tgt: [-1, 5.5, 0] },
  sayac: { pos: [1.2, 2.0, 2.4], tgt: [-0.6, 1.4, -2.1] },
  kolon: { pos: [5, 8, 6], tgt: [0, 6.5, -2.2] },
  kat: { pos: [0, 8.5, 18], tgt: [0, 7, 0] },
  trafo: { pos: [-11, 4, 6], tgt: [-5, 1.8, -1.5] },
  ust: { pos: [0.01, 24, 0.01], tgt: [0, 0, 0] },
};
export const INFO = {
  trafo: { a: [-6.4, 2.4, -1], t: 'Dağıtım trafosu', b: 'Orta gerilimi (OG) 400/230 V alçak gerilime (AG) indirir. Apartmana dört iletkenle gelir: üç faz (L1, L2, L3) ve nötr.', tip: 'Faz-faz gerilimi 400 V, faz-nötr 230 V.' },
  sayac: { a: [-1.2, 1.8, -1.8], t: 'Sayaç panosu', b: 'Her daire kendi sayacı ve sigortasıyla buradan beslenir. Daireler farklı fazlara dağıtılır ki üç faz birbirine yakın yüklensin.', tip: 'Bir daire sigortasına tıklayın: o daire enerjisiz kalır.' },
  ana: { a: [1.7, 1.8, -1.8], t: 'Bina ana şalteri (3P+N)', b: 'Kolon hattının girişindeki şalter. Bina içindeki tüm daireleri tek hamlede ayırır. Anma akımı, kolon kablosunun taşıyabileceği akımdan büyük olmamalıdır.', tip: 'Tıklayarak bütün binayı kapatıp açın.' },
  kolon: { a: [0.1, 6, -2.3], t: 'Kolon hattı', b: 'Zemin kattan üst katlara çıkan, 3 faz + nötr + koruma iletkeni taşıyan dikey ana hat. Her katta kat sigortası üzerinden dairelere dağıtım yapılır. Kesit toplam yüke ve gerilim düşümüne göre seçilir.', tip: 'Kesiti hesap kartında değiştirin.' },
  daire: { a: [0, 6, 0], t: 'Daire', b: 'Her daire tek fazlıdır: bir faz ve nötr ile beslenir. Dairelerin güçleri farklıdır; hangi faza bağlandıkları dengeyi belirler.', tip: 'Faz seçimini hesap kartında değiştirin.' },
};
export const STEPS = [
  { t: 'Trafo', view: 'trafo', key: 'trafo' },
  { t: 'Sayaç panosu', view: 'sayac', key: 'sayac' },
  { t: 'Ana şalter', view: 'sayac', key: 'ana' },
  { t: 'Kolon hattı', view: 'kolon', key: 'kolon' },
  { t: 'Daireler', view: 'kat', key: 'daire' },
];

const CUT = ['kat', 'kolon', 'ust', 'sayac'];
let tt;
export const useApt = create((set, get) => ({
  flats: FLATS0, on: FLATS0.map(() => true), mainOn: true, mainA: 63, kolonS: 16, kolonL: 14, svcL: 25,
  sel: 0, walk: false, ghost: false, labels: true, calcOpen: false,
  view: 'genel', nonce: 0, step: -1, info: null, hint: null, toast: null,
  setHint: (hint) => set({ hint }),
  say: (msg, bad = false) => { clearTimeout(tt); set({ toast: { msg, bad } }); tt = setTimeout(() => set({ toast: null }), 3600); },
  show: (key) => { const st = get().step; set({ info: INFO[key] ? { key, ...INFO[key], step: st >= 0 && STEPS[st].key === key ? `Adım ${st + 1}/${STEPS.length} · ${STEPS[st].t}` : null } : null }); },
  closeInfo: () => set({ info: null }),
  goTo: (view) => set((s) => ({ view, ghost: CUT.includes(view) ? true : s.ghost && !['genel','trafo'].includes(view) ? s.ghost : false, nonce: s.nonce + 1 })),
  goStep: (i) => { const n = STEPS.length, k = ((i % n) + n) % n; set((s) => ({ step: k, view: STEPS[k].view, ghost: CUT.includes(STEPS[k].view), nonce: s.nonce + 1 })); get().show(STEPS[k].key); },
  toggle: (k) => set((s) => ({ [k]: !s[k] })),
  select: (id, openCalc = true) => set((s) => ({ sel: id, calcOpen: openCalc ? true : s.calcOpen })),
  patch: (id, p) => set((s) => ({ flats: s.flats.map((f) => (f.id === id ? { ...f, ...p } : f)) })),
  set: (p) => set(p),
  clickMain: () => { sfx.click(); const on = !get().mainOn; set({ mainOn: on }); get().show('ana'); get().say(on ? 'Bina ana şalteri açıldı.' : 'Bina ana şalteri kapandı: bütün daireler enerjisiz.', !on); },
  clickFlat: (i) => {
    const s = get(), on = !s.on[i]; sfx.click();
    set({ on: s.on.map((v, j) => (j === i ? on : v)), sel: i });
    get().say(`${s.flats[i].name} ${on ? 'enerjilendi' : 'sigortası kapatıldı: daire enerjisiz'}.`, !on);
  },
  balance: () => {
    // en büyük daireyi en az yüklü faza koyarak basit dengeleme
    const s = get(), load = { L1: 0, L2: 0, L3: 0 }, out = {};
    [...s.flats].sort((a, b) => b.P - a.P).forEach((f) => {
      const ph = Object.keys(load).sort((a, b) => load[a] - load[b])[0];
      load[ph] += f.P; out[f.id] = ph;
    });
    set({ flats: s.flats.map((f) => ({ ...f, phase: out[f.id] })) });
    get().say('Daireler fazlara dengeli dağıtıldı.');
  },
}));

export const KD = 0.75;
export function analyse(s) {
  const eff = s.on.map((v) => v && s.mainOn);
  const l = phaseLoads(s.flats, eff);
  const kd = { L1: l.L1 * KD, L2: l.L2 * KD, L3: l.L3 * KD };
  const Imax = Math.max(kd.L1, kd.L2, kd.L3);
  return { ...l, kd, Imax, fmt };
}
