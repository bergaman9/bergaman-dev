 
// Proje Excel dosyasından üretilen hesap modeli ve sahne ayarları (public/elektrik/models/panel/mkp.glb ile birlikte kullanılır).
export const CFG = {"title": "MKP-1 Motor Kumanda Panosu", "subtitle": "AG 0,4 kV TN-S · M1 DOL 5,5 kW · M2 ileri-geri 3 kW · M3 yıldız-üçgen 22 kW · 230 V AC kumanda", "code": "MKP-1", "camera": {"pos": [1900, -2900, 2150], "target": [330, 60, 760]}, "doors": [{"grp": "kapak", "pivot": [0, -22, 100], "side": "left", "max": 110}], "xray": ["ral7035"], "selects": [{"id": "mot", "label": "Motor", "value": "M3", "presets": {"M1": {"P": 5.5, "L": 30.0, "S": 2.5, "st": "DOL"}, "M2": {"P": 3.0, "L": 25.0, "S": 2.5, "st": "DOL"}, "M3": {"P": 22.0, "L": 35.0, "S": 10.0, "st": "YD"}}, "options": [["M1", "M1 · Santrifüj pompa (arıtma besleme)"], ["M2", "M2 · Bant konveyör (ileri-geri)"], ["M3", "M3 · Aspiratör fanı (yıldız-üçgen)"]]}, {"id": "st", "label": "Yol verme tipi", "value": "YD", "options": [["DOL", "Doğrudan (DOL)"], ["YD", "Yıldız-üçgen (Y-Δ)"]]}, {"id": "S", "label": "Motor kablosu kesiti", "value": 10.0, "options": [[1.5, "NYY 4x1,5 mm²"], [2.5, "NYY 4x2,5 mm²"], [4, "NYY 4x4 mm²"], [6, "NYY 4x6 mm²"], [10, "NYY 4x10 mm²"], [16, "NYY 4x16 mm²"], [25, "NYY 4x25 mm²"]]}], "controls": [{"id": "P", "label": "Motor gücü", "min": 1, "max": 45, "step": 0.5, "value": 22.0, "unit": "kW"}, {"id": "L", "label": "Motor kablosu uzunluğu", "min": 5, "max": 150, "step": 1, "value": 35.0, "unit": "m"}], "facts": [["Besleme", "N2XH 4x25 mm², 25 m"], ["MKP'de Ik3", "9,13 kA"], ["Toplam ΣIn (proje)", "57,5 A"], ["Ana şalter", "80 A, 25 kA"], ["Kumanda trafosu", "160 VA, 400/230 V"], ["Pano", "800 x 1200 x 300 mm + kaide, IP54"], ["Not", "η, cosφ ve Ia/In seçili motorun katalog değerinde tutulur"]], "D": {"INP": {"U": 400.0, "U0": 230.0, "kappa": 56.0, "k_hot": 1.2, "c_max": 1.05, "c_min": 0.95, "Ik_up": 15.0, "Zs_up": 0.1, "L_feed": 25.0, "S_feed": 25.0, "x_c": 0.08, "key_feed": "XLPE-E-3", "t_feed": 35, "n_feed": 3, "cos_k": 0.35, "alpha": 2.5, "du_run": 3.0, "du_start": 10.0, "Icu_main": 25.0, "Icu_mks": 50.0, "Im_fac": 13.0, "pk_fac": 2.0, "sel_m": 1.05, "k1": 0.94, "k2": 0.75}, "M": {"M1": {"P": 5.5, "eta": 0.896, "cos": 0.83, "kI": 7.5, "S": 2.5, "L": 30.0, "st": "DOL"}, "M2": {"P": 3.0, "eta": 0.877, "cos": 0.8, "kI": 7.0, "S": 2.5, "L": 25.0, "st": "DOL"}, "M3": {"P": 22.0, "eta": 0.93, "cos": 0.84, "kI": 7.5, "S": 10.0, "L": 35.0, "st": "YD"}}, "INST": {"M1": {"mks": "-Q11", "mk": [9.0, 14.0], "km": [["-KM1", "L", 12]], "th": null}, "M2": {"mks": "-Q21", "mk": [6.0, 10.0], "km": [["-KM21", "L", 9], ["-KM22", "L", 9]], "th": null}, "M3": {"mks": "-Q31", "mk": [37.0, 50.0], "km": [["-KM3", "L", 25], ["-KD3", "D", 25], ["-KY3", "Y", 18]], "th": ["-F31", 17.0, 25.0]}}, "MKS_R": [[4.0, 6.3], [6.0, 10.0], [9.0, 14.0], [13.0, 18.0], [17.0, 23.0], [20.0, 25.0], [24.0, 32.0], [30.0, 40.0], [37.0, 50.0], [48.0, 65.0]], "TH_R": [[1.0, 1.6], [1.6, 2.5], [2.5, 4.0], [4.0, 6.0], [5.5, 8.0], [7.0, 10.0], [9.0, 13.0], [12.0, 18.0], [17.0, 25.0], [23.0, 32.0], [30.0, 40.0], [37.0, 50.0], [48.0, 65.0]], "KONT": [9, 12, 18, 25, 32, 38, 50, 65, 80, 95], "SEC": [1.5, 2.5, 4, 6, 10, 16, 25], "IZ": [18.5, 25, 34, 43, 60, 80, 101], "Zs_p": 0.14285714285714285, "I1": 0.4, "MCCB": [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320, 400, 500, 630, 800, 1000, 1250, 1600], "Iz_feed": 96.3168, "In_Q0": 80, "YD": {"J_fan": 2.4, "J_mot": 0.14, "n_n": 1470.0, "kT": 2.2, "kL": 0.9, "f_sp": 0.9, "marj": 1.3, "t_min": 5.0, "t_max": 10.0}}};

