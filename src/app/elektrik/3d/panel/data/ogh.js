/* eslint-disable */
// Proje Excel dosyasından üretilen hesap modeli ve sahne ayarları (public/elektrik/models/panel/ogh.glb ile birlikte kullanılır).
export const CFG = {"title": "OGH-1 Modüler OG Hücreler ve 1000 kVA Trafo", "subtitle": "34,5 kV · 4 hücre (giriş-çıkış-ölçü-kesici) · 630 A 16 kA · 1000 kVA 34,5/0,4 kV Dyn11 · 50/51 IDMT · Seviye 6", "code": "OGH-1", "camera": {"pos": [2900, -3900, 2200], "target": [1500, 0, 850]}, "doors": [{"grp": "kapak", "pivot": [1762, -10, 90], "side": "left", "max": 120}], "xray": ["hucre"], "selects": [{"id": "Sn", "label": "Trafo anma gücü", "options": [[400, "400 kVA · uk %4,5 · Pk 4,6 kW"], [630, "630 kVA · uk %4,5 · Pk 6,5 kW"], [800, "800 kVA · uk %6 · Pk 8,4 kW"], [1000, "1000 kVA · uk %6 · Pk 10,5 kW"], [1250, "1250 kVA · uk %6 · Pk 13,5 kW"], [1600, "1600 kVA · uk %6 · Pk 17 kW"]], "value": 1000.0, "presets": {"400": {"uk": 4.5, "Pk": 4.6}, "630": {"uk": 4.5, "Pk": 6.5}, "800": {"uk": 6.0, "Pk": 8.4}, "1000": {"uk": 6.0, "Pk": 10.5}, "1250": {"uk": 6.0, "Pk": 13.5}, "1600": {"uk": 6.0, "Pk": 17.0}}}, {"id": "tsd", "label": "AG kesici kısa gecikme tsd", "options": [[0.1, "0,1 s"], [0.2, "0,2 s"], [0.3, "0,3 s"], [0.4, "0,4 s"]], "value": 0.2}, {"id": "Sc", "label": "OG kablo kesiti (N2XSEYBY)", "options": [[50, "3x1x50/16 mm²"], [70, "3x1x70/16 mm²"], [95, "3x1x95/16 mm²"], [120, "3x1x120/16 mm²"], [150, "3x1x150/16 mm²"], [185, "3x1x185/16 mm²"], [240, "3x1x240/16 mm²"]], "value": 95.0}], "controls": [{"id": "Sk", "label": "Şebeke kısa devre gücü S''k maks", "min": 100, "max": 1500, "step": 50, "value": 500.0, "unit": "MVA"}, {"id": "uk", "label": "Trafo kısa devre gerilimi uk", "min": 4, "max": 8, "step": 0.5, "value": 6.0, "unit": "%"}, {"id": "lvl", "label": "AG arıza akımı (Ik3,AG'nin yüzdesi)", "min": 5, "max": 100, "step": 5, "value": 100, "unit": "%"}, {"id": "k51", "label": "51 başlama katsayısı (Is / In)", "min": 1.0, "max": 2.0, "step": 0.05, "value": 1.3, "unit": "×In"}, {"id": "TMS", "label": "51 zaman çarpanı TMS", "min": 0.05, "max": 1.0, "step": 0.01, "value": 0.2, "unit": ""}, {"id": "I50", "label": "50 eşiği I>> (primer)", "min": 100, "max": 1000, "step": 10, "value": 400.0, "unit": "A"}, {"id": "tup", "label": "Kablo arıza temizleme süresi", "min": 0.1, "max": 3.0, "step": 0.1, "value": 1.0, "unit": "s"}], "facts": [["Hücre anma değerleri", "36 kV · 630 A · 16 kA 1 s · 40 kA tepe"], ["Koruma AT", "50/1 A 5P20, 5 VA"], ["Ani akım / 50 süresi", "12·In · 0,05 s"], ["AG ana kesici", "ACB 1600 A, Ir 1520 A, Icu 50 kA"], ["Sk min (50 hassasiyeti)", "0,6·Sk maks"], ["Proje sonucu (Excel)", "Ik3 OG 8,37 kA · Ik3 AG 25,26 kA · Δt 0,327 s"], ["Renkler", "yeşil: uygun · kırmızı: uygun değil"]]};

