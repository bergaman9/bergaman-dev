/* eslint-disable */
// Proje Excel dosyasından üretilen hesap modeli ve sahne ayarları (public/elektrik/models/panel/hcp.glb ile birlikte kullanılır).
export const CFG = {"title": "HCP-1 Hidrofor ve CCTV Direk Panoları", "subtitle": "Pompa dairesi HCP-1A (2 x 4 kW, alternans) · 9 m direk: 2 PTZ + 2 PoE kamera, IP67 tepe kutusu · direk dibi HCP-1B: online UPS ve VRLA aküler", "code": "HCP-1", "camera": {"pos": [16500, -14500, 9500], "target": [4200, 2600, 3500]}, "doors": [{"grp": "kapak", "pivot": [-1700.0, 278.0, 250.0], "side": "left", "max": 110}, {"grp": "kapak2", "pivot": [7500.0, 6728.0, 1205.0], "side": "left", "max": 110}], "xray": ["ral7035"], "controls": [{"id": "L", "label": "Linye uzunluğu (ana pano → HCP-1A)", "min": 20, "max": 300, "step": 5, "value": 120.0, "unit": "m"}, {"id": "P_ptz", "label": "PTZ kamera gücü (adet başı, ısıtıcı dahil)", "min": 20, "max": 100, "step": 1, "value": 48.0, "unit": "W"}, {"id": "n_poe", "label": "PoE sabit kamera sayısı", "min": 0, "max": 6, "step": 1, "value": 2, "unit": "adet"}, {"id": "t", "label": "UPS otonomi süresi", "min": 1, "max": 12, "step": 0.5, "value": 4.0, "unit": "h"}, {"id": "rho", "label": "Toprak özdirenci ρ", "min": 10, "max": 500, "step": 5, "value": 50.0, "unit": "Ω·m"}], "selects": [{"id": "S", "label": "Linye kesiti", "value": 10.0, "options": [[4, "NYY 5x4 mm²"], [6, "NYY 5x6 mm²"], [10, "NYY 5x10 mm²"], [16, "NYY 5x16 mm²"], [25, "NYY 5x25 mm²"]]}, {"id": "n_rod", "label": "Topraklama çubuğu sayısı (2 m, Ø19)", "value": 4, "options": [[1, "1 çubuk (η 1,00)"], [2, "2 çubuk (η 0,85)"], [3, "3 çubuk (η 0,78)"], [4, "4 çubuk (η 0,72)"], [5, "5 çubuk (η 0,68)"], [6, "6 çubuk (η 0,65)"], [8, "8 çubuk (η 0,60)"], [10, "10 çubuk (η 0,56)"]]}], "facts": [["Pompa", "2 x 4 kW, In 7,53 A, MKŞ 6–10 A"], ["Hidrolik güç / gerekli mil", "1,47 / 2,73 kW"], ["Sistem kullanılabilirliği (N+1)", "%99,9994"], ["Linye koruma", "C25 A, TN-S, toprak altı boru"], ["HCP-1B", "600 x 1000 x 400 mm IP55, kaideli"], ["Not", "Pompa dairesi kesit görünüş; site yerleşimi temsilidir"]], "D": {"LIN": {"U": 400.0, "U0": 230.0, "kappa": 56.0, "k_hot": 1.2, "c_min": 0.95, "Zs_up": 0.2, "L": 120.0, "x_c": 0.08, "key": "PVC-D1-3", "k1": 1.0, "k2": 1.0, "du_lim": 3.0, "du_start": 10.0, "In": 25.0, "kmag": 10.0, "cos_k": 0.35}, "PM": {"Pel": 4540.295119182747, "In": 7.532587957645123, "Ia": 58.754186069631956, "cos": 0.87}, "DCL": [{"ad": "PTZ kamera 1 (ısıtıcı dahil)", "tag": "-F21", "P": 48.0, "kind": "PTZ", "L": 6.0, "S": 1.5, "Iz": 19.5}, {"ad": "PTZ kamera 2 (ısıtıcı dahil)", "tag": "-F22", "P": 48.0, "kind": "PTZ", "L": 6.0, "S": 1.5, "Iz": 19.5}, {"ad": "PoE switch (8 port, endüstriyel)", "tag": "-F23", "P": null, "kind": "SW", "L": 1.0, "S": 1.5, "Iz": 19.5}, {"ad": "Fiber ortam dönüştürücü", "tag": "-F24", "P": 5.0, "kind": "DC", "L": 1.0, "S": 1.5, "Iz": 19.5}], "POE": {"n": 2, "P_pd": 12.95, "P_pse": 15.4, "P_sw": 10.0, "eta_boost": 0.9}, "PSU": {"eta": 0.9, "In": 10.0, "k_lim": 1.5, "k_load": 0.8, "k_trip": 3.0, "sizes": [2.5, 5.0, 10.0, 20.0]}, "DC_FUSE": [0.5, 1.0, 2.0, 3.0, 4.0, 6.0, 8.0, 10.0], "DC": {"du_lim": 3.0, "k_f": 1.25}, "UDC": 24.0, "UPS": {"P_heat": 50.0, "k_gel": 1.3, "pf_load": 0.95, "k_load": 0.8, "t": 4.0, "U_bat": 36.0, "eta_inv": 0.88, "DoD": 0.8, "k_age": 1.25, "k_temp": 1.1, "eta_ups": 0.9, "I_ch_max": 6.0, "U_cell": 2.25, "n_cell": 18, "k_rch": 1.2}, "UPS_LIST": [[1000, 900], [1500, 1350], [2000, 1800], [3000, 2700]], "AH_LIST": [7, 9, 12, 18, 26, 40, 55, 65, 75, 100, 120, 150, 200], "SUB": {"L_B": 20.0, "S_B": 4.0, "In_B": 10.0, "P_auxB": 100.0, "L_P": 15.0, "S_P": 2.5, "In_P": 6.0, "k_inv": 2.5, "In_ups_out": null}, "AUX": {"P_ctrl": 30.0, "P_heatA": 50.0, "P_socket": 1000.0}, "TOP": {"rho": 50.0, "L": 2.0, "d": 0.019, "R_hedef": 10.0}, "ETA_ROD": [[1, 1.0], [2, 0.85], [3, 0.78], [4, 0.72], [5, 0.68], [6, 0.65], [8, 0.6], [10, 0.56]], "ETA": {"1": 1.0, "2": 0.85, "3": 0.78, "4": 0.72, "5": 0.68, "6": 0.65, "8": 0.6, "10": 0.56}, "NROD": 10, "SECL": [4, 6, 10, 16, 25], "IZL": [30, 38, 50, 64, 82], "UPS_inst": [1000, 900], "Ah_inst": 65}};

