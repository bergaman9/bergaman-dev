/* eslint-disable */
// Proje Excel dosyasından üretilen hesap modeli ve sahne ayarları (public/elektrik/models/panel/ges.glb ile birlikte kullanılır).
export const CFG = {"title": "GES-1 Çatı GES DC/AC Toplama ve MPPT Panosu", "subtitle": "52,8 kWp · 96 x 550 Wp · 50 kW inverter (4 MPPT x 2 string x 12 modül) · IEC 62548 · Seviye 7", "code": "GES-1", "camera": {"pos": [21400.0, 7800.0, 10440.0], "target": [25700.0, 13800.0, 8140.0]}, "doors": [{"grp": "kapak", "pivot": [24500.0, 13748.0, 7940.0], "side": "left", "max": 110}], "xray": ["grp"], "selects": [{"id": "str", "label": "İncelenen string", "options": [["S1-A", "S1-A · MPPT1 · 30 m · 6 mm²"], ["S1-B", "S1-B · MPPT1 · 14 m · 4 mm²"], ["S2-A", "S2-A · MPPT2 · 32 m · 6 mm²"], ["S2-B", "S2-B · MPPT2 · 16 m · 4 mm²"], ["S3-A", "S3-A · MPPT3 · 34 m · 6 mm²"], ["S3-B", "S3-B · MPPT3 · 18 m · 4 mm²"], ["S4-A", "S4-A · MPPT4 · 36 m · 6 mm²"], ["S4-B", "S4-B · MPPT4 · 20 m · 4 mm²"]], "value": "S1-A", "presets": {"S1-A": {"L": 30, "S": 6}, "S1-B": {"L": 14, "S": 4}, "S2-A": {"L": 32, "S": 6}, "S2-B": {"L": 16, "S": 4}, "S3-A": {"L": 34, "S": 6}, "S3-B": {"L": 18, "S": 4}, "S4-A": {"L": 36, "S": 6}, "S4-B": {"L": 20, "S": 4}}}, {"id": "S", "label": "String kablo kesiti (H1Z2Z2-K)", "options": [[4, "4 mm²"], [6, "6 mm²"], [10, "10 mm²"]], "value": 6}], "controls": [{"id": "Ns", "label": "String başına modül sayısı", "min": 4, "max": 24, "step": 1, "value": 12, "unit": "modül"}, {"id": "Tmin", "label": "En düşük modül sıcaklığı", "min": -25, "max": 15, "step": 1, "value": -10.0, "unit": "°C"}, {"id": "Tcell", "label": "En yüksek hücre sıcaklığı", "min": 40, "max": 90, "step": 1, "value": 70.0, "unit": "°C"}, {"id": "L", "label": "String kablo uzunluğu (tek yön)", "min": 5, "max": 120, "step": 1, "value": 30, "unit": "m"}, {"id": "H", "label": "Modül düzlemi ışınımı", "min": 1100, "max": 2100, "step": 10, "value": 1650.0, "unit": "kWh/m²·yıl"}, {"id": "PR", "label": "Performans oranı PR", "min": 0.6, "max": 0.92, "step": 0.01, "value": 0.82, "unit": ""}], "facts": [["Modül (STC)", "550 Wp · Voc 49,6 V · Vmp 41,6 V"], ["Inverter", "50 kW · MPPT 200–1000 V · DC maks 1100 V"], ["String sigortası", "25 A gPV (Np = 2)"], ["Ana DC kablo", "4 m · 6 mm² (MPPT başına)"], ["AC bağlantı", "N2XH 35 mm², 60 m, 100 A"], ["Renkler", "string: %e · inverter: MPPT · DC kutusu: gerilim sınıfı"]]};

