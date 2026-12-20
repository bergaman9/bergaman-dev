 
// Proje Excel dosyasından üretilen hesap modeli ve sahne ayarları (public/elektrik/models/panel/vpo.glb ile birlikte kullanılır).
export const CFG = {"title": "VPO-1 VFD ve PLC Otomasyon Panosu", "subtitle": "Pompa istasyonu · 2 x 15 kW frekans konvertörü, %3 hat reaktörü, kompakt PLC + HMI, 24 V DC · AG 0,4 kV", "code": "VPO-1", "camera": {"pos": [1250, -4300, 2250], "target": [420, 200, 1150]}, "doors": [{"grp": "kapak", "pivot": [0, -22, 100], "side": "left", "max": 110}], "xray": ["ral7035"], "controls": [{"id": "Pn", "label": "Motor gücü (her pompa)", "min": 4, "max": 30, "step": 0.5, "value": 15.0, "unit": "kW"}, {"id": "T_amb", "label": "Ortam sıcaklığı", "min": 15, "max": 45, "step": 1, "value": 30.0, "unit": "°C"}, {"id": "T_in", "label": "Pano içi izin verilen sıcaklık", "min": 35, "max": 50, "step": 1, "value": 40.0, "unit": "°C"}, {"id": "P_kab", "label": "Kablaj ve diğer kayıplar", "min": 0, "max": 300, "step": 5, "value": 30.0, "unit": "W"}, {"id": "dc_add", "label": "Ek 24 V DC yük", "min": 0, "max": 6, "step": 0.1, "value": 0, "unit": "A"}, {"id": "L_m", "label": "Motor kablosu uzunluğu", "min": 5, "max": 200, "step": 1, "value": 45.0, "unit": "m"}], "selects": [{"id": "S_m", "label": "Motor kablosu kesiti", "value": 6.0, "options": [[2.5, "NYY 4x2,5 mm²"], [4, "NYY 4x4 mm²"], [6, "NYY 4x6 mm²"], [10, "NYY 4x10 mm²"], [16, "NYY 4x16 mm²"], [25, "NYY 4x25 mm²"]]}], "facts": [["Besleme", "N2XH 4x16 mm², 60 m, ADP'den"], ["Ik3 (VPO)", "3,40 kA"], ["PLC G/Ç (DI/DQ/AI/AO)", "22 / 13 / 5 / 2 kullanılan"], ["Modbus çevrim süresi", "108,8 ms"], ["Pano", "800 x 2000 x 400 mm + kaide, IP54"], ["Not", "η, cosφ ve sürücü çıkış akımı 15 kW proje değerinde tutulur"]], "D": {"INP": {"U": 400.0, "U0": 230.0, "f": 50.0, "kappa": 56.0, "cmax": 1.05, "cmin": 0.95, "k_hot": 1.2, "Ik_adp": 15.81, "Zs_adp": 0.03, "Pn": 15.0, "n_p": 2, "eta_m": 0.921, "cos_m": 0.84, "eta_d": 0.975, "lam": 0.92, "Iout": 32.0, "k_loss": 0.025, "uk_r": 0.03, "P_aux": 1.0, "cos_aux": 0.9, "L_fd": 60.0, "S_fd": 16.0, "key_fd": "XLPE-E-3", "t_fd": 30, "n_fd": 3, "x_fd": 0.08, "In_Q0": 80, "Icu": 25.0, "S_int": 10.0, "key_int": "XLPE-C-3", "t_int": 40, "n_int": 2, "L_m": 45.0, "S_m": 6.0, "key_m": "PVC-E-3", "t_m": 30, "n_m": 2, "L_emc": 50.0, "L_abs": 150.0, "du_lim": 3.0, "k_res_dc": 1.25, "eta_psu": 0.92, "T_in": 40.0, "T_amb": 30.0, "k_sac": 5.5, "Wp": 0.8, "Hp": 2.0, "Dp": 0.4, "P_reak": 45.0, "P_emc": 12.0, "P_cb": 8.0, "P_q0": 6.0, "P_kablaj": 30.0, "baud": 19200, "bits": 11, "t_resp": 10.0, "n_rd": 6, "n_wr": 2, "Ts_pid": 200.0, "res_io": 0.2}, "MCCB": [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320, 400, 500, 630, 800, 1000, 1250, 1600], "RLIST": [16, 25, 32, 40, 50, 63], "PSUL": [2.5, 5, 10, 20], "FANL": [60, 120, 230, 330, 500, 700, 900], "SEC": [2.5, 4, 6, 10, 16, 25], "IZ": [25, 34, 43, 60, 80, 101], "k1m": 1.0, "k2m": 0.85, "Iz_int": 50.96000000000001, "Iz_fd": 79.0, "Iaux": 1.6037507477489603, "Idc0": 2.805, "A": 4.128, "InQ_inst": 40, "Ir_inst": 32, "Ipsu_inst": 5, "Vfan_inst": 330}};