export const calc = function (v, CFG) {

const D = CFG.D, L_ = D.LIN, SQ3 = Math.sqrt(3), U = L_.U, U0 = L_.U0, k = L_.kappa;
const f = (x, d=2) => (isFinite(x) ? x.toLocaleString('tr-TR', {minimumFractionDigits:d, maximumFractionDigits:d}) : '—');
const nxt = (x, lst) => { for (const a of lst) if (a > x - 1e-4) return a; return null; };
const OK = b => b ? 'ok' : 'bad', TX = b => b ? 'UYGUN' : 'UYGUN DEĞİL';
const G = '#1f9d4c', B = '#d23b30', A = '#c9a227';
// ---- direk tepesi 24 V DC
const poe_in = D.POE.P_sw + v.n_poe * D.POE.P_pse / D.POE.eta_boost;
const loads = D.DCL.map(d => ({...d, P: d.kind === 'SW' ? poe_in : (d.kind === 'PTZ' ? v.P_ptz : d.P)}));
let P_dc = 0, okDC = true, maxE = 0, maxFu = 0;
for (const d of loads) {
  d.I = d.P / D.UDC; d.e = 2 * d.L * d.I / (k * d.S) / D.UDC * 100; d.Inf = nxt(D.DC.k_f * d.I, D.DC_FUSE);
  P_dc += d.P; maxE = Math.max(maxE, d.e); maxFu = Math.max(maxFu, d.Inf || Infinity);
  okDC = okDC && d.Inf !== null && d.Inf <= d.Iz && d.e <= D.DC.du_lim;
}
const I_dc = P_dc / D.UDC, psu_req = I_dc / D.PSU.k_load, psu_In = nxt(psu_req, D.PSU.sizes);
const okPsu = psu_req <= D.PSU.In && D.PSU.k_lim * D.PSU.In >= D.PSU.k_trip * maxFu;
const P_psu_in = P_dc / D.PSU.eta;
// ---- UPS ve akü
const u = D.UPS;
const P_pole = P_psu_in + u.P_heat, P_des = P_pole * u.k_gel, S_req = P_des / u.pf_load / u.k_load, P_req = P_des / u.k_load;
let ups = null; for (const [va, w] of D.UPS_LIST) if (va > S_req - 1e-4 && w > P_req - 1e-4) { ups = [va, w]; break; }
const okUpsInst = D.UPS_inst[0] >= S_req && D.UPS_inst[1] >= P_req;
const kf = u.k_age * u.k_temp, Ecap = u.U_bat * u.eta_inv * u.DoD;
const Ah_req = P_des * v.t * kf / Ecap, Ah = nxt(Ah_req, D.AH_LIST);
const t_inst = D.Ah_inst * Ecap / (P_des * kf), okBat = t_inst >= v.t - 1e-9;
const Ahx = Ah || Ah_req, I_ch = Math.min(0.1 * Ahx, u.I_ch_max), P_ch = I_ch * u.U_cell * u.n_cell;
const t_rch = Ahx * u.DoD / I_ch * u.k_rch, P_ups_in = P_des / u.eta_ups + P_ch;
// ---- linye (ana pano -> HCP-1A)
const pm = D.PM;
const I3 = pm.Pel / (SQ3 * U * pm.cos);
const ph = {L1: I3 + P_ups_in / (U0 * 0.95), L2: I3 + D.SUB.P_auxB / U0 + (D.AUX.P_ctrl + D.AUX.P_heatA) / (U0 * 0.95),
            L3: I3 + D.AUX.P_socket / U0};
const Ib = Math.max(ph.L1, ph.L2, ph.L3);
const P_tot = pm.Pel + P_ups_in + D.SUB.P_auxB + D.AUX.P_ctrl + D.AUX.P_heatA + D.AUX.P_socket;
const sk = Math.sqrt(1 - L_.cos_k * L_.cos_k), Xp = L_.x_c / 1000, others = Ib - pm.In;
function lin(S) {
  const Iz = D.IZL[D.SECL.indexOf(S)] * L_.k1 * L_.k2, e = 100 * v.L * P_tot / (k * S * U * U);
  const Zs = L_.Zs_up + 2 * v.L * L_.k_hot / (k * S), Ik1 = L_.c_min * U0 / Zs, Rp = 1 / (k * S);
  const es = SQ3 * v.L * (pm.Ia * (Rp * L_.cos_k + Xp * sk) + others * (Rp * pm.cos + Xp * Math.sqrt(1 - pm.cos * pm.cos))) / U * 100;
  return {S, Iz, e, Zs, Ik1, es, okI: Ib <= L_.In && L_.In <= Iz, okE: e <= L_.du_lim, okK: Ik1 >= L_.kmag * L_.In, okS: es <= L_.du_start};
}
const c = lin(v.S), okLin = c.okI && c.okE && c.okK && c.okS;
let Smin = null; for (const S of D.SECL) { const q = lin(S); if (q.okI && q.okE && q.okK && q.okS) { Smin = S; break; } }
// ---- topraklama
const t = D.TOP, R1 = v.rho / (2 * Math.PI * t.L) * Math.log(4 * t.L / t.d);
const eta = D.ETA[String(v.n_rod)], Rn = R1 / (v.n_rod * eta), okR = Rn <= t.R_hedef;
let nreq = null; for (const [n, e] of D.ETA_ROD) if (R1 / (n * e) <= t.R_hedef) { nreq = n; break; }
const rows = [
  ['Linye Ib (en yüklü faz) ≤ In ' + L_.In + ' A ≤ Iz', f(Ib, 2) + ' ≤ ' + L_.In + ' ≤ ' + f(c.Iz, 0) + ' A', OK(c.okI)],
  ['Linye gerilim düşümü (NYY 5x' + v.S + ', ' + v.L + ' m)', '%' + f(c.e, 2) + ' ≤ %' + f(L_.du_lim, 0), OK(c.okE)],
  ['HCP-1A girişinde Ik1 ≥ 10·In (Zs ' + f(c.Zs, 3) + ' Ω)', f(c.Ik1, 0) + ' / ' + f(L_.kmag * L_.In, 0) + ' A', OK(c.okK)],
  ['Pompa kalkışında gerilim düşümü (Ia ' + f(pm.Ia, 1) + ' A)', '%' + f(c.es, 2) + ' ≤ %' + f(L_.du_start, 0), OK(c.okS)],
  ['En küçük uygun linye kesiti', Smin ? Smin + ' mm²' : '25 mm² yetmez', Smin ? '' : 'bad'],
  ['Direk DC yükü (2 PTZ + PoE ' + v.n_poe + ' kamera + dönüştürücü)', f(P_dc, 1) + ' W · ' + f(I_dc, 2) + ' A', ''],
  ['24 V güç kaynağı gerekli / tepe kutusunda ' + D.PSU.In + ' A', (psu_In ? f(psu_In, 1) + ' A' : 'liste dışı') + ' · yük %' + f(100 * I_dc / D.PSU.In, 0), OK(okPsu)],
  ['PTZ hattı gerilim düşümü (24 V, 1,5 mm²) / en büyük sigorta', '%' + f(maxE, 2) + ' · ' + (isFinite(maxFu) ? f(maxFu, 1) + ' A' : 'liste dışı'), OK(okDC)],
  ['UPS tasarım yükü (ısıtıcı + %30 gelişme payı)', f(P_des, 1) + ' W', ''],
  ['UPS gerekli (S ' + f(S_req, 0) + ' VA, P ' + f(P_req, 0) + ' W)', ups ? ups[0] + ' VA / ' + ups[1] + ' W' : 'liste dışı', ups ? '' : 'bad'],
  ['Panodaki UPS ' + D.UPS_inst[0] + ' VA / ' + D.UPS_inst[1] + ' W', TX(okUpsInst), OK(okUpsInst)],
  ['Akü gerekli Ah (' + f(v.t, 1) + ' h, 36 V, yaşlanma + sıcaklık)', f(Ah_req, 1) + ' Ah → ' + (Ah ? Ah + ' Ah' : 'liste dışı'), Ah ? '' : 'bad'],
  ['Panodaki 3 x 12 V ' + D.Ah_inst + ' Ah ile otonomi', f(t_inst, 2) + ' h ≥ ' + f(v.t, 1) + ' h', OK(okBat)],
  ['Şarj akımı / yeniden şarj süresi', f(I_ch, 1) + ' A · ' + f(t_rch, 1) + ' h', ''],
  ['UPS giriş gücü (şarj dahil)', f(P_ups_in, 0) + ' W', ''],
  ['Tek çubuk yayılma direnci R1 (ρ ' + v.rho + ' Ω·m, 2 m)', f(R1, 2) + ' Ω', ''],
  [v.n_rod + ' çubuk (η ' + f(eta, 2) + ') toplam direnç ≤ ' + f(t.R_hedef, 0) + ' Ω', f(Rn, 2) + ' Ω', OK(okR)],
  ['Hedef için gereken en az çubuk', nreq ? nreq + ' adet' : '10 çubuk yetmez (iletken/kimyasal gerekir)', nreq ? '' : 'bad'],
];
const hl = {
  'pano HCP-1A': (c.okI && c.okE && c.okK) ? G : B,
  'pompa P1': c.okS ? G : B, 'pompa P2': c.okS ? G : B,
  'cihaz tepe kutusu': (okPsu && okDC) ? G : B,
  'cihaz -U1': okUpsInst ? G : B,
  'cihaz -GB1': okBat ? G : (Ah ? A : B),
};
for (let i = 1; i <= D.NROD; i++) if (i <= v.n_rod) hl['cubuk ' + String(i).padStart(2, '0')] = okR ? G : B;
const raw = {poe_in, P_dc, I_dc, psu_req, psu_In, P_psu_in, P_pole, P_des, S_req, P_req, ups_va: ups && ups[0], ups_w: ups && ups[1],
             Ah_req, Ah, I_ch, P_ch, t_rch, P_ups_in, Ib, P_tot, Iz: c.Iz, e: c.e, Zs: c.Zs, Ik1: c.Ik1, es: c.es, Smin, R1, Rn, nreq,
             dc: loads.map(d => [d.P, d.I, d.e, d.Inf])};
return {rows, hl, raw};

};