export const calc = function (v, CFG) {

const D = CFG.D, I = D.INP, SQ3 = Math.sqrt(3);
const f = (x, d=2) => (isFinite(x) ? x.toLocaleString('tr-TR', {minimumFractionDigits:d, maximumFractionDigits:d}) : '—');
const nxt = (x, lst) => { for (const a of lst) if (a > x - 1e-4) return a; return null; };
const pick = (x, tbl) => { for (const r of tbl) if (r[1] > I.sel_m * x - 1e-4) return r; return null; };
const Rf = 1 / (I.kappa * I.S_feed), Xf = I.x_c / 1000, sk = Math.sqrt(1 - I.cos_k * I.cos_k);
const OK = b => b ? 'ok' : 'bad', TX = b => b ? 'UYGUN' : 'UYGUN DEĞİL';
// tüm motorlar: seçili motor kaydırıcı değerleriyle, diğerleri proje değerleriyle
const ms = {};
for (const t of Object.keys(D.M)) {
  const m = D.M[t], sel = (t === v.mot);
  const P = sel ? v.P : m.P, L = sel ? v.L : m.L, S = sel ? v.S : m.S, yd = sel ? (v.st === 'YD') : (m.st === 'YD');
  const In = P * 1000 / (SQ3 * I.U * m.eta * m.cos), Pel = P * 1000 / m.eta, Ia = m.kI * In, Ial = yd ? Ia / 3 : Ia;
  const helper = In * (Rf * m.cos + Xf * Math.sqrt(1 - m.cos * m.cos));
  ms[t] = {m, P, L, S, yd, In, Pel, Ia, Ial, helper, pay: Math.max(0, Ial / I.alpha - In)};
}
const x = ms[v.mot], m = x.m, In = x.In, yd = x.yd, inst = D.INST[v.mot];
let sumIn = 0, Pelt = 0, hs = 0, pay = 0;
for (const t in ms) { sumIn += ms[t].In; Pelt += ms[t].Pel; hs += ms[t].helper; pay = Math.max(pay, ms[t].pay); }
// MKŞ (gerekli aralık; manyetik eşik)
const mk = pick(In, D.MKS_R);
const Im = mk ? I.Im_fac * mk[1] : NaN, Ipk = I.pk_fac * x.Ia, okIm = Im >= Ipk;
const okMkInst = inst.mk[0] <= In && In <= inst.mk[1];
// kontaktörler
const kRows = []; let okK = true; const hl = {};
for (const [tag, role, Ie0] of inst.km) {
  if (!yd && role !== 'L') { kRows.push([tag + ' (' + (role === 'D' ? 'üçgen' : 'yıldız') + ')', 'devre dışı (DOL)', 'warn']); hl['cihaz ' + tag] = '#c9a227'; continue; }
  const fac = !yd ? 1 : (role === 'Y' ? 1 / 3 : 1 / SQ3);
  const Ireq = In * fac, Ie = nxt(Ireq, D.KONT), ok = Ie !== null && Ie0 >= Ireq;
  okK = okK && ok;
  kRows.push([tag + ' AC-3: gerekli ≥ ' + f(Ireq) + ' A', (Ie ? Ie + ' A' : 'liste dışı') + ' · panoda ' + Ie0 + ' A', OK(ok)]);
  hl['cihaz ' + tag] = ok ? '#1f9d4c' : '#d23b30';
}
if (yd && inst.km.length === 1) kRows.push(['Y-Δ için KΔ ve KY kontaktörü', 'panoda yok, eklenmeli', 'bad']);
// aşırı yük ayarı
const Ib = yd ? In / SQ3 : In, Ir = Ib;
let thRow = null, okTh = true;
if (yd) {
  const th = pick(Ir, D.TH_R);
  if (inst.th) { okTh = inst.th[1] <= Ir && Ir <= inst.th[2]; hl['cihaz ' + inst.th[0]] = okTh ? '#1f9d4c' : '#d23b30'; }
  else okTh = false;
  thRow = ['Termik (faz sargısında) Ir = In/√3 = ' + f(Ir) + ' A', (th ? f(th[0], 0) + '–' + f(th[1], 0) + ' A' : 'liste dışı') +
           (inst.th ? ' · panoda ' + f(inst.th[1], 0) + '–' + f(inst.th[2], 0) + ' A' : ' · panoda yok'), OK(okTh)];
} else if (inst.th) hl['cihaz ' + inst.th[0]] = '#c9a227';
// kablo
const si = D.SEC.indexOf(v.S), Iz = D.IZ[si] * I.k1 * I.k2, okIz = Ib <= Ir && Ir <= Iz;
const Seff = yd ? 1.5 * v.S : v.S;
const duB = 100 * v.L * x.Pel / (I.kappa * Seff * I.U * I.U);
const duF = 100 * I.L_feed * Pelt / (I.kappa * I.S_feed * I.U * I.U);
const duT = duB + duF, okDu = duT <= I.du_run;
const Rb = 1 / (I.kappa * v.S);
const dusB = SQ3 * x.Ial * v.L * (Rb * I.cos_k + Xf * sk) / I.U * 100;
const dusF = SQ3 * I.L_feed * (x.Ial * (Rf * I.cos_k + Xf * sk) + (hs - x.helper)) / I.U * 100;
const dusT = dusB + dusF, okDus = dusT <= I.du_start;
const Zs = D.Zs_p + 2 * v.L * I.k_hot / (I.kappa * v.S), Ik1 = I.c_min * I.U0 / Zs, okIk = Ik1 >= Im;
// ana şalter
const IbTot = sumIn + D.I1, Ireq = IbTot + pay, InMain = nxt(Ireq, D.MCCB);
const okMain = InMain !== null && IbTot <= InMain && InMain <= D.Iz_feed;
const okMainInst = Ireq <= D.In_Q0 && D.In_Q0 <= D.Iz_feed;
const rows = [
  ['Motor anma akımı In (η ' + f(m.eta, 3) + ', cosφ ' + f(m.cos, 2) + ')', f(In) + ' A', ''],
  ['Kalkış akımı (hat) ' + (yd ? 'Ia/3, Y-Δ' : 'Ia, DOL'), f(x.Ial, 1) + ' A  (' + f(x.Ial / In, 1) + '·In)', ''],
  ['MKŞ ' + inst.mks + ' gerekli aralık / ayar', (mk ? f(mk[0], 0) + '–' + f(mk[1], 0) + ' A' : 'liste dışı') + ' · ' + f(In, 1) + ' A', mk ? '' : 'bad'],
  ['Panodaki ' + inst.mks + ' (' + f(inst.mk[0], 0) + '–' + f(inst.mk[1], 0) + ' A)', okMkInst ? 'UYGUN' : 'DEĞİŞTİRİLMELİ', OK(okMkInst)],
  ['Manyetik eşik Im ≥ tepe kalkış Ipk', f(Im, 0) + ' ≥ ' + f(Ipk, 0) + ' A', OK(okIm)],
  ...kRows,
];
if (thRow) rows.push(thRow); else rows.push(['Aşırı yük ayarı (MKŞ termik) Ir = In', f(Ir) + ' A', '']);
rows.push(
  ['Kablo Iz (k1 ' + f(I.k1, 2) + ' · k2 ' + f(I.k2, 2) + '), Ib ≤ Ir ≤ Iz', f(Ib, 1) + ' / ' + f(Iz, 1) + ' A', OK(okIz)],
  ['Sürekli gerilim düşümü (besleme + motor)', '%' + f(duT, 3) + ' ≤ %' + f(I.du_run, 0), OK(okDu)],
  ['Kalkışta gerilim düşümü', '%' + f(dusT, 2) + ' ≤ %' + f(I.du_start, 0), OK(okDus)],
  ['Motor ucunda Ik1 ≥ Im (Zs ' + f(Zs, 3) + ' Ω)', f(Ik1, 0) + ' / ' + f(Im, 0) + ' A', OK(okIk)],
);
const raw = {In, Ia_l: x.Ial, mk_a: mk && mk[0], mk_b: mk && mk[1], Im, Ipk, Ir, Iz, du_t: duT, dus_t: dusT, Zs, Ik1,
             I_req: Ireq, In_main: InMain, Ib_tot: IbTot, du_f: duF, okAll: okIm && okIz && okDu && okDus && okIk && okMain};
for (const r of kRows) raw[r[0].split(' ')[0]] = r[1];
if (yd && v.mot === 'M3') {
  const Y = D.YD, w = 2 * Math.PI * Y.n_n / 60, Tn = v.P * 1000 / w, TY = Y.kT * Tn / 3, TL = Y.kL * Tn / 3;
  const tacc = (Y.J_fan + Y.J_mot) * Y.f_sp * w / (TY - TL), tset = Math.ceil(tacc * Y.marj);
  const okT = tset >= Y.t_min && tset <= Y.t_max;
  rows.push(['Y-Δ yol alma süresi / -KT3 ayarı', f(tacc, 2) + ' s → ' + tset + ' s', OK(okT)]);
  raw.tacc = tacc; raw.tset = tset;
  hl['cihaz -KT3'] = okT ? '#1f9d4c' : '#d23b30';
}
rows.push(
  ['Ana şalter: ΣIn + I1 + kalkış payı', f(Ireq, 1) + ' A → ' + (InMain || '—') + ' A', OK(okMain)],
  ['Panodaki -Q0 ' + D.In_Q0 + ' A (besleme Iz ' + f(D.Iz_feed, 1) + ' A)', TX(okMainInst), OK(okMainInst)],
);
hl['cihaz ' + inst.mks] = (okMkInst && okIm && okIk && okIz) ? '#1f9d4c' : '#d23b30';
hl['cihaz -X1'] = (okIz && okDu && okDus) ? '#1f9d4c' : '#d23b30';
hl['cihaz -Q0'] = okMainInst ? '#1f9d4c' : '#d23b30';
return {rows, hl, raw};

};