export const calc = function (v, CFG) {

const D = CFG.D, I = D.INP, SQ3 = Math.sqrt(3), U = I.U;
const f = (x, d=2) => (isFinite(x) ? x.toLocaleString('tr-TR', {minimumFractionDigits:d, maximumFractionDigits:d}) : '—');
const nxt = (x, lst) => { for (const a of lst) if (a > x - 1e-4) return a; return null; };
const OK = b => b ? 'ok' : 'bad', TX = b => b ? 'UYGUN' : 'UYGUN DEĞİL';
const G = '#1f9d4c', B = '#d23b30', A = '#c9a227';
// sürücü ve motor
const Pin_m = v.Pn / I.eta_m, Pin_d = Pin_m / I.eta_d;
const Im = v.Pn * 1000 / (SQ3 * U * I.eta_m * I.cos_m);
const Iin = Pin_d * 1000 / (SQ3 * U * I.lam);
const okOut = I.Iout >= Im;
const InQ = nxt(1.25 * Iin, D.MCCB), okQ = InQ !== null && Iin <= InQ && InQ <= D.Iz_int;
const okQinst = 1.25 * Iin <= D.InQ_inst && D.InQ_inst <= D.Iz_int;
const Ir = nxt(Iin, D.RLIST), okL = Iin <= D.Ir_inst;
const Lr = Ir ? I.uk_r * U / (SQ3 * 2 * Math.PI * I.f * Ir) * 1000 : NaN;
// besleme
const Ib_fd = I.n_p * Iin + D.Iaux, In_fd = nxt(Ib_fd, D.MCCB);
const okFd = In_fd !== null && Ib_fd <= In_fd && In_fd <= D.Iz_fd, okQ0 = In_fd !== null && I.In_Q0 >= In_fd;
const P_fd = I.n_p * Pin_d + I.P_aux;
const du_fd = 100 * I.L_fd * P_fd * 1000 / (I.kappa * I.S_fd * U * U);
// motor kablosu
const si = D.SEC.indexOf(v.S_m), Iz_m = D.IZ[si] * D.k1m * D.k2m, okIzm = Iz_m >= I.Iout;
const du_m = 100 * v.L_m * Pin_m * 1000 / (I.kappa * v.S_m * U * U), du_t = du_fd + du_m, okDu = du_t <= I.du_lim;
const okEmc = v.L_m <= I.L_emc && v.L_m <= I.L_abs, okAbs = v.L_m <= I.L_abs;
// 24 V DC
const Idc = D.Idc0 + v.dc_add, Idc_req = I.k_res_dc * Idc, Ipsu = nxt(Idc_req, D.PSUL);
const okPsu = D.Ipsu_inst >= Idc_req, Pdc = 24 * Idc, Ploss_psu = Pdc * (1 / I.eta_psu - 1);
// ısı dengesi
const Pvfd = I.k_loss * v.Pn * 1000;
const Qtot = I.n_p * (Pvfd + I.P_reak + I.P_emc + I.P_cb) + I.P_q0 + Pdc + Ploss_psu + v.P_kab;
const dT = v.T_in - v.T_amb, Qs = I.k_sac * D.A * dT, Qfan = Qtot - Qs;
let Vreq = NaN, Vfan = null, fanTxt, okFan;
if (dT <= 0) { fanTxt = 'ΔT ≤ 0: fan yetmez, klima gerekli'; okFan = false; }
else if (Qfan <= 0) { Vreq = 0; Vfan = 0; fanTxt = 'yüzey yeterli, fan gerekmez'; okFan = true; }
else { Vreq = 3.1 * Qfan / dT; Vfan = nxt(Vreq, D.FANL); okFan = Vreq <= D.Vfan_inst;
       fanTxt = f(Vreq, 0) + ' m³/h → ' + (Vfan ? Vfan + ' m³/h' : 'liste dışı'); }
const rows = [
  ['Motor akımı Im (η ' + f(I.eta_m, 3) + ', cosφ ' + f(I.cos_m, 2) + ')', f(Im) + ' A', ''],
  ['Sürücü çıkışı ' + f(I.Iout, 0) + ' A ≥ Im', TX(okOut), OK(okOut)],
  ['Sürücü giriş akımı Iin (λ ' + f(I.lam, 2) + ')', f(Iin) + ' A', ''],
  ['-Q1/-Q2 gerekli In ≥ 1,25·Iin (panoda ' + D.InQ_inst + ' A)', (InQ || '—') + ' A · ' + TX(okQinst), OK(okQinst && okQ)],
  ['%3 hat reaktörü (panoda ' + D.Ir_inst + ' A)', (Ir ? Ir + ' A, ' + f(Lr, 3) + ' mH' : 'liste dışı'), OK(okL)],
  ['Besleme Ib = 2·Iin + Iaux → In / Iz', f(Ib_fd, 1) + ' A → ' + (In_fd || '—') + ' / ' + f(D.Iz_fd, 0) + ' A', OK(okFd)],
  ['Ana yük ayırıcı -Q0 ' + I.In_Q0 + ' A ≥ fider In', TX(okQ0), OK(okQ0)],
  ['Motor kablosu Iz (NYY 4x' + String(v.S_m).replace('.', ',') + ') ≥ ' + f(I.Iout, 0) + ' A', f(Iz_m, 1) + ' A', OK(okIzm)],
  ['Gerilim düşümü besleme + motor', '%' + f(du_fd, 2) + ' + %' + f(du_m, 2) + ' = %' + f(du_t, 2), OK(okDu)],
  ['EMC sınırı (C2, dahili filtre) ' + f(I.L_emc, 0) + ' m / mutlak ' + f(I.L_abs, 0) + ' m', f(v.L_m, 0) + ' m · ' + (okEmc ? 'UYGUN' : okAbs ? 'çıkış filtresi gerekli' : 'UYGUN DEĞİL'), okEmc ? 'ok' : okAbs ? 'warn' : 'bad'],
  ['24 V DC yük ×' + f(I.k_res_dc, 2) + ' yedek', f(Idc, 2) + ' → ' + f(Idc_req, 2) + ' A', ''],
  ['Güç kaynağı (panoda ' + D.Ipsu_inst + ' A) · gerekli', (Ipsu ? f(Ipsu, 1) + ' A' : 'liste dışı') + ' · yük %' + f(100 * Idc / D.Ipsu_inst, 0), OK(okPsu)],
  ['Pano toplam kaybı (sürücü ' + f(Pvfd * I.n_p, 0) + ' W dahil)', f(Qtot, 0) + ' W', ''],
  ['Sac yüzeyden atılan (A ' + f(D.A, 2) + ' m², ΔT ' + f(dT, 0) + ' K)', f(Qs, 0) + ' W', ''],
  ['Fan debisi V = 3,1·(Q − Qs)/ΔT', fanTxt, okFan ? '' : 'bad'],
  ['Kapaktaki fan ' + D.Vfan_inst + ' m³/h ≥ gerekli', TX(okFan), OK(okFan)],
];
const drv = (okOut && okIzm && okDu && okEmc) ? G : (okOut && okAbs ? A : B);
const hl = {
  'cihaz -T1': drv, 'cihaz -T2': drv,
  'cihaz -Z1': okEmc ? G : okAbs ? A : B, 'cihaz -Z2': okEmc ? G : okAbs ? A : B,
  'cihaz -Q1': (okQinst && okQ) ? G : B, 'cihaz -Q2': (okQinst && okQ) ? G : B,
  'cihaz -L1': okL ? G : B, 'cihaz -L2': okL ? G : B,
  'cihaz -Q0': (okFd && okQ0) ? G : B,
  'cihaz -G1': okPsu ? G : B,
};
const raw = {Pin_m, Pin_d, Im, Iin, In_Q: InQ, Ir, Lr, Ib_fd, In_fd, P_fd, du_fd, Iz_m, du_m, du_t, Idc, Idc_req, Ipsu, Pdc,
             Ppsu_loss: Ploss_psu, Qtot, Qs, Qfan, V: Vreq, Vfan};
return {rows, hl, raw};

};
