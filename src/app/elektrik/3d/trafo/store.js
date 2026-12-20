import { create } from 'zustand';
import { sfx } from '../audio';
import { LESSONS, PARTS } from './data';

export const useTrafo = create((set, get) => ({
  i: 0, nonce: 0, xray: false, flux: true, labels: true, side: true, info: null, hint: null,
  // tek fazlı hesap
  V1: 230, N1: 720, N2: 76, P: 60,
  // üç fazlı hesap
  S: 400, U1: 34.5, load: 60,
  // dağıtım trafosu seçimi
  homes: 60, kw: 2.5,
  // hat karşılaştırması
  lineP: 8, lineL: 12, lineT: 'havai',
  // akım trafosu
  ct: 200, I1: 150,

  // şalt: ayırıcı, kesici, topraklama, arıza
  iso: true, cb: true, es: false, tripped: false, arc: false, toast: null,
  say: (msg, bad = false) => { set({ toast: { msg, bad } }); clearTimeout(get().tt); set({ tt: setTimeout(() => set({ toast: null }), 3600) }); },
  toggleCb: () => {
    const s = get();
    if (s.cb) { set({ cb: false }); sfx.click(); return; }
    if (s.es) { sfx.warn(); s.say('Topraklama kapalıyken kesici kapanmaz: kilitleme devrede.', true); return; }
    if (s.tripped) { s.say('Arıza sürüyor: röle açma emrini korudu. Önce arızayı giderin (Sıfırla).', true); sfx.warn(); return; }
    set({ cb: true }); sfx.click();
  },
  toggleIso: () => {
    const s = get();
    if (s.cb) { sfx.trip(); set({ arc: true }); setTimeout(() => set({ arc: false }), 1300); s.say('Yük altında ayırıcı açılıp kapatılmaz: ayırıcı akım kesemez, ark oluşur. Önce kesiciyi açın.', true); return; }
    if (!s.iso && s.es) { sfx.warn(); s.say('Topraklama kapalıyken ayırıcı kapanmaz: kilitleme devrede.', true); return; }
    set({ iso: !s.iso }); sfx.click();
  },
  toggleEs: () => {
    const s = get();
    if (s.es) { set({ es: false }); sfx.click(); return; }
    if (s.iso || s.cb) { sfx.warn(); s.say('Enerjili hattı topraklamak kısa devredir. Önce kesici ve ayırıcıyı açın.', true); return; }
    set({ es: true }); sfx.click();
  },
  makeFault: () => {
    const s = get();
    if (!(s.iso && s.cb)) { s.say('Arıza oluşturmak için hat enerjili ve kesici kapalı olmalı.', true); return; }
    set({ cb: false, tripped: true }); sfx.trip(); s.say('Koruma rölesi: aşırı akım. Kesici attı ve arızalı kol ayrıldı.');
  },
  resetSwitch: () => { set({ iso: true, cb: true, es: false, tripped: false, arc: false, toast: null }); },

  set: (patch) => set(patch),
  go: (i) => { const n = LESSONS.length, k = ((i % n) + n) % n; set((s) => ({ i: k, toast: null, S: LESSONS[k].k === 'kuru' ? 1000 : 400, nonce: s.nonce + 1, info: null, hint: null, xray: false })); },
  toggle: (k) => set((s) => ({ [k]: !s[k], info: k === 'xray' ? null : s.info })),
  show: (k, a) => set({ info: { key: k, a, ...PARTS[k] } }),
  closeInfo: () => set({ info: null }),
  setHint: (hint) => { if (get().hint !== hint) set({ hint }); },
}));