export const calc = function (v, CFG) {
const K = {"Un": 34.5, "c_max": 1.1, "c_min": 1.0, "RX_Q": 0.1, "Ua": 0.4, "c_ag": 1.05, "Ir_cell": 630.0, "Ik_cell": 16.0, "Ip_cell": 40.0, "Isc_cb": 16.0, "th_i": 90.0, "th_f": 250.0, "Ipn": 50.0, "Isn": 1.0, "k_inr": 12.0, "t50": 0.05, "dt": 0.3, "t_th": 2.0, "In_acb": 1600.0, "Ir_acb": 1520.0, "Icu": 50.0, "Icm": 105.0, "k_sd": 5.0, "Sk_min": 300.0, "Sk_max": 500.0, "Pk": 10.5};

const f = (x, d=1) => Number(x).toLocaleString('tr-TR', {minimumFractionDigits:d, maximumFractionDigits:d});
const r3 = Math.sqrt(3), Sn = Number(v.Sn), Pk = (v.Pk !== undefined ? v.Pk : K.Pk), Sc = Number(v.Sc), tsd = Number(v.tsd);
const SI = (I, Is, tms) => tms*0.14/(Math.pow(I/Is, 0.02) - 1);     // IEC 60255-151 Standart Ters
const rnd = x => Math.sign(x)*Math.floor(Math.abs(x) + 0.5);          // Excel ROUND(x;0)
const InOG = Sn/(r3*K.Un), InAG = Sn/(r3*K.Ua);
// OG kısa devre
const Zq = K.c_max*K.Un*K.Un/v.Sk;
const Ik3 = K.c_max*K.Un/(r3*Zq);                                     // kA
const kap = 1.02 + 0.98*Math.exp(-3*K.RX_Q), ip = kap*Math.SQRT2*Ik3;
const SkMin = v.Sk*K.Sk_min/K.Sk_max;
const Ik2min = r3/2*(K.c_min*K.Un/(r3*(K.c_max*K.Un*K.Un/SkMin)));
// AG kısa devre (trafo düzeltme katsayısı KT dahil)
const ZQt = K.c_max*K.Ua*K.Ua/v.Sk, XQt = ZQt/Math.sqrt(1 + K.RX_Q*K.RX_Q), RQt = K.RX_Q*XQt;
const UrT = K.Ua*1000, ZT = v.uk/100*UrT*UrT/(Sn*1000), RT = Pk*1000*UrT*UrT/Math.pow(Sn*1000, 2);
const XT = Math.sqrt(Math.max(ZT*ZT - RT*RT, 1e-12)), xT = XT/(UrT*UrT/(Sn*1000));
const KT = 0.95*K.c_ag/(1 + 0.6*xT);
const Rk = RQt + KT*RT, Xk = XQt + KT*XT, Zk = Math.hypot(Rk, Xk);
const Ik3AG = K.c_ag*UrT/(r3*Zk)/1000, ipAG = (1.02 + 0.98*Math.exp(-3*Rk/Xk))*Math.SQRT2*Ik3AG;
const Iref = Ik3AG*1000*K.Ua/K.Un;                                   // AG bara arızasının OG'ye yansıyanı
const Iog = Iref*v.lvl/100;
// koruma
const Is = rnd(v.k51*InOG), Iinr = K.k_inr*InOG, sens = Ik2min*1000/v.I50;
const okIs = Is >= 1.2*InOG && Is <= 1.5*InOG;
const ok50 = v.I50 > Iinr && v.I50 >= 1.2*Iref && sens >= 1.5;
let t51 = Iog > Is ? SI(Iog, Is, v.TMS) : Infinity;
const by50 = Iog >= v.I50, ttrip = by50 ? Math.min(K.t50, t51) : t51;
const dT = t51 - tsd, okSel = isFinite(t51) && dT >= K.dt && !by50;
const tRef = Iref > Is ? SI(Iref, Is, v.TMS) : Infinity, okTh = tRef <= K.t_th;
// dayanım
const okCell = K.Ik_cell >= Ik3 && K.Ip_cell >= ip && K.Isc_cb >= Ik3 && K.Ir_cell >= InOG;
const okAcb = K.In_acb >= InAG && K.Ir_acb >= InAG, okAcbK = K.Icu >= Ik3AG && K.Icm >= ipAG;
// kablo termik (adyabatik)
const kc = 226*Math.sqrt(Math.log(1 + (K.th_f - K.th_i)/(234.5 + K.th_i)));
const Smin = Ik3*1000*Math.sqrt(v.tup)/kc, okC = Sc >= Smin;
const st = b => b ? 'UYGUN' : 'UYGUN DEĞİL', cl = b => b ? 'ok' : 'bad';
const ts = t => isFinite(t) ? f(t,3) + ' s' : 'başlamaz';
return {rows: [
  ['OG / AG anma akımı', f(InOG,2) + ' / ' + f(InAG,0) + ' A', ''],
  ['OG Ik3 maks / ip (Sk = ' + f(v.Sk,0) + ' MVA)', f(Ik3,2) + ' / ' + f(ip,2) + ' kA', ''],
  ['Hücre ' + K.Ik_cell + ' kA / ' + K.Ip_cell + ' kA, kesici Isc ' + K.Isc_cb + ' kA', st(okCell), cl(okCell)],
  ['AG bara Ik3 / ip (' + f(Sn,0) + ' kVA, uk %' + f(v.uk,1) + ')', f(Ik3AG,2) + ' / ' + f(ipAG,2) + ' kA', ''],
  ['AG kesici In ' + K.In_acb + ' A ≥ In,AG', st(okAcb), cl(okAcb)],
  ['AG kesici Icu ' + K.Icu + ' kA / Icm ' + K.Icm + ' kA', st(okAcbK), cl(okAcbK)],
  ['Arızanın OG yansıması (%' + f(v.lvl,0) + ' Ik3,AG)', f(Iog,1) + ' A', ''],
  ['51 Is = ROUND(' + f(v.k51,2) + '·In) (primer / sekonder)', f(Is,0) + ' A / ' + f(Is/K.Ipn*K.Isn,3) + ' A', ''],
  ['Is, 1,2–1,5·In aralığında', st(okIs), cl(okIs)],
  ['50 I>> > ani akım, ≥ 1,2·yansıma, Ik2min/I>> ≥ 1,5', f(sens,1) + ' · ' + st(ok50), cl(ok50)],
  ['51 açma süresi (SI, TMS ' + f(v.TMS,2) + ')', ts(t51), ''],
  ['Çalışan kademe / açma süresi', (by50 ? '50 (I>>) · ' : '51 (I>) · ') + ts(ttrip), by50 ? 'warn' : ''],
  ['Δt = t51 − tsd (' + f(tsd,1) + ' s) ≥ ' + f(K.dt,1) + ' s', isFinite(dT) ? f(dT,3) + ' s' : '—', isFinite(t51) ? cl(okSel) : 'warn'],
  ['AG kesici ile seçicilik', isFinite(t51) ? st(okSel) : '51 başlamaz (OG yedeği yok)', isFinite(t51) ? cl(okSel) : 'warn'],
  ['Trafo termik: t51 (yansıyan Ik3,AG) ≤ ' + K.t_th + ' s', ts(tRef), cl(okTh)],
  ['Kablo k (Cu XLPE 90→250 °C)', f(kc,1), ''],
  ['Smin = Ik3·√t / k (t = ' + f(v.tup,1) + ' s)', f(Smin,1) + ' mm²', ''],
  ['Kablo ' + f(Sc,0) + ' mm² ≥ Smin', st(okC), cl(okC)],
], hl: {
  'hucre AA4': (okIs && ok50 && okSel) ? '#1f9d4c' : '#d23b30',
  'hucre AA1': okCell ? '#1f9d4c' : '#d23b30', 'hucre AA2': okCell ? '#1f9d4c' : '#d23b30',
  'trafo': okTh ? '#1f9d4c' : '#d23b30',
  'ag pano': (okAcb && okAcbK) ? '#1f9d4c' : '#d23b30',
  'og kablo': okC ? '#1f9d4c' : '#d23b30',
}};

};
