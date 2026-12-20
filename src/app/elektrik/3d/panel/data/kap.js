 
// Proje Excel dosyasından üretilen hesap modeli ve sahne ayarları (public/elektrik/models/panel/kap.glb ile birlikte kullanılır).
export const CFG = {"title": "KAP-1 Kompanzasyon ve ATS Panosu", "subtitle": "630 kVA trafo, AG 0,4 kV · +K: 6 kademe %7 detuned, 480 V kondansatör · +A: şebeke-jeneratör ATS (Q1 ⟂ Q2)", "code": "KAP-1", "camera": {"pos": [1500, -4800, 2300], "target": [800, 250, 1080]}, "doors": [{"grp": "kapak", "pivot": [0, -22, 100], "side": "left", "max": 110}, {"grp": "kapak2", "pivot": [1600, -22.0, 100], "side": "right", "max": 110}], "xray": ["ral7035"], "controls": [{"id": "P", "label": "Aktif güç (tam yük)", "min": 50, "max": 800, "step": 10, "value": 380.0, "unit": "kW"}, {"id": "cos1", "label": "Mevcut cosφ1", "min": 0.6, "max": 0.95, "step": 0.01, "value": 0.78, "unit": ""}, {"id": "cos2", "label": "Hedef cosφ2", "min": 0.9, "max": 1.0, "step": 0.01, "value": 0.98, "unit": ""}, {"id": "Pmin", "label": "Taban yük (gece / hafta sonu)", "min": 20, "max": 300, "step": 5, "value": 60.0, "unit": "kW"}], "selects": [{"id": "p", "label": "Detuned reaktör oranı p", "value": 0.07, "options": [[0, "Filtresiz (p = 0)"], [0.057, "%5,67 (fr ≈ 210 Hz)"], [0.07, "%7 (fr ≈ 189 Hz)"], [0.14, "%14 (fr ≈ 134 Hz)"]]}, {"id": "UN", "label": "Kondansatör anma gerilimi", "value": "auto", "options": [["auto", "Otomatik (katalog, ≥ Uc,s)"], [400, "400 V"], [415, "415 V"], [440, "440 V"], [480, "480 V"], [525, "525 V"]]}], "facts": [["ADP'de Ik3 / Sk", "15,81 kA / 10,95 MVA"], ["Kademe planı", "1:2:4:4:4:4 (12,5 + 25 + 4 x 50 kvar)"], ["Akım trafosu", "1000/5 A"], ["Jeneratör (ATS)", "330 kVA, kritik yük 260 kVA"], ["ATS aktarma süresi", "18,1 s"], ["Pano", "2 x 800 x 2000 x 600 mm + kaide, RAL 7035"]], "D": {"INP": {"Un": 400.0, "f": 50.0, "Sn": 630.0, "uk": 6.0, "Pcu": 6.5, "SkOG": 500.0, "cQ": 1.1, "cmax": 1.05, "kappa": 56.0, "L_tr": 10.0, "S_tr": 240.0, "n_tr": 3, "x_tr": 0.08, "P": 380.0, "cos1": 0.78, "cos2": 0.98, "Pmin": 60.0, "CTp": 1000.0, "CTs": 5.0, "p": 0.07, "dU_s": 0.05, "dU_m": 0.1, "k_akim": 1.43, "k_sig": 1.6, "t_pano": 40, "n_grup": 2, "key_k": "XLPE-C-3", "resp": 0.65, "lim_ind": 20.0, "lim_cap": 15.0, "cos_role": 0.99, "L_f": 8.0, "S_f": 150.0, "n_f": 2, "key_f": "XLPE-E-3", "t_f": 30, "k_pano": 0.9, "Rp02": 250.0, "q_pl": 1.5, "VsB": 0.73, "th_i": 65.0, "th_f": 200.0, "Tk": 1.0, "k_yuk": 0.8, "Pm": 37.0, "eta_m": 0.93, "cos_m": 0.86, "k_kalkis": 3.0, "xd": 0.2, "dip_lim": 15.0, "In_Q1": 630, "In_Q2": 500, "In_Q02": 630, "Icu_Q": 36.0, "L_g": 40.0, "S_g": 150.0, "n_g": 2, "key_g": "XLPE-E-3", "t_g": 30, "du_g_lim": 1.0, "L_a": 12.0, "S_a": 185.0, "n_a": 2, "key_a": "XLPE-E-3", "t_a": 30, "t_trans_lim": 20.0}, "ST": [{"tag": "K1", "qh": 12.5, "n": 1, "qc": 16.7, "S": 4.0, "Iz": 29.12, "Fu_inst": 32, "Ko_inst": 12.5}, {"tag": "K2", "qh": 25.0, "n": 1, "qc": 33.3, "S": 16.0, "Iz": 68.432, "Fu_inst": 63, "Ko_inst": 25}, {"tag": "K3", "qh": 50.0, "n": 2, "qc": 33.3, "S": 35.0, "Iz": 107.74400000000001, "Fu_inst": 125, "Ko_inst": 50}, {"tag": "K4", "qh": 50.0, "n": 2, "qc": 33.3, "S": 35.0, "Iz": 107.74400000000001, "Fu_inst": 125, "Ko_inst": 50}, {"tag": "K5", "qh": 50.0, "n": 2, "qc": 33.3, "S": 35.0, "Iz": 107.74400000000001, "Fu_inst": 125, "Ko_inst": 50}, {"tag": "K6", "qh": 50.0, "n": 2, "qc": 33.3, "S": 35.0, "Iz": 107.74400000000001, "Fu_inst": 125, "Ko_inst": 50}], "CAPV": [400, 415, 440, 480, 525], "NH": [16, 20, 25, 32, 35, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400], "KONT": [12.5, 16.7, 20, 25, 33.3, 40, 50, 60, 75, 100], "MCCB": [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320, 400, 500, 630, 800, 1000, 1250, 1600], "Sk": 10.954063712980767, "Iz_f": 678.3, "In_Q10": 500}};

