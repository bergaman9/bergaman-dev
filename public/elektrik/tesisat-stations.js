/* Elektrik Tesisatı 101 · 3B istasyonlar: sokak/trafo, apartman, sanayi.
   Ana betikten gelen yardımcılar (box, cyl, tube, catenary, barBetween) bağlamla geçirilir. */

export function buildStations(ctx) {
  const { THREE, parts, ref, box, cyl, tube, catenary, barBetween, bar, label, earthMat, mk, textPlane, sphere } = ctx;
  const M = ctx.M;

  /* Geniş çayır zemin: ev bloğunun dışındaki istasyonlar buraya oturur. */
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(110, 96), M.grassPlane || M.grass);
  grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.03, -6); grass.receiveShadow = true;
  ctx.scene.add(grass);

  /* Ağaçlar: gövde + birkaç çok yüzlü yaprak kümesi (akşam ışığında derinlik verir). */
  function tree(x, z, s = 1) {
    const y0 = -0.03;
    cyl(0.11 * s, 2.0 * s, M.pole, x, y0 + s, z, ctx.scene, 10, 0.075 * s);
    cyl(0.05 * s, 1.0 * s, M.pole, x + 0.25 * s, y0 + 2.15 * s, z, ctx.scene, 8);
    cyl(0.05 * s, 1.0 * s, M.pole, x - 0.22 * s, y0 + 2.2 * s, z + 0.1 * s, ctx.scene, 8);
    const leaf = M.leafFlat || M.leaf;
    [[0, 3.2, 0, 1.25], [0.8, 2.8, 0.3, 0.9], [-0.75, 2.9, -0.25, 0.95], [0.2, 2.6, -0.75, 0.85], [-0.2, 3.9, 0.3, 0.8]]
      .forEach(([dx, dy, dz, r]) => {
        const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), leaf);
        m.position.set(x + dx * s, y0 + dy * s, z + dz * s); m.rotation.set(dx, dy, dz);
        m.castShadow = true; m.receiveShadow = true; ctx.scene.add(m);
      });
  }
  [[-18.6, 6.3, 1.05], [-18.8, -3.8, 0.95], [6.6, 5.2, 1.05], [21.5, -3.5, 1.2], [-8.2, 8.0, 0.9], [9.6, -5.6, 0.85], [-9.2, -15.2, 1.2], [11.5, -12.5, 1.1], [-19.0, -14.0, 1.3]]
    .forEach(([x, z, s]) => tree(x, z, s));

  const T = [-14, -11.5];
  const MP = [-7, -8.6];
  const S = [0, -5.6];
  ref.T = T; ref.MP = MP; ref.S = S; ref.F0 = [-20, -15.5];
  const dl = (() => { const dx = S[0] - T[0], dz = S[1] - T[1], L = Math.hypot(dx, dz); return [dx / L, dz / L]; })();
  const pl = [-dl[1], dl[0]];
  const OFFS = [-0.54, -0.18, 0.18, 0.54];
  const pAt = (pole, off) => [pole[0] + pl[0] * off, pole[1] + pl[1] * off];
  const wireMats = [0x7a4a24, 0x26292d, 0x8a9096, 0x2f6fd1].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }));

  function crossarm(pole, y, half, parent) {
    const a = pAt(pole, -half), b = pAt(pole, half);
    barBetween(a, b, 0.06, M.grey, y, parent);
    // travers üstü çelik kanal + bantlar
    barBetween(pAt(pole, -half + 0.04), pAt(pole, half - 0.04), 0.022, M.metal, y + 0.065, parent);
    [-0.36, 0.36].forEach((o) => { const q = pAt(pole, o); box(0.09, 0.17, 0.09, M.metal, q[0], y, q[1], parent, false); });
    return OFFS.map((o) => {
      const p = pAt(pole, o);
      // iğne tipi porselen izolatör (çift diskli)
      cyl(0.04, 0.05, M.porcelain, p[0], y + 0.09, p[1], parent, 12);
      cyl(0.055, 0.03, M.porcelain, p[0], y + 0.11, p[1], parent, 12);
      cyl(0.032, 0.09, M.porcelain, p[0], y + 0.15, p[1], parent, 12);
      sphere(0.03, M.metal, p[0], y + 0.195, p[1], parent, 8);
      return [p[0], y + 0.16, p[1]];
    });
  }

  /* ---------- Sokak ve yol ---------- */
  const roadLen = 26;
  const behind = [dl[1], -dl[0]];
  const rc = [((T[0] + S[0]) / 2) + dl[0] * 1.2 + behind[0] * 4.6, ((T[1] + S[1]) / 2) + dl[1] * 1.2 + behind[1] * 4.6];
  const roadG = new THREE.Group();
  roadG.position.set(rc[0], 0, rc[1]);
  roadG.rotation.y = -Math.atan2(dl[1], dl[0]);
  ctx.scene.add(roadG);
  box(roadLen, 0.04, 5.2, M.asphalt, 0, 0.0, 0, roadG, false);
  box(roadLen, 0.1, 1.15, M.slab, 0, 0.02, 3.2, roadG, false);
  box(roadLen, 0.1, 1.15, M.slab, 0, 0.02, -3.2, roadG, false);
  for (let x = -roadLen / 2 + 1.2; x < roadLen / 2; x += 2.8) box(1.1, 0.012, 0.1, M.white, x, 0.026, 0, roadG, false);
  for (let x = -roadLen / 2 + 0.5; x < roadLen / 2; x += 0.9) { box(0.45, 0.012, 0.06, M.white, x, 0.076, 3.72, roadG, false); box(0.45, 0.012, 0.06, M.white, x, 0.076, -3.72, roadG, false); }
  // sokak lambası (sıcak ışıklı): gece/gün batımı atmosferi
  const lampG = new THREE.Group(); lampG.position.set(5.4, 0, 0.0); roadG.add(lampG);
  cyl(0.055, 5.2, M.darkMetal, 0, 2.6, -3.55, lampG, 10);
  tube([[0, 5.15, -3.55], [0, 5.55, -3.3], [0, 5.6, -2.7]], 0.04, M.darkMetal, lampG, 12, 6);
  box(0.22, 0.08, 0.5, M.darkMetal, 0, 5.55, -2.5, lampG);
  const lampHead = box(0.18, 0.03, 0.4, M.lamp, 0, 5.5, -2.5, lampG, false); lampHead.castShadow = false;
  const lampLight = new THREE.PointLight(0xffc777, 16, 13, 2); lampLight.position.set(0, 5.3, -2.5); lampG.add(lampLight);

  /* ---------- Türkiye dağıtım şebekesi: Narlı trafo binası + Çelik direk (OG) + Betonarme direkler (AG) ---------- */
  const tcyl = (rBot, rTop, h, mat, x, y, z, parent, seg = 18) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent || ctx.scene).add(m); return m;
  };

  // Narlı tipi trafo binası (betonarme köşk): 1,7 × 1,5 × 2,5 m; düz çatı, havalandırma panjurları, sac kapı.
  const gT = mk('trafo'), gOG = mk('ogline');
  const BX = 1.7, BZ = 1.5, BH = 2.5, TOP = BH + 0.14;
  box(BX, BH, BZ, M.concrete, T[0], BH / 2, T[1], gT);
  box(BX + 0.26, 0.14, BZ + 0.26, M.concrete, T[0], BH + 0.07, T[1], gT);
  box(BX + 0.3, 0.1, BZ + 0.3, M.slab, T[0], -0.03, T[1], gT);
  // kapı (eve bakan ön yüz) + çerçeve + kilit
  const FZ = T[1] + BZ / 2 + 0.02;
  box(0.82, 0.06, 0.07, M.slab, T[0], 2.02, FZ + 0.01, gT);
  box(0.06, 1.95, 0.07, M.slab, T[0] - 0.42, 1.02, FZ + 0.01, gT);
  box(0.06, 1.95, 0.07, M.slab, T[0] + 0.42, 1.02, FZ + 0.01, gT);
  box(0.78, 1.9, 0.04, M.darkMetal, T[0], 1.0, FZ, gT);
  box(0.05, 0.14, 0.05, M.metal, T[0] + 0.3, 1.0, FZ + 0.035, gT, false);
  // sarı üçgen "elektrik tehlikesi" levhası ve "NARLI TRAFO" etiketi
  const warnTx = textPlane(0.3, 0.3, (g, W, Hh) => {
    g.fillStyle = '#ffd23f'; g.strokeStyle = '#151515'; g.lineWidth = 14; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(W / 2, 12); g.lineTo(W - 10, Hh - 14); g.lineTo(10, Hh - 14); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#151515'; g.beginPath(); g.moveTo(W / 2 + 16, 62); g.lineTo(W / 2 - 24, 136); g.lineTo(W / 2 + 2, 136); g.lineTo(W / 2 - 16, 190); g.lineTo(W / 2 + 28, 118); g.lineTo(W / 2 + 2, 118); g.closePath(); g.fill();
  });
  warnTx.mesh.position.set(T[0], 1.58, FZ + 0.03); gT.add(warnTx.mesh);
  const plateTx = textPlane(0.72, 0.16, (g, W, Hh) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#111'; g.font = '800 54px Inter, Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NARLI TRAFO', W / 2, Hh / 2 + 2); });
  plateTx.mesh.position.set(T[0], 2.2, FZ + 0.03); gT.add(plateTx.mesh);
  // havalandırma panjurları (yan yüzler)
  [-1, 1].forEach((s) => {
    const vx = T[0] + s * (BX / 2 + 0.015);
    box(0.02, 0.46, 0.62, M.devDark, vx, 2.0, T[1] + 0.1, gT, false);
    for (let k = 0; k < 6; k++) { const sl = box(0.03, 0.035, 0.68, M.grey, vx + s * 0.02, 1.82 + k * 0.072, T[1] + 0.1, gT, false); sl.rotation.z = s * 0.5; }
  });
  // çatıda OG buşingleri (3 adet, 34,5 kV) — çatıdan çıkan porselen izolatörler
  const hvTops = [-1, 0, 1].map((k) => {
    const bx = T[0] - dl[0] * 0.28 + pl[0] * k * 0.3, bz = T[1] - dl[1] * 0.28 + pl[1] * k * 0.3;
    cyl(0.075, 0.1, M.porcelain, bx, TOP + 0.06, bz, gT, 14);
    cyl(0.05, 0.34, M.porcelain, bx, TOP + 0.26, bz, gT, 14);
    cyl(0.062, 0.05, M.porcelain, bx, TOP + 0.24, bz, gT, 14);
    sphere(0.035, M.metal, bx, TOP + 0.44, bz, gT, 10);
    return [bx, TOP + 0.44, bz];
  });
  // çatı kenarında topraklama iletkeni (yıldırımdan koruma amaçlı iniş?) — sade toprak şeridi
  box(BX + 0.28, 0.03, 0.03, earthMat, T[0], TOP - 0.02, T[1] + BZ / 2 + 0.14, gT, false);
  // trafo binası AG çıkış buşingleri (4) — ön yüz üstünde, yeraltı kablosuyla AG direğine gider
  const lvTops = OFFS.map((o) => {
    const x = T[0] + pl[0] * o * 0.8, z = T[1] + BZ / 2 + 0.1;
    cyl(0.045, 0.14, M.porcelain, x, TOP + 0.02, z, gT, 12);
    return [x, TOP + 0.1, z];
  });

  /* Çelik direk (kafes tipi, OG taşıyıcı): 4 ayak, kuşaklar, çaprazlar, travers ve 3 OG izolatörü. */
  const F0 = [-20, -15.5];
  const pf = (() => { const dx = T[0] - F0[0], dz = T[1] - F0[1], L = Math.hypot(dx, dz); return [-dz / L, dx / L]; })();
  function latticePole(x, z, h, parent) {
    const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]], half = (y) => 0.36 - (y / h) * 0.26;
    const P = (i, y) => new THREE.Vector3(x + legs[i][0] * half(y), y, z + legs[i][1] * half(y));
    legs.forEach((_, i) => bar(P(i, 0), P(i, h), 0.035, M.metal, parent, 8));
    let pt = 2.0;
    for (let y = 0.5; y <= h; y += 0.9) {
      for (let i = 0; i < 4; i++) bar(P(i, y), P((i + 1) % 4, y), 0.018, M.metal, parent, 6);
      if (y > 0.6) for (let i = 0; i < 4; i++) { bar(P(i, y - 0.9 > 0 ? y - 0.9 : 0), P((i + 1) % 4, y), 0.014, M.metal, parent, 6); bar(P((i + 1) % 4, y - 0.9 > 0 ? y - 0.9 : 0), P(i, y), 0.014, M.metal, parent, 6); }
    }
    bar(P(0, h), P(2, h), 0.03, M.metal, parent, 6); bar(P(1, h), P(3, h), 0.03, M.metal, parent, 6);
    box(0.8, 0.22, 0.8, M.slab, x, 0.1, z, parent);
    return P;
  }
  const F0P = latticePole(F0[0], F0[1], 9.6, gOG);
  // OG traversi + 3 izolatör
  const trH = 8.8;
  bar(new THREE.Vector3(F0[0] - pf[0] * 0.85, trH, F0[1] - pf[1] * 0.85), new THREE.Vector3(F0[0] + pf[0] * 0.85, trH, F0[1] + pf[1] * 0.85), 0.045, M.metal, gOG, 8);
  const hvSrc = [-0.62, 0, 0.62].map((o) => {
    const x = F0[0] + pf[0] * o, z = F0[1] + pf[1] * o;
    cyl(0.07, 0.08, M.porcelain, x, trH + 0.06, z, gOG, 12);
    cyl(0.045, 0.3, M.porcelain, x, trH + 0.22, z, gOG, 12);
    return [x, trH + 0.38, z];
  });
  const ogMat = new THREE.MeshStandardMaterial({ color: 0x3a3f46, roughness: 0.5, metalness: 0.3 });
  hvSrc.forEach((a, k) => tube(catenary(a, hvTops[k], 0.5, 16), 0.024, ogMat, gOG));
  // OG hattı uzaklaşan ikinci çelik direk (ufka doğru)
  const F1 = [F0[0] - pf[0] * 8.5 - dl[0] * 1.6, F0[1] - pf[1] * 8.5 - dl[1] * 1.6];
  latticePole(F1[0], F1[1], 9.6, gOG);
  bar(new THREE.Vector3(F1[0] - pf[0] * 0.85, trH, F1[1] - pf[1] * 0.85), new THREE.Vector3(F1[0] + pf[0] * 0.85, trH, F1[1] + pf[1] * 0.85), 0.045, M.metal, gOG, 8);
  hvSrc.forEach((a, k) => {
    const o = [-0.62, 0, 0.62][k], x = F1[0] + pf[0] * o, z = F1[1] + pf[1] * o;
    cyl(0.045, 0.3, M.porcelain, x, trH + 0.22, z, gOG, 12);
    tube(catenary([x, trH + 0.38, z], a, 0.42, 14), 0.024, ogMat, gOG);
  });
  void F0P;

  /* ---------- AG dağıtım hattı: betonarme direkler (traversli) ---------- */
  const gA = mk('agline');
  const D_REINF = M.concrete;
  function agPole(p, h, parent) {
    // betonarme direk: hafif konik gövde, beton kaide, direk numarası levhası, tırmanma çivileri
    tcyl(0.42, 0.3, 0.42, M.concrete, p[0], 0.1, p[1], parent, 20);
    tcyl(0.15, 0.085, h, D_REINF, p[0], h / 2 + 0.28, p[1], parent, 18);
    cylinderBand(p, h, parent);
    // sarı-siyah direk numara levhası
    const plate = textPlane(0.26, 0.34, (g, W, Hh) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#111'; g.font = '800 92px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.id, W / 2, Hh * 0.36); g.font = '700 44px Inter, sans-serif'; g.fillText('AG', W / 2, Hh * 0.72); });
    plate.mesh.position.set(p[0] + dl[0] * 0.17 - pl[1] * 0.02, 2.15, p[1] + dl[1] * 0.17 + pl[0] * 0.02);
    plate.mesh.rotation.y = Math.atan2(dl[0], dl[1]);
    parent.add(plate.mesh);
  }
  function cylinderBand(p, h, parent) { /* tırmanma çivileri (demir basamak) */
    for (let y = 2.6; y < h - 0.4; y += 0.55) {
      const s = y % 1.1 < 0.55 ? 1 : -1;
      bar(new THREE.Vector3(p[0] - pl[0] * 0.1 * s, y, p[1] - pl[1] * 0.1 * s), new THREE.Vector3(p[0] + pl[0] * 0.26 * s, y, p[1] + pl[1] * 0.26 * s), 0.014, M.metal, parent, 6);
    }
  }
  MP.id = '152/3'; S.id = '152/4';
  agPole(MP, 7.3, gA);
  const mTop = crossarm(MP, 6.62, 0.75, gA);
  agPole(S, 7.1, gA);
  const sTop = crossarm(S, 6.42, 0.75, gA);
  // travers altı çapraz destekler
  [MP, S].forEach((p, i) => {
    const y = i === 0 ? 6.62 : 6.42;
    [-1, 1].forEach((s) => tube([[p[0], y - 0.75, p[1]], [p[0] + pl[0] * s * 0.62, y - 0.04, p[1] + pl[1] * s * 0.62]], 0.02, M.metal, gA, 8, 6));
  });
  // AG hattı: trafo binası buşinglerinden yeraltı kablosuyla MP direğine, sonra havai iletkenlerle S direğine
  for (let k = 0; k < 4; k++) {
    const a = lvTops[k];
    const gx = MP[0] + pl[0] * OFFS[k], gz = MP[1] + pl[1] * OFFS[k];
    tube([a, [a[0], TOP - 0.05, a[2] + 0.16], [a[0], 1.3, a[2] + 0.22], [a[0], 0.05, a[2] + 0.5], [gx, 0.035, gz], [gx, 0.5, gz]], 0.024, wireMats[k], gA, 28, 8);
    tube(catenary(mTop[k], sTop[k], 0.32, 14), 0.02, wireMats[k], gA);
  }
  // AG hattı S direğinden sonraki direğe devam eder (hat sürekliliği)
  const S2 = [S[0] + dl[0] * 9, S[1] + dl[1] * 9];
  agPole(S2, 7.1, gA);
  const s2Top = crossarm(S2, 6.42, 0.75, gA);
  for (let k = 0; k < 4; k++) tube(catenary(sTop[k], s2Top[k], 0.32, 14), 0.02, wireMats[k], gA);

  /* ---------- Etiketler: sokak ---------- */
  label('Narlı trafo binası · 400 kVA · 34,5/0,4 kV · Dyn11', T[0], 3.9, T[1]);
  label('Çelik direk (kafes tipi) · OG 34,5 kV', F0[0], 10.2, F0[1]);
  label('Betonarme direk · AG 0,4 kV (L1 L2 L3 N)', MP[0], 8.0, MP[1]);
  label('Servis direği · betonarme direk, traversli', S[0], 7.75, S[1]);
  label('OG iletkenleri · 34,5 kV', (F0[0] + T[0]) / 2 - 0.6, 6.3, (F0[1] + T[1]) / 2 - 0.4);

  /* ---------- Apartman ---------- */
  const APT = [-12, 2];
  ref.APT = APT;
  const gApt = new THREE.Group();
  gApt.position.set(APT[0], 0, APT[1]);
  ctx.scene.add(gApt);
  parts.apartman = gApt;
  const AW = 5.2, AD = 4.6, AH = 5.4;
  const PLASTER = M.plaster || M.wall, BRICK = M.brick || M.wall;
  box(AW + 0.3, 0.18, AD + 0.3, M.slab, 0, -0.09, 0, gApt);
  box(AW, 0.14, AD, M.slab, 0, 2.7, 0, gApt);
  box(AW + 0.16, 0.14, AD + 0.16, M.slab, 0, AH + 0.07, 0, gApt);
  box(AW, AH, 0.16, PLASTER, 0, AH / 2, -AD / 2, gApt, true);
  box(0.16, AH, AD, PLASTER, -AW / 2, AH / 2, 0, gApt, true);
  box(0.16, AH, AD, PLASTER, AW / 2, AH / 2, 0, gApt, true);
  // tuğla su basman + köşe pilastrları
  box(AW + 0.08, 0.9, 0.2, BRICK, 0, 0.45, -AD / 2, gApt);
  box(0.2, 0.9, AD + 0.08, BRICK, -AW / 2, 0.45, 0, gApt);
  box(0.2, 0.9, AD + 0.08, BRICK, AW / 2, 0.45, 0, gApt);
  // çatı: kiremit kaplı düz çatı + korkuluk + baca
  const roofTile = M.roof ? M.roof.clone() : M.slab; roofTile.map = M.roof ? M.roof.map.clone() : null;
  if (roofTile.map) { roofTile.map.repeat.set(2, 2); roofTile.map.needsUpdate = true; }
  const roofP = new THREE.Mesh(new THREE.PlaneGeometry(AW + 0.5, AD + 0.5), roofTile);
  roofP.rotation.x = -Math.PI / 2; roofP.position.set(0, AH + 0.15, 0); roofP.receiveShadow = true; gApt.add(roofP);
  box(0.14, 0.3, AD + 0.5, M.slab, -AW / 2 - 0.2, AH + 0.3, 0, gApt);
  box(0.14, 0.3, AD + 0.5, M.slab, AW / 2 + 0.2, AH + 0.3, 0, gApt);
  box(AW + 0.5, 0.3, 0.14, M.slab, 0, AH + 0.3, -AD / 2 - 0.2, gApt);
  box(AW + 0.5, 0.3, 0.14, M.slab, 0, AH + 0.3, AD / 2 + 0.2, gApt);
  box(0.5, 1.0, 0.5, BRICK, 1.4, AH + 0.65, -1.2, gApt);
  box(0.6, 0.08, 0.6, M.darkMetal, 1.4, AH + 1.19, -1.2, gApt);
  // pencereler (yan cepheler) + denizlik
  const win = (side, z, y, lit) => {
    const px = side * (AW / 2 + 0.085);
    box(0.05, 1.05, 1.15, M.white, px, y, z, gApt);
    box(0.06, 0.9, 1.0, lit ? M.windowLit : M.window, px + side * 0.012, y, z, gApt, false);
    box(0.12, 0.06, 1.3, M.slab, px + side * 0.03, y - 0.58, z, gApt);
    box(0.07, 0.95, 0.05, M.white, px + side * 0.02, y, z, gApt, false);
  };
  [-1, 1].forEach((s) => { win(s, 0.9, 1.65, false); win(s, -1.0, 1.65, s < 0); win(s, 0.9, 4.2, s > 0); win(s, -1.0, 4.2, false); });
  // arka cephede apartman giriş kapısı ve numara tabelası
  box(1.0, 2.1, 0.08, M.door || M.darkMetal, 0.9, 1.05, -AD / 2 - 0.1, gApt);
  box(1.2, 0.1, 0.16, M.slab, 0.9, 2.16, -AD / 2 - 0.12, gApt);
  // çatı saçağı
  box(AW + 0.5, 0.07, 0.3, M.darkMetal, 0, AH + 0.1, -AD / 2 - 0.2, gApt);
  const aptFloor = (color, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(AW - 0.12, AD - 0.12), new THREE.MeshStandardMaterial({ color, roughness: 0.88 }));
    m.rotation.x = -Math.PI / 2; m.position.set(0, y, 0); m.receiveShadow = true; gApt.add(m);
  };
  aptFloor(0xc9c4b8, 0.006);
  aptFloor(0xd9c9a8, 2.776);

  const MCZ = -AD / 2 + 0.16;
  // Sayaç panosu (4 daire)
  box(1.5, 0.85, 0.14, M.panelBody, -1.35, 1.45, MCZ, gApt);
  box(1.44, 0.79, 0.02, M.panelIn, -1.35, 1.45, MCZ + 0.055, gApt, false);
  for (let k = 0; k < 4; k++) {
    const mxp = -1.8 + k * 0.3;
    box(0.22, 0.3, 0.07, M.meter, mxp, 1.58, MCZ + 0.09, gApt);
    box(0.14, 0.06, 0.012, M.lcd, mxp, 1.67, MCZ + 0.13, gApt, false);
    box(0.2, 0.1, 0.006, M.glass, mxp, 1.55, MCZ + 0.128, gApt, false);
    box(0.055, 0.1, 0.06, M.dev, mxp, 1.2, MCZ + 0.085, gApt);
    cyl(0.025, 0.012, M.devDark, mxp, 1.2, MCZ + 0.122, gApt, 12).rotation.x = Math.PI / 2;
  }
  // Bina giriş panosu (ana kesici + SPD)
  box(0.78, 0.85, 0.14, M.panelBody, 0.62, 1.45, MCZ, gApt);
  box(0.72, 0.79, 0.02, M.panelIn, 0.62, 1.45, MCZ + 0.055, gApt, false);
  box(0.14, 0.18, 0.07, M.devDark, 0.44, 1.5, MCZ + 0.09, gApt);
  box(0.05, 0.03, 0.03, M.red, 0.44, 1.52, MCZ + 0.14, gApt, false);
  box(0.07, 0.2, 0.07, M.dev, 0.7, 1.5, MCZ + 0.09, gApt);
  box(0.04, 0.04, 0.012, M.led, 0.7, 1.55, MCZ + 0.13, gApt, false);
  // Yeraltı servis kablosu
  tube([[-1.9, -0.02, -3.6], [-1.9, 0.55, -3.05], [-1.85, 1.02, -2.3], [-1.85, 1.05, MCZ + 0.02]], 0.035, M.black, gApt);
  // Kolon hattı (şaft) ve NYY kablo
  box(0.1, 5.1, 0.34, M.shaft, 2.2, 2.6, -1.8, gApt);
  for (let y = 0.4; y < 5.1; y += 0.5) box(0.24, 0.045, 0.05, M.darkMetal, 2.05, y, -1.95, gApt, false);
  const riser = tube([[1.95, 0.25, -1.8], [1.95, 5.06, -1.8], [1.4, 5.06, -1.82], [-0.9, 5.06, -1.84], [-0.9, 5.02, -2.1], [-0.9, 4.66, -2.1]], 0.036, M.black, gApt);
  ref.riser = riser;

  // Tali pano (1. kat dairesi)
  const tali = new THREE.Group();
  gApt.add(tali);
  parts.taliPano = tali;
  // iç aydınlatma: her katta sıcak ışıklı tavan armatürü (küçük point light ile)
  const aptLampG = cyl(0.16, 0.05, M.lamp, -0.2, 2.66, 0.3, gApt, 24); aptLampG.castShadow = false;
  const aptLamp1 = cyl(0.16, 0.05, M.lamp, -0.2, 5.3, 0.3, gApt, 24); aptLamp1.castShadow = false;
  const aptLightG = new THREE.PointLight(0xffd08a, 9, 8, 2); aptLightG.position.set(-0.2, 2.3, 0.3); gApt.add(aptLightG);
  const aptLight1 = new THREE.PointLight(0xffd08a, 7, 8, 2); aptLight1.position.set(-0.2, 4.9, 0.3); gApt.add(aptLight1);
  const TZ = -AD / 2 + 0.16;
  box(0.82, 0.62, 0.13, M.panelBody, -0.9, 4.35, TZ, tali);
  box(0.76, 0.56, 0.02, M.panelIn, -0.9, 4.35, TZ + 0.055, tali, false);
  // tali pano içi: ana şalter (2P), KAR (30 mA) ve 5 MCB
  box(0.08, 0.1, 0.05, M.dev, -1.19, 4.36, TZ + 0.09, tali);
  box(0.03, 0.025, 0.02, M.devDark, -1.19, 4.375, TZ + 0.12, tali, false);
  box(0.08, 0.1, 0.05, M.rcd, -1.08, 4.36, TZ + 0.09, tali);
  box(0.03, 0.02, 0.012, M.yellow, -1.08, 4.385, TZ + 0.122, tali, false);
  const flatCols = [0xf5b942, 0x60a5fa, 0xc084fc, 0x2dd4bf, 0xfb923c];
  for (let i = 0; i < 5; i++) {
    const x = -0.93 + i * 0.052;
    box(0.042, 0.09, 0.05, M.dev, x, 4.36, TZ + 0.09, tali);
    box(0.042, 0.012, 0.004, new THREE.MeshStandardMaterial({ color: flatCols[i], roughness: 0.4 }), x, 4.325, TZ + 0.118, tali, false);
    box(0.018, 0.026, 0.02, M.devDark, x, 4.37, TZ + 0.125, tali, false);
  }
  // daire linyeleri (kısa gösterim)
  tube([[-1.19, 4.42, TZ + 0.09], [-1.19, 4.58, TZ + 0.09]], 0.006, wireMats[0], tali);
  tube([[-0.93, 4.42, TZ + 0.07], [-0.93, 5.0, TZ + 0.07], [-0.93, 5.01, -1.4], [-0.9, 5.28, 0.2]], 0.008, wireMats[0], tali);
  tube([[-0.83, 4.42, TZ + 0.07], [-0.83, 4.92, -1.5], [-2.46, 4.92, -0.6], [-2.46, 3.3, -0.6]], 0.008, wireMats[3], tali);
  const aptLamp = cyl(0.16, 0.05, M.lamp, -0.9, 5.26, 0.2, tali, 24);
  aptLamp.castShadow = false;
  socketG(gApt, -2.5, 3.32, -0.6, Math.PI / 2);
  box(1.2, 0.4, 0.65, M.furn, 0.7, 2.98, 1.05, gApt); // kanepe (bağlam)

  function socketG(parent, x, y, z, rotY) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; parent.add(g);
    box(0.09, 0.09, 0.02, M.white, 0, 0, 0, g);
    cyl(0.02, 0.012, M.devDark, 0, 0, 0.012, g, 14).rotation.x = Math.PI / 2;
    return g;
  }
  // apartman etiketleri (dünya koordinatı)
  const AL = (text, x, y, z, cls) => label(text, APT[0] + x, y, APT[1] + z, cls);
  AL('Sayaç panosu · 4 daire', -1.35, 2.15, MCZ + 0.2);
  AL('Bina giriş panosu (ana kesici + SPD)', 0.62, 2.15, MCZ + 0.2);
  AL('Kolon hattı · NYY 5×16 mm²', 2.05, 3.1, -1.5);
  AL('Tali pano (daire) · 2P + KAR + MCB', -0.9, 4.95, TZ + 0.2);
  AL('ZEMİN KAT · bina girişi', -1.6, 0.06, 1.2, 'room');
  AL('1. KAT · daire', -1.6, 2.84, 1.2, 'room');
  ref.aptRooms = [
    { text: 'APARTMAN · zemin kat', x: APT[0] - 1.8, z: APT[1] + 2.0 },
    { text: 'APARTMAN · 1. kat', x: APT[0] - 1.8, z: APT[1] - 0.6 },
  ];
  AL('Yeraltı servis kablosu', -1.9, 0.5, -3.3);

  /* ---------- Sanayi tesisi ---------- */
  const SAN = [16, 2.5];
  ref.SAN = SAN;
  const gS = new THREE.Group();
  gS.position.set(SAN[0], 0, SAN[1]);
  ctx.scene.add(gS);
  parts.sanayi = gS;
  box(9.0, 0.22, 5.8, M.concrete, 0, -0.11, 0, gS);
  box(8.6, 3.3, 0.12, M.corrugated || M.wall, 0, 1.65, -2.55, gS, true);
  // çelik taşıyıcı kolonlar ve ön kiriş (kesit görünüm için ön yüz açık)
  [-4.28, -1.4, 1.4, 4.28].forEach((x) => { box(0.1, 3.4, 0.1, M.darkMetal, x, 1.7, -2.46, gS); box(0.1, 3.4, 0.1, M.darkMetal, x, 1.7, 2.62, gS); });
  box(8.9, 0.14, 0.12, M.darkMetal, 0, 3.42, 2.62, gS);
  box(8.9, 0.14, 0.12, M.darkMetal, 0, 3.42, -2.46, gS);
  // duvar dibi beton su basman + pencere şeridi
  box(8.6, 0.5, 0.16, M.slab, 0, 0.25, -2.52, gS);
  [-2.9, -1.5, -0.1, 1.3, 2.7].forEach((x, i) => {
    box(1.0, 0.5, 0.06, M.white, x, 2.55, -2.46, gS, false);
    box(0.88, 0.4, 0.07, i % 2 ? M.windowLit : M.window, x, 2.55, -2.44, gS, false);
  });

  // OG hücre
  const hucre = new THREE.Group();
  gS.add(hucre);
  parts.sHucre = hucre;
  box(1.1, 2.05, 0.95, M.metal, -3.25, 1.03, -1.55, hucre);
  box(0.95, 1.85, 0.03, M.panelBody, -3.25, 1.04, -1.065, hucre);
  box(0.7, 0.025, 0.02, M.brown, -3.25, 1.72, -1.045, hucre, false);
  box(0.7, 0.025, 0.02, M.brown, -3.25, 1.66, -1.045, hucre, false);
  box(0.7, 0.025, 0.02, M.brown, -3.25, 1.6, -1.045, hucre, false);
  box(0.24, 0.2, 0.035, M.devDark, -3.45, 1.36, -1.04, hucre);
  box(0.04, 0.04, 0.015, M.led, -3.1, 1.42, -1.04, hucre, false);
  box(0.04, 0.04, 0.015, M.red, -3.0, 1.42, -1.04, hucre, false);
  cyl(0.03, 0.14, M.devDark, -2.95, 1.1, -1.03, hucre, 10);

  // Sanayi trafosu 1000 kVA
  const sTr = new THREE.Group();
  gS.add(sTr);
  parts.sTrafo = sTr;
  box(1.5, 1.55, 1.05, M.tank, -1.6, 0.88, -1.4, sTr);
  box(1.62, 0.1, 0.16, M.darkMetal, -1.6, 0.07, -1.78, sTr);
  box(1.62, 0.1, 0.16, M.darkMetal, -1.6, 0.07, -1.02, sTr);
  for (let k = 0; k < 5; k++) {
    const fz = -1.4 + (k - 2) * 0.2;
    box(0.26, 1.05, 0.045, M.tank, -0.72, 0.95, fz, sTr);
    box(0.26, 1.05, 0.045, M.tank, -2.48, 0.95, fz, sTr);
  }
  box(1.6, 0.08, 1.15, M.darkMetal, -1.6, 1.69, -1.4, sTr);
  for (let k = -1; k <= 1; k++) cyl(0.06, 0.36, M.porcelain, -1.6 + k * 0.3, 1.9, -1.64, sTr, 12);
  for (let k = 0; k < 4; k++) cyl(0.042, 0.2, M.porcelain, -1.6 + (k - 1.5) * 0.2, 1.83, -1.2, sTr, 10);
  const cons = cyl(0.15, 1.0, M.tank, -1.6, 2.16, -1.66, sTr, 18);
  cons.rotation.z = Math.PI / 2;
  tube(catenary([-0.95, 1.95, -1.2], [0.5, 2.0, -1.5], 0.12, 8), 0.045, M.black, gS);

  // Ana dağıtım panosu (önü açık kesit)
  const pano = new THREE.Group();
  gS.add(pano);
  parts.sPano = pano;
  box(3.5, 2.15, 0.08, M.panelIn, 2.05, 1.1, -1.92, pano);
  box(3.5, 0.07, 0.75, M.panelBody, 2.05, 2.15, -1.55, pano);
  box(3.5, 0.07, 0.75, M.panelBody, 2.05, 0.07, -1.55, pano);
  box(0.07, 2.15, 0.75, M.panelBody, 0.33, 1.1, -1.55, pano);
  box(0.07, 2.15, 0.75, M.panelBody, 3.77, 1.1, -1.55, pano);
  const inner = new THREE.Group();
  gS.add(inner);
  parts.sPanoInner = inner;
  // bakır baralar
  const bus = new THREE.Group();
  inner.add(bus);
  parts.sBus = bus;
  const busMats = [M.brown, M.darkMetal, M.grey, M.blue];
  busMats.forEach((mat, i) => box(3.05, 0.05, 0.1, mat, 2.05, 1.88 - i * 0.075, -1.74, bus, false));
  const peBus = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.05, 0.1), earthMat);
  peBus.position.set(2.05, 1.5, -1.74); bus.add(peBus);
  [0.85, 2.05, 3.25].forEach((x) => box(0.09, 0.52, 0.12, M.devDark, x, 1.7, -1.82, inner, false));
  // TMŞ (MCCB) 4P 250 A
  const mccb = new THREE.Group();
  mccb.position.set(0.72, 1.16, -1.68);
  inner.add(mccb);
  box(0.28, 0.4, 0.17, M.devDark, 0, 0, 0, mccb);
  box(0.05, 0.12, 0.04, M.red, 0, 0.02, 0.1, mccb, false);
  box(0.22, 0.08, 0.01, M.dev, 0, -0.13, 0.087, mccb, false);
  ref.sMccb = mccb;
  // çıkış feeder TMŞ'leri
  [1.28, 1.52, 1.76].forEach((x, i) => {
    box(0.18, 0.3, 0.14, M.dev, x, 1.08, -1.68, inner);
    box(0.035, 0.08, 0.03, M.devDark, x, 1.1, -1.6, inner, false);
    box(0.12, 0.02, 0.006, new THREE.MeshStandardMaterial({ color: flatCols[i], roughness: 0.4 }), x, 0.97, -1.608, inner, false);
  });
  // Kompanzasyon kademeleri
  const komp = new THREE.Group();
  inner.add(komp);
  parts.sKomp = komp;
  [2.62, 2.98, 3.34].forEach((x) => {
    box(0.24, 0.22, 0.14, M.dev, x, 0.98, -1.68, komp);
    box(0.05, 0.05, 0.012, M.led, x, 1.0, -1.6, komp, false);
    cyl(0.11, 0.36, M.metal, x, 0.56, -1.68, komp, 18);
  });
  // motor besleme kablosu
  tube([[1.28, 0.95, -1.68], [1.28, 0.08, -1.68], [1.3, 0.045, -0.6], [1.9, 0.045, 0.75], [1.95, 0.42, 1.1]], 0.03, M.black, gS);

  // Üç fazlı asenkron motor + pompa
  const motor = new THREE.Group();
  gS.add(motor);
  parts.motor = motor;
  box(1.7, 0.14, 0.8, M.slab, 2.05, 0.07, 1.25, motor);
  box(0.5, 0.24, 0.5, M.darkMetal, 1.55, 0.26, 1.25, motor);
  const mBody = cyl(0.3, 0.85, M.metal, 1.62, 0.66, 1.25, motor, 26);
  mBody.rotation.z = Math.PI / 2;
  for (let k = 0; k < 6; k++) {
    const ring = cyl(0.33, 0.025, M.metal, 1.33 + k * 0.115, 0.66, 1.25, motor, 26);
    ring.rotation.z = Math.PI / 2;
  }
  box(0.22, 0.14, 0.22, M.devDark, 1.62, 0.99, 1.25, motor);
  const shaft = cyl(0.045, 0.4, M.darkMetal, 2.22, 0.66, 1.25, motor, 14);
  shaft.rotation.z = Math.PI / 2;
  const volute = cyl(0.27, 0.24, M.tank, 2.52, 0.66, 1.25, motor, 24);
  volute.rotation.z = Math.PI / 2;
  cyl(0.085, 0.5, M.tank, 2.52, 1.03, 1.25, motor, 16);
  const outlet = cyl(0.085, 0.6, M.tank, 2.52, 1.3, 1.5, motor, 16);
  outlet.rotation.x = Math.PI / 2;
  // sanayi etiketleri
  const SL = (text, x, y, z, cls) => label(text, SAN[0] + x, y, SAN[1] + z, cls);
  SL('OG hücre · 34,5 kV', -3.25, 2.42, -1.5);
  SL('Trafo 1000 kVA · 34,5/0,4 kV · Dyn11', -1.6, 2.55, -1.3);
  SL('Ana dağıtım panosu · 1600 A', 2.05, 2.5, -1.45);
  SL('Motor 15 kW · 400 V 3~', 2.15, 1.55, 1.25);
  SL('Komp.', 3.34, 1.3, -1.5);
}
