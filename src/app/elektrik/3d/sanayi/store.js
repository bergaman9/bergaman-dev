import { create } from 'zustand';
import { sfx } from '../audio';
import { fmt } from '../calc';

export const ETA = 0.93; // motor verimi
export const COS_M = 0.85; // motor güç faktörü
export const STAGES = [10, 10, 20, 20, 30, 30]; // kompanzasyon kademeleri (kVAr)
export const IZ_CU = { 95: 260, 120: 300, 150: 340, 185: 385, 240: 450, 300: 520 }; // tek sıra, havada, PVC (A)
export const START = { dol: { t: 'Doğrudan yol verme', k: 6.5 }, yd: { t: 'Yıldız-üçgen', k: 2.2 }, soft: { t: 'Yumuşak yol verici', k: 3.0 }, vfd: { t: 'Frekans konvertörü', k: 1.2 } };
export const AUX_KW = 12; // aydınlatma ve prizler (cosφ 0,9)

export const MOTORS0 = [
  { id: 'm1', tag: 'M1', name: 'Kompresör', P: 30, starter: 'yd', on: true },
  { id: 'm2', tag: 'M2', name: 'Havalandırma fanı', P: 15, starter: 'yd', on: true },
  { id: 'm3', tag: 'M3', name: 'Konveyör', P: 11, starter: 'dol', on: true },
];

export const VIEWS = {
  genel: { pos: [26, 17, 32], tgt: [-3, 3, 0] },
  trafo: { pos: [-29, 6, 11], tgt: [-21.5, 2, 0] },
  pano: { pos: [-9, 3.2, -0.5], tgt: [-9.3, 1.3, -7] },
  komp: { pos: [-5, 3.2, -0.5], tgt: [-5.7, 1.3, -7] },
  motor: { pos: [11, 5, 10], tgt: [6, 1, -2] },
  ust: { pos: [0.01, 44, 0.01], tgt: [0, 0, 0] },
};
export const INFO = {
  trafo: { a: [-21.5, 3.4, 0], t: 'Dağıtım trafosu', b: 'Orta gerilimi (OG, 34,5 kV ya da 15,8 kV) 400/230 V alçak gerilime indirir. Tesisin toplam görünür gücü trafo kVA değerini aşmamalıdır; sürekli %80 civarı yüklenme iyi bir hedeftir.', tip: 'Hesap kartında trafo gücünü değiştirin.' },
  pano: { a: [-9.3, 2.4, -6.7], t: 'Ana dağıtım panosu (AGDP)', b: 'Trafodan gelen kablo kesicinin (şalterin) üzerinden barayı besler. Kompanzasyon ve motor kontrol panoları buradan beslenir. Kesicinin anma akımı kabloyu ve trafo akımını kollar.', tip: 'Ana kesiciye tıklayarak tesisi enerjisiz bırakın.' },
  komp: { a: [-5.7, 2.4, -6.7], t: 'Reaktif güç kompanzasyonu', b: 'Motorlar şebekeden aktif güçle birlikte reaktif güç çeker; cosφ düşer. Kondansatör kademeleri bu reaktif gücü yerinde karşılar. Röle, ihtiyaca göre kademeleri otomatik devreye alır. Kullanılmazsa reaktif oranı sınırı aşılınca ceza uygulanır.', tip: 'Kademelerin sayısı yüke göre değişir; motorları kapatıp açın.' },
  mcc: { a: [-2.1, 2.4, -6.7], t: 'Motor kontrol panosu', b: 'Her motorun kendi koruma ve yol verme donanımı vardır: sigorta, kontaktör ve termik röle. Büyük motorlar yıldız-üçgen ya da yumuşak yol vericiyle başlatılarak kalkış akımı sınırlanır.', tip: 'Çekmecelerin üstündeki düğmeye tıklayarak motoru çalıştırıp durdurun.' },
  motor: { a: [6, 2.4, -3], t: 'Asenkron motor', b: 'Üç fazlı kısa devre rotorlu motor. Anma akımı In = P / (√3·U·η·cosφ). Kalkışta doğrudan bağlandığında 6-7 katı akım çeker; bu yüzden yol verme yöntemi seçilir.', tip: 'Motora tıklayarak çalıştırın ya da durdurun.' },
  tava: { a: [3, 4.6, -6.2], t: 'Kablo tavası', b: 'Kablolar tavada düzenli ve soğutulabilir şekilde taşınır. Kesit; yük akımına, ortam sıcaklığına ve grup düzenine göre seçilir. Güç kabloları kontrol kablolarından ayrı tutulur.', tip: 'Kesiti hesap kartından değiştirin.' },
};
export const STEPS = [
  { t: 'Trafo', view: 'trafo', key: 'trafo' },
  { t: 'Ana pano', view: 'pano', key: 'pano' },
  { t: 'Kompanzasyon', view: 'komp', key: 'komp' },
  { t: 'Motorlar', view: 'motor', key: 'motor' },
  { t: 'Kablo tavası', view: 'genel', key: 'tava' },
];

