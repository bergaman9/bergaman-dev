import { create } from 'zustand';
import { CIRCUITS0, INFO, STEPS } from './data';
import { calcCircuit, fmt } from '../calc';
import { sfx } from '../audio';

let toastTimer;
export const useKonut = create((set, get) => ({
  circuits: CIRCUITS0,
  temp: 30, Ra: 20, mainA: 40, karA: 40,
  sel: 'c1',
  mainOn: true, karOn: true,
  mcbOn: CIRCUITS0.map(() => true),
  tripped: CIRCUITS0.map(() => false),
  doorOpen: false, walk: false, ghost: false, labels: true, calcOpen: false, spin: false,
  view: 'genel', nonce: 0, step: -1,
  info: null, hint: null, toast: null,

  setHint: (hint) => set({ hint }),
  say: (msg, bad = false) => {
    clearTimeout(toastTimer);
    set({ toast: { msg, bad } });
    toastTimer = setTimeout(() => set({ toast: null }), 3600);
  },
  show: (key) => { const st = get().step; set({ info: INFO[key] ? { key, ...INFO[key], step: st >= 0 && STEPS[st].key === key ? `Adım ${st + 1}/${STEPS.length} · ${STEPS[st].t}` : null } : null }); },
  closeInfo: () => set({ info: null }),
  goTo: (view) => set((s) => ({ view, nonce: s.nonce + 1 })),
  goStep: (i) => {
    const n = STEPS.length, k = ((i % n) + n) % n, st = STEPS[k];
    set((s) => ({ step: k, view: st.view, nonce: s.nonce + 1, doorOpen: st.door ? true : s.doorOpen }));
    get().show(st.key);
  },
  toggle: (k) => set((s) => ({ [k]: !s[k] })),
  toggleDoor: () => { sfx.click(); set((s) => ({ doorOpen: !s.doorOpen })); },

  select: (id, openCalc = true) => set((s) => ({ sel: id, calcOpen: openCalc ? true : s.calcOpen })),
  setGlobal: (patch) => { set(patch); get().evaluate(); },
  patchCircuit: (id, patch) => {
    set((s) => ({ circuits: s.circuits.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
    get().evaluate();
  },
  // aşırı yük: sigorta atar ve mandallanır
  evaluate: () => {
    const s = get();
    s.circuits.forEach((c, i) => {
      const r = calcCircuit(c, s.temp);
      if (s.mcbOn[i] && r.overload && s.mainOn && s.karOn) {
        set((st) => ({ mcbOn: st.mcbOn.map((v, j) => (j === i ? false : v)), tripped: st.tripped.map((v, j) => (j === i ? true : v)) }));
        sfx.trip();
        get().say(`${c.tag} sigortası attı: yük akımı ${fmt(r.Ib)} A, sigorta ${c.In} A. Yükü azaltıp kolu tekrar açın.`, true);
      }
    });
  },
  clickMain: () => {
    const on = !get().mainOn; sfx.click();
    set({ mainOn: on }); get().show('main');
    get().say(on ? 'Ana şalter açıldı: daire enerjilendi.' : 'Ana şalter kapatıldı: bütün daire enerjisiz.', !on);
  },
  testKar: () => {
    get().show('kar');
    if (get().karOn) { sfx.trip(); set({ karOn: false }); get().say('KAR test düğmesine basıldı: röle attı, daire enerjisiz. Kola tıklayarak sıfırlayın.', true); }
    else get().say('KAR zaten atmış durumda.', true);
  },
  resetKar: () => { if (!get().karOn) { sfx.click(); set({ karOn: true }); get().say('KAR sıfırlandı.'); } get().show('kar'); },
  clickMcb: (i) => {
    const s = get(), c = s.circuits[i], on = !s.mcbOn[i]; sfx.click();
    set({ mcbOn: s.mcbOn.map((v, j) => (j === i ? on : v)), tripped: s.tripped.map((v, j) => (j === i ? false : v)), sel: c.id });
    get().show('mcb');
    get().say(`${c.tag} sigortası ${on ? 'açıldı' : 'kapatıldı: ' + c.name.toLowerCase() + ' enerjisiz'}.`, !on);
    if (on) get().evaluate();
  },
}));

export const powered = (s, i) => s.mainOn && s.karOn && s.mcbOn[i];