export const calc = function (v, CFG) {

const D = CFG.D, I = D.INP, SQ3 = Math.sqrt(3), U = I.Un;
const f = (x, d=2) => (isFinite(x) ? x.toLocaleString('tr-TR', {minimumFractionDigits:d, maximumFractionDigits:d}) : '—');
const nxt = (x, lst) => { for (const a of lst) if (a > x - 1e-4) return a; return null; };
const OK = b => b ? 'ok' : 'bad', TX = b => b ? 'UYGUN' : 'UYGUN DEĞİL';
const G = '#1f9d4c', B = '#d23b30', A = '#c9a227';
const p = +v.p;
const tan1 = Math.sqrt(1 - v.cos1 * v.cos1) / v.cos1, tan2 = Math.sqrt(1 - v.cos2 * v.cos2) / v.cos2;
const Qc = v.P * (tan1 - tan2);
const fr = p > 0 ? I.f / Math.sqrt(p) : Infinity, hr = fr / I.f;
const Ucn = U / (1 - p), Ucs = U * (1 + I.dU_s) / (1 - p), Ucm = U * (1 + I.dU_m) / (1 - p);
const UN = v.UN === 'auto' ? nxt(Ucs, D.CAPV) : +v.UN;
const okUs = UN !== null && Ucs <= UN, okUm = UN !== null && Ucm <= 1.1 * UN;
const okFr = p > 0 && fr > 1.1 * 3 * I.f && fr < 0.9 * 5 * I.f;
const okV = okUs && okUm;
// kademeler
let Qinst = 0, Qmin = Infinity; const st = [];
for (const s of D.ST) {
  const Qn = s.n * s.qc, Qe = UN ? Qn * Math.pow(U / UN, 2) / (1 - p) : NaN, dev = (Qe - s.qh) / s.qh;
  const I1 = Qe * 1000 / (SQ3 * U), Id = I.k_akim * I1, Fu = nxt(I.k_sig * I1, D.NH), Ko = nxt(Qe, D.KONT);
  const okDev = Math.abs(dev) <= 0.05, okCab = s.Iz >= Id, okKo = s.Ko_inst >= Qe - 1e-4, okFu = s.Fu_inst >= I.k_sig * I1 - 1e-4;
  st.push({tag: s.tag, Qn, Qe, dev, I1, Id, Fu, Ko, okDev, okCab, okKo, okFu, Iz: s.Iz, Fu_inst: s.Fu_inst, Ko_inst: s.Ko_inst});
  Qinst += Qe; Qmin = Math.min(Qmin, Qe);
}
const nkomb = Math.round(Qinst / Qmin);
const Itot = Qinst * 1000 / (SQ3 * U), Ifid = I.k_akim * Itot, In_fid = nxt(Ifid, D.MCCB);
const okFid = In_fid !== null && Ifid <= In_fid && In_fid <= D.Iz_f && In_fid <= D.In_Q10;
const tanres = (v.P * tan1 - Qinst) / v.P, ind = 100 * tanres, cos_res = 1 / Math.sqrt(1 + tanres * tanres);
const cap = 100 * (1 - I.resp) * Qmin / v.Pmin, win = (I.lim_ind + I.lim_cap) / 100 * v.Pmin;
const okQ = Qinst >= Qc, okInd = ind <= I.lim_ind, okCap = cap <= I.lim_cap, okWin = Qmin <= win;
const h_res = Math.sqrt(D.Sk * 1000 / Qinst), risk = h_res > 4.5 && h_res < 13.5, okDet = p > 0 || h_res >= 13.5;
const Ck = Qmin * 1000 / (SQ3 * U * (I.CTp / I.CTs));
const okPlan = st.every(s => s.okDev && s.okCab && s.okKo && s.okFu);
const rows = [
  ['tanφ1 → tanφ2', f(tan1, 4) + ' → ' + f(tan2, 4), ''],
  ['Gerekli kompanzasyon Qc = P·(tanφ1 − tanφ2)', f(Qc, 1) + ' kvar', ''],
  ['Rezonans fr = f/√p (hr)', p > 0 ? f(fr, 1) + ' Hz (' + f(hr, 2) + ')' : 'filtresiz', p > 0 ? OK(okFr) : 'warn'],
  ['Kondansatör gerilimi Uc,s = Un·(1+δUs)/(1−p)', f(Ucs, 1) + ' V', ''],
  ['Kondansatör anma gerilimi UN' + (v.UN === 'auto' ? ' (katalog, ≥ Uc,s)' : ' (elle)'), UN ? UN + ' V' : 'liste dışı', OK(okUs)],
  ['Uc,m ≤ 1,10·UN (IEC 60831-1)', f(Ucm, 1) + ' ≤ ' + (UN ? f(1.1 * UN, 0) : '—') + ' V', OK(okUm)],
];
for (const s of st)
  rows.push([s.tag + ': ' + f(s.Qn, 1) + ' kvar @UN → efektif', f(s.Qe, 2) + ' kvar (' + (s.dev >= 0 ? '+' : '') + f(100 * s.dev, 1) + '%)',
             (s.okDev && s.okCab && s.okKo && s.okFu) ? 'ok' : 'bad']);
rows.push(
  ['Kademe planı (sapma ≤ ±%5, kablo, sigorta, kontaktör)', TX(okPlan), OK(okPlan)],
  ['Kurulu efektif güç Qkurulu ≥ Qc', f(Qinst, 1) + ' kvar', OK(okQ)],
  ['En küçük kademe / adım sayısı', f(Qmin, 2) + ' kvar · ' + nkomb + ' adım', ''],
  ['Tam yükte ulaşılan cosφ (tüm kademeler devrede)', f(cos_res, 3) + (tanres < 0 ? ' kapasitif' : ''), tanres < 0 ? 'warn' : ''],
  ['EPDK endüktif oran ≤ %' + f(I.lim_ind, 0), '%' + f(ind, 1), OK(okInd)],
  ['EPDK kapasitif aşım (taban yük) ≤ %' + f(I.lim_cap, 0), '%' + f(cap, 1), OK(okCap)],
  ['En küçük kademe ≤ reaktif pencere', f(Qmin, 1) + ' ≤ ' + f(win, 1) + ' kvar', OK(okWin)],
  ['Filtresiz rezonans mertebesi h = √(Sk/Q)', f(h_res, 2) + (risk ? ' · riskli bölge' : ' · düşük risk'), OK(okDet)],
  ['Röle C/k = Qmin/(√3·Un·kAT)', f(Ck, 3) + ' A', ''],
  ['Fider 1,43·I ≤ In ≤ Iz (-Q10 ' + D.In_Q10 + ' A)', f(Ifid, 1) + ' A → ' + (In_fid || '—') + ' A', OK(okFid)],
);
const glob = okQ && okInd && okCap && okWin;
const hl = {'cihaz -Q10': okFid ? G : B};
for (const s of st) {
  const ok = s.okDev && s.okCab && s.okKo && s.okFu && okV;
  hl['kademe ' + s.tag] = !ok ? B : glob ? G : A;
  hl['reaktor ' + s.tag] = p === 0 ? A : okFr ? G : A;
}
const raw = {tan1, tan2, Qc, fr, hr, Ucn, Ucs, Ucm, UN, Qinst, Qmin, nkomb, Itot, Ifid, In_fid, tanres, ind_pct: ind,
             cos_res, cap_pct: cap, win, h_res, Ck, st};
return {rows, hl, raw};

};