let tt;
export const useInd = create((set, get) => ({
  motors: MOTORS0, mainOn: true, trafoKVA: 630, feederS: 185, feederL: 35, cosTarget: 0.97, comp: true,
  sel: 'm1', walk: false, ghost: false, labels: true, calcOpen: false,
  view: 'genel', nonce: 0, step: -1, info: null, hint: null, toast: null,
  setHint: (hint) => set({ hint }),
  say: (msg, bad = false) => { clearTimeout(tt); set({ toast: { msg, bad } }); tt = setTimeout(() => set({ toast: null }), 3600); },
  show: (key) => { const st = get().step; set({ info: INFO[key] ? { key, ...INFO[key], step: st >= 0 && STEPS[st].key === key ? `Adım ${st + 1}/${STEPS.length} · ${STEPS[st].t}` : null } : null }); },
  closeInfo: () => set({ info: null }),
  goTo: (view) => set((s) => ({ view, nonce: s.nonce + 1 })),
  goStep: (i) => { const n = STEPS.length, k = ((i % n) + n) % n; set((s) => ({ step: k, view: STEPS[k].view, nonce: s.nonce + 1 })); get().show(STEPS[k].key); },
  toggle: (k) => set((s) => ({ [k]: !s[k] })),
  set: (p) => set(p),
  patchMotor: (id, p) => set((s) => ({ motors: s.motors.map((m) => (m.id === id ? { ...m, ...p } : m)) })),
  clickMain: () => { sfx.click(); const on = !get().mainOn; set({ mainOn: on }); get().show('pano'); get().say(on ? 'Ana kesici kapatıldı: tesis enerjilendi.' : 'Ana kesici açıldı: bütün tesis enerjisiz.', !on); },
  clickMotor: (id) => {
    const m = get().motors.find((x) => x.id === id), on = !m.on; sfx.click();
    set((s) => ({ motors: s.motors.map((x) => (x.id === id ? { ...x, on } : x)), sel: id }));
    get().show('motor'); get().say(`${m.tag} ${m.name} ${on ? 'çalıştırıldı' : 'durduruldu'}.`, !on);
  },
}));

/** Güç üçgeni, kompanzasyon, trafo, besleme kablosu ve yol verme hesabı. */
export function analyse(s) {
  const live = s.mainOn;
  const mot = s.motors.map((m) => {
    const Pe = m.P / ETA; // şebekeden çekilen aktif güç (kW)
    const Q = Pe * Math.tan(Math.acos(COS_M));
    const In = (m.P * 1000) / (Math.sqrt(3) * 400 * ETA * COS_M);
    const Ia = In * START[m.starter].k;
    return { ...m, Pe, Q, In, Ia, run: live && m.on };
  });
  const runP = mot.filter((m) => m.run).reduce((a, m) => a + m.Pe, 0);
  const runQ = mot.filter((m) => m.run).reduce((a, m) => a + m.Q, 0);
  const P = live ? runP + AUX_KW : 0;
  const Q = live ? runQ + AUX_KW * Math.tan(Math.acos(0.9)) : 0;
  const S = Math.hypot(P, Q);
  const cos1 = S ? P / S : 1;
  // hedef cosφ için gereken reaktif güç; kademeleri sırayla devreye al
  const need = comp(s, P, Q);
  const Qc = need.q;
  const Q2 = Q - Qc;
  const S2 = Math.hypot(P, Q2);
  const cos2 = S2 ? P / S2 : 1;
  const I1 = S / (Math.sqrt(3) * 0.4), I2 = S2 / (Math.sqrt(3) * 0.4);
  const load = (S2 / s.trafoKVA) * 100, load1 = (S / s.trafoKVA) * 100;
  const ratio1 = P ? Q / P : 0, ratio2 = P ? Q2 / P : 0;
  const penalty = ratio2 > 0.33 || ratio2 < -0.2;
  const Iz = IZ_CU[s.feederS] * 0.8;
  const dU = (Math.sqrt(3) * 0.0225 * s.feederL * I2 * cos2) / s.feederS;
  // seçili motor yol verme: trafo (uk %4,5) + besleme kablosu üzerindeki anlık gerilim düşümü
  const m = mot.find((x) => x.id === s.sel) ?? mot[0];
  const Sst = (Math.sqrt(3) * 0.4 * (m.Ia + (live ? I2 : 0))) ;
  const dUstart = 4.5 * (Sst / s.trafoKVA) + ((Math.sqrt(3) * 0.0225 * s.feederL * (m.Ia + I2) * 0.45) / s.feederS / 400) * 100;
  return { mot, P, Q, S, cos1, Qc, Q2, S2, cos2, I1, I2, load, load1, ratio1, ratio2, penalty, Iz, dU, dUp: (dU / 400) * 100, sel: m, dUstart, stagesOn: need.n, fmt };
}
function comp(s, P, Q) {
  if (!s.comp || !P) return { q: 0, n: STAGES.map(() => false) };
  const want = Math.max(0, P * (Q / P - Math.tan(Math.acos(s.cosTarget))));
  let q = 0;
  const n = STAGES.map((k) => { if (q + k / 2 <= want) { q += k; return true; } return false; });
  return { q, n };
}
export { fmt };
