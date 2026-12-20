/* eslint-disable */
// Proje Excel dosyasından üretilen hesap modeli ve sahne ayarları (public/elektrik/models/panel/evs.glb ile birlikte kullanılır).
export const CFG = {"title": "EVS-1 Otopark EV Şarj Dağıtım Panosu", "subtitle": "6 x 22 kW AC (Mod 3, Tip 2) · Dinamik yük yönetimi (DLM) 80 kW · 400 V TN-S · Seviye 5", "code": "EVS-1", "camera": {"pos": [15100.0, 2500.0, 4300], "target": [7800.0, 10500.0, 1300]}, "doors": [{"grp": "kapak", "pivot": [4200.0, 10678.0, 900], "side": "left", "max": 110}], "xray": ["ral7035"], "selects": [{"id": "scn", "label": "Bina yükü senaryosu", "options": [["60", "Gündüz (bina yükü düşük) · 60 A"], ["130", "Akşam (bina yükü orta) · 130 A"], ["165", "Pik (bina yükü yüksek) · 165 A"]], "value": "60", "presets": {"60": {"Ib": 60.0}, "130": {"Ib": 130.0}, "165": {"Ib": 165.0}}}, {"id": "lin", "label": "İncelenen linye", "options": [["EV1", "EV1 · 10 m · L1-L2-L3"], ["EV2", "EV2 · 12 m · L2-L3-L1"], ["EV3", "EV3 · 15 m · L3-L1-L2"], ["EV4", "EV4 · 17 m · L1-L2-L3"], ["EV5", "EV5 · 20 m · L2-L3-L1"], ["EV6", "EV6 · 22 m · L3-L1-L2"]], "value": "EV1", "presets": {"EV1": {"L": 10}, "EV2": {"L": 12}, "EV3": {"L": 15}, "EV4": {"L": 17}, "EV5": {"L": 20}, "EV6": {"L": 22}}}, {"id": "S", "label": "Linye kesiti", "options": [[6.0, "N2XH 5x6 mm²"], [10.0, "N2XH 5x10 mm²"], [16.0, "N2XH 5x16 mm²"]], "value": 10.0}], "controls": [{"id": "n", "label": "Bağlı araç sayısı", "min": 0, "max": 6, "step": 1, "value": 6, "unit": "araç"}, {"id": "Ib", "label": "Bina yükü (şarj hariç)", "min": 0, "max": 220, "step": 5, "value": 60.0, "unit": "A"}, {"id": "Plim", "label": "Şarj panosu güç sınırı", "min": 30, "max": 140, "step": 5, "value": 80.0, "unit": "kW"}, {"id": "Ibmax", "label": "Bina bağlantı akım sınırı", "min": 100, "max": 400, "step": 10, "value": 200.0, "unit": "A"}, {"id": "L", "label": "Linye uzunluğu", "min": 5, "max": 80, "step": 1, "value": 10, "unit": "m"}], "facts": [["Şarj noktası", "6 x 22 kW (32 A, 3F)"], ["DLM yokken talep / In", "133,0 kW / 200 A"], ["DLM ile pano akımı", "115,5 A"], ["Besleme", "N2XH 4x50+25 mm², 45 m, 125 A"], ["Linye koruma", "4P C40 + 40 A 30 mA Tip A + RDC-DD 6 mA"], ["Ik3 (EVS barası)", "9,16 kA"], ["Renkler", "yeşil: şarj ediyor · sarı: kuyrukta"]]};