export const calc = function (v, CFG) {
const K = {"Pmod": 550.0, "Voc": 49.6, "Vmp": 41.6, "Isc": 14.0, "Imp": 13.2, "bVoc": -0.27, "bVmp": -0.35, "Tstc": 25.0, "Vdc_max": 1100.0, "Vmppt_min": 200.0, "Vmppt_max": 1000.0, "Imppt_max": 32.0, "n_mppt": 4, "Np": 2, "Pinv": 50.0, "kappa_dc": 47.0, "k_t_dc": 0.91, "k_g_dc": 0.8, "du_dc_lim": 1.0, "L_main": 4.0, "S_main": 6.0, "k_spd": 1.2, "Ucpv_sel": 1000.0, "deg": 0.5, "years": 25, "co2": 0.44, "SOL": {"4": 55.0, "6": 70.0, "10": 98.0}, "fuse": 25, "Ue_sw": 1000.0, "STR": ["S1-A", "S1-B", "S2-A", "S2-B", "S3-A", "S3-B", "S4-A", "S4-B"]};

const f = (x, d=1) => Number(x).toLocaleString('tr-TR', {minimumFractionDigits:d, maximumFractionDigits:d});
const Ns = Math.round(v.Ns), S = Number(v.S);
const VocT = K.Voc*(1 + K.bVoc/100*(v.Tmin - K.Tstc));       // Tmin'de modül Voc
const VmpHot = K.Vmp*(1 + K.bVmp/100*(v.Tcell - K.Tstc));    // en yüksek hücre sıcaklığında Vmp
const VmpCold = K.Vmp*(1 + K.bVmp/100*(v.Tmin - K.Tstc));
const Nmax = Math.floor(K.Vdc_max/VocT), NmaxM = Math.floor(K.Vmppt_max/VmpCold), Nmin = Math.ceil(K.Vmppt_min/VmpHot);
const VocS = Ns*VocT, VmpS = Ns*K.Vmp, VmpSh = Ns*VmpHot, VmpSc = Ns*VmpCold;
const okN = Ns >= Nmin && Ns <= Nmax && Ns <= NmaxM;
const okVoc = VocS <= K.Vdc_max, okLo = VmpSh >= K.Vmppt_min, okHi = VmpSc <= K.Vmppt_max;
const okI = K.Np*K.Isc <= K.Imppt_max;
const okMPPT = okN && okVoc && okLo && okHi && okI;
const Pdc = Ns*K.Np*K.n_mppt*K.Pmod/1000, dcac = Pdc/K.Pinv;
const okR = dcac >= 1 && dcac <= 1.3;
const okSw = K.Ue_sw >= VocS, okSpd = K.Ucpv_sel >= K.k_spd*VocS;
// DC kablo
const Imm = K.Np*K.Imp;
const duMain = 200*K.L_main*Imm/(K.kappa_dc*K.S_main*VmpS);
const du = 200*v.L*K.Imp/(K.kappa_dc*S*VmpS);
const dut = du + duMain;
const okU = dut <= K.du_dc_lim;
const Iz = K.SOL[String(Math.round(S))]*K.k_t_dc*K.k_g_dc;
const okIz = Iz >= K.fuse;
const Ploss = 2*v.L*K.Imp*K.Imp/(K.kappa_dc*S);
// enerji
const Y = v.H*v.PR, E1 = Pdc*Y, d = K.deg/100;
const Elife = E1*(1 - Math.pow(1 - d, K.years))/d;
const st = b => b ? 'UYGUN' : 'UYGUN DEĞİL', cl = b => b ? 'ok' : 'bad';
const hl = {};
hl['pv ' + v.str] = (okU && okIz) ? '#1f9d4c' : '#d23b30';
hl['inverter'] = okMPPT ? '#1f9d4c' : '#d23b30';
if (!(okSw && okSpd)) hl['dc kutusu'] = '#d23b30';
return {rows: [
  ['String Voc max (' + f(v.Tmin,0) + ' °C)', f(VocS,1) + ' V', ''],
  ['Voc max ≤ inverter DC sınırı ' + f(K.Vdc_max,0) + ' V', st(okVoc), cl(okVoc)],
  ['String Vmp min (' + f(v.Tcell,0) + ' °C hücre)', f(VmpSh,1) + ' V', ''],
  ['Vmp min ≥ MPPT alt sınırı ' + f(K.Vmppt_min,0) + ' V', st(okLo), cl(okLo)],
  ['String Vmp (' + f(v.Tmin,0) + ' °C) ≤ MPPT üst ' + f(K.Vmppt_max,0) + ' V', f(VmpSc,1) + ' V', cl(okHi)],
  ['İzin verilen Ns aralığı', Nmin + ' … ' + Math.min(Nmax, NmaxM) + ' (seçilen ' + Ns + ')', cl(okN)],
  ['MPPT akımı Np·Isc ≤ ' + f(K.Imppt_max,0) + ' A', f(K.Np*K.Isc,1) + ' A', cl(okI)],
  ['MPPT uygunluğu', st(okMPPT), cl(okMPPT)],
  ['DC ayırıcı Ue ' + f(K.Ue_sw,0) + ' V / SPD Ucpv ≥ ' + f(K.k_spd,1) + '·Voc', st(okSw && okSpd), cl(okSw && okSpd)],
  ['DC güç / DC-AC oranı', f(Pdc,1) + ' kWp · ' + f(dcac,3), okR ? 'ok' : 'warn'],
  ['%e string ' + v.str + ' (' + f(v.L,0) + ' m, ' + f(S,0) + ' mm²)', '%' + f(du,3), ''],
  ['%e ana DC (' + K.L_main + ' m, ' + K.S_main + ' mm²)', '%' + f(duMain,3), ''],
  ['%e toplam ≤ %' + f(K.du_dc_lim,1), '%' + f(dut,3), cl(okU)],
  ['Kablo Iz ≥ gPV ' + K.fuse + ' A', f(Iz,1) + ' A', cl(okIz)],
  ['String kablo Joule kaybı', f(Ploss,1) + ' W', ''],
  ['Özgül verim Y = H·PR', f(Y,0) + ' kWh/kWp', ''],
  ['Yıllık üretim (1. yıl)', f(E1,0) + ' kWh', ''],
  [K.years + ' yıllık toplam (%' + f(K.deg,1) + '/yıl kayıp)', f(Elife/1000,1) + ' MWh', ''],
  ['Kaçınılan CO₂ (1. yıl)', f(E1*K.co2/1000,1) + ' t', ''],
], hl};

};
