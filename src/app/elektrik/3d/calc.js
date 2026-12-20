// Sadeleştirilmiş, eğitim amaçlı elektrik hesapları (B1 döşeme, PVC, bakır).
export const U0 = 230;
export const RHO_DROP = 0.0225;
export const RHO_LOOP = 0.027;
export const ZS_SOURCE = 0.35;
export const CURVE_K = { B: 5, C: 10, D: 20 };
export const IZ_B1 = { 1.5: 15.5, 2.5: 21, 4: 28, 6: 36, 10: 50, 16: 68, 25: 89, 35: 111, 50: 134 };
export const K_TEMP = { 25: 1.06, 30: 1.0, 35: 0.94, 40: 0.87, 45: 0.79, 50: 0.71 };
export const K_GROUP = { 1: 1.0, 2: 0.8, 3: 0.7, 4: 0.65 };

export const fmt = (n, d = 2) => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: d });

/** Tek devre: faz sayısı 1 veya 3. */
export function calcCircuit(c, temp = 30) {
  const three = c.phases === 3;
  const Ib = three ? c.P / (Math.sqrt(3) * 400 * c.cos) : c.P / (U0 * c.cos);
  const Iz = IZ_B1[c.S] * K_TEMP[temp] * K_GROUP[c.grp ?? 1];
  const dU = three
    ? (Math.sqrt(3) * RHO_DROP * c.L * Ib * c.cos) / c.S
    : (2 * RHO_DROP * c.L * Ib * c.cos) / c.S;
  const dUp = (dU / (three ? 400 : U0)) * 100;
  const Zs = ZS_SOURCE + (2 * RHO_LOOP * c.L) / c.S;
  const Ik = U0 / Zs;
  const Ia = CURVE_K[c.curve] * c.In;
  const ok = { load: Ib <= c.In && c.In <= Iz, drop: dUp <= c.lim, trip: Ik >= Ia };
  return { Ib, Iz, dU, dUp, Zs, Ik, Ia, ok, pass: ok.load && ok.drop && ok.trip, overload: Ib > c.In };
}

/** Apartman: her dairenin gücü bir faza bağlıdır. Dönüş: faz ve nötr akımları. */
export function phaseLoads(flats, on) {
  const I = { L1: 0, L2: 0, L3: 0 };
  flats.forEach((f, i) => {
    if (on[i]) I[f.phase] += f.P / (U0 * 0.95);
  });
  const { L1, L2, L3 } = I;
  // Nötr akımı: üç fazlı dengesiz yükte vektör toplamı (cosφ aynı varsayımıyla)
  const In = Math.sqrt(Math.max(0, L1 * L1 + L2 * L2 + L3 * L3 - L1 * L2 - L2 * L3 - L3 * L1));
  const max = Math.max(L1, L2, L3), min = Math.min(L1, L2, L3);
  const avg = (L1 + L2 + L3) / 3;
  const unbalance = avg > 0 ? ((max - min) / avg) * 100 : 0;
  return { ...I, N: In, max, unbalance };
}