export const calc = function (v, CFG) {
const K = {"U": 400.0, "U0": 230.0, "cos": 1.0, "kappa": 56.0, "k_hot": 1.2, "c_min": 0.95, "I_cp": 32.0, "I_min": 6.0, "k_dlm": 0.95, "L_feed": 45.0, "S_feed": 50.0, "du_lim": 3.0, "In_mcb": 40, "Zs_p": 0.15785714285714286, "n_cp": 6, "IZ": {"6": 37.324799999999996, "10": 51.839999999999996, "16": 69.12}, "CP": ["EV1", "EV2", "EV3", "EV4", "EV5", "EV6"]};

const f = (x, d=1) => Number(x).toLocaleString('tr-TR', {minimumFractionDigits:d, maximumFractionDigits:d});
const n = Math.round(v.n), S = Number(v.S);
const Ilim = v.Plim*1000/(Math.sqrt(3)*K.U*K.cos);
const avail = Math.max(0, Math.min(K.k_dlm*Ilim, K.k_dlm*v.Ibmax - v.Ib));
const act = Math.min(n, Math.floor(avail/K.I_min + 1e-9));
const Ip = act === 0 ? 0 : Math.min(K.I_cp, avail/act);
const wait = n - act;
const tot = act*Ip;
const Pkw = Math.sqrt(3)*K.U*tot*K.cos/1000;
const durum = n === 0 ? 'BOŞTA' : wait > 0 ? 'KUYRUK' : (Ip < K.I_cp - 1e-9 ? 'KISILDI' : 'TAM GÜÇ');
const ok6 = act === 0 || Ip >= K.I_min - 1e-9;
const okTot = tot <= avail + 0.001;
const Ibina = v.Ib + tot;
const okBina = Ibina <= v.Ibmax + 1e-9;
// linye
const Iz = K.IZ[String(Math.round(S))];
const okI = K.I_cp <= K.In_mcb && K.In_mcb <= Iz;
const duFeed = 100*K.L_feed*v.Plim*1000/(K.kappa*K.S_feed*K.U*K.U);
const du = 100*v.L*Math.sqrt(3)*K.U*K.I_cp*K.cos/(K.kappa*S*K.U*K.U);
const dut = du + duFeed;
const okU = dut <= K.du_lim;
const Zs = K.Zs_p + 2*v.L*K.k_hot/(K.kappa*S);
const Ik1 = K.c_min*K.U0/Zs, Ia = 10*K.In_mcb;
const okA = Ik1 >= Ia;
const hl = {};
for (let k = 0; k < K.CP.length; k++) {
  if (k < act) hl['istasyon ' + K.CP[k]] = '#1f9d4c';
  else if (k < n) hl['istasyon ' + K.CP[k]] = '#e0a800';
}
return {rows: [
  ['Pano güç sınırı akımı I_pano', f(Ilim) + ' A/faz', ''],
  ['Kullanılabilir akım (DLM, ×' + f(K.k_dlm,2) + ')', f(avail) + ' A/faz', avail > 0 ? '' : 'bad'],
  ['Şarj eden / kuyrukta araç', act + ' / ' + wait, wait > 0 ? 'warn' : (n ? 'ok' : '')],
  ['Araç başına akım', f(Ip,2) + ' A/faz', ''],
  ['Durum', durum, durum === 'TAM GÜÇ' ? 'ok' : durum === 'BOŞTA' ? '' : 'warn'],
  ['Toplam şarj akımı / gücü', f(tot) + ' A · ' + f(Pkw) + ' kW', ''],
  ['6 A kuralı (aktif araç ≥ 6 A)', ok6 ? 'UYGUN' : 'UYGUN DEĞİL', ok6 ? 'ok' : 'bad'],
  ['Toplam ≤ kullanılabilir akım', okTot ? 'UYGUN' : 'UYGUN DEĞİL', okTot ? 'ok' : 'bad'],
  ['Bina toplamı ≤ bağlantı sınırı', f(Ibina) + ' / ' + f(v.Ibmax,0) + ' A', okBina ? 'ok' : 'bad'],
  ['Linye ' + v.lin + ': Ib ≤ In ≤ Iz', f(K.I_cp,0) + ' ≤ ' + K.In_mcb + ' ≤ ' + f(Iz) + ' A', okI ? 'ok' : 'bad'],
  ['%e linye (' + f(v.L,0) + ' m, ' + f(S,0) + ' mm²)', '%' + f(du,3), ''],
  ['%e besleme (' + K.L_feed + ' m, ' + K.S_feed + ' mm²)', '%' + f(duFeed,3), ''],
  ['%e toplam ≤ %' + f(K.du_lim,1), '%' + f(dut,3), okU ? 'ok' : 'bad'],
  ['Uçta Ik1 min / Ia (C' + K.In_mcb + ')', f(Ik1,0) + ' / ' + f(Ia,0) + ' A', okA ? 'ok' : 'bad'],
], hl};

};
