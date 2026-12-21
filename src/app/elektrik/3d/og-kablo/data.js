/** OG/YG kablo seçimi: akım taşıma, gerilim düşümü ve kısa devre ısıl kapasitesi rehberi. */

export const LESSONS = [
  {
    k: 'yapi', g: 'Temel', t: 'OG Kablo Yapısı', real: 'Bakır iletken, XLPE yalıtım, ekran ve kılıf katmanları',
    cam: { pos: [7, 5, 11], tgt: [0, 1.5, 0] }, calc: 'yapi',
    p: [
      'Orta gerilim kablosu içten dışa katmanlardan oluşur: çok telli bakır ya da alüminyum iletken, yarı iletken ekran, XLPE yalıtım, tekrar yarı iletken ekran, metal ekran (bakır tel ya da şerit) ve dış kılıf.',
      'Yarı iletken ekranlar iletken ve yalıtım yüzeyindeki elektrik alanını düzgünleştirir; köşe ve boşluklarda alan yığılmasını önler. Metal ekran arıza akımını ve kapasitif akımı toprağa taşır.',
      '$$R = \\dfrac{\\rho_{90}}{S}$$',
      'İletken direnci kesitle ters orantılıdır: $S$ büyüdükçe hem direnç hem kayıp azalır, kablo kalınlaşır ve maliyet artar. Seçim bu dengenin hesabıdır.',
    ],
    use: 'Trafo merkezleri, ring şebekeler ve fabrika içi OG dağıtım hatlarında 12/20 kV, 19/33 kV ya da 36 kV sınıfı kablolar.',
  },
  {
    k: 'akis', g: 'Tasarım', t: 'Akım Taşıma ve Düzeltme', real: 'Toprak sıcaklığı, özdirenç, derinlik ve gruplama katsayıları',
    cam: { pos: [15, 10, 18], tgt: [0, 0.6, 0] }, under: true, calc: 'akis',
    p: [
      'Kataloktaki anma akımı $I_z$, standart ortam koşulları içindir. Gerçek döşemede toprak sıcaklığı, toprağın ısı özdirenci, gömme derinliği ve yan yana kablo sayısı bu değeri düşürür.',
      '$$I_z = I_{tablo} \\cdot k_{sicaklik} \\cdot k_{ozdirenc} \\cdot k_{derinlik} \\cdot k_{grup}$$',
      'Seçim koşulu $I_b \\le I_n \\le I_z$ olmalıdır: yük akımı, koruma cihazının anma akımı ve düzeltilmiş kablo taşıma kapasitesi sıralaması bozulmamalıdır. Aşırı sıcak toprakta XLPE yalıtımın 90 °C sınırı hızla dolduğundan katsayılar ihmal edilmez.',
    ],
    use: 'Kablo kesiti ve paralel kablo sayısını belirlerken; termik görüntüleme ve yük ölçümüyle sonradan doğrulanır.',
  },
  {
    k: 'gerilim', g: 'Tasarım', t: 'Gerilim Düşümü', real: 'Uzun OG beslemesinde direnç ve reaktansın payı',
    cam: { pos: [15, 8, 18], tgt: [0, 1.2, 0] }, calc: 'gerilim',
    p: [
      'Akım kablodan geçerken iletken direnci ve reaktansı üzerinde gerilim düşer. Üç fazlı hatta düşüm; akım, hat boyu, güç katsayısı ve birim empedansın fonksiyonudur.',
      '$$\\Delta U\\% = \\dfrac{\\sqrt{3}\\,I\\,L\\,(R\\cos\\varphi + X\\sin\\varphi)}{U_n}\\cdot 100$$',
      'OG hatlarında empedansın reaktif kısmı, kesit büyüdükçe dirence yaklaşır hatta geçer. Bu yüzden kesiti büyütmek gerilim düşümünü sınırsız azaltmaz; çok uzun hatlarda kompanzasyon ya da ikinci besleme gerekir.',
      'Dağıtım şebekesinde genelde toplam düşümün belirli bir yüzde altında kalması istenir; abone tarafında ise cihaz dayanımı ve reaktif ceza sınırları belirleyicidir.',
    ],
    use: 'Uzun ring hatları, fabrika beslemeleri ve trafo merkezleri arası bağlantı kablolarında kesit seçiminin ikinci kontrolüdür.',
  },
  {
    k: 'isil', g: 'Koruma', t: 'Kısa Devre Isıl Kapasitesi', real: 'Arıza süresince iletkenin sıcaklık artışı sınırı',
    cam: { pos: [11, 6.5, 14], tgt: [0, 1.5, 0] }, calc: 'isil',
    p: [
      'Kısa devre sırasında iletken, arıza süresi boyunca geçen akımın ısısıyla sıcaklık sıçraması yaşar. Adiabatik kabulle gerekli kesit, arıza akımı ve süresinin kareköküyle büyür.',
      '$$S \\ge \\dfrac{\\sqrt{I^2 t}}{k}$$',
      'Bakır–XLPE kablo için $k \\approx 143\\ \\text{A}\\sqrt{s}/\\text{mm}^2$ (90 °C’den 250 °C’ye). Örneğin 25 kA’de 1 sn arıza için en az yaklaşık 175 mm² gerekir; koruma süresi kısaltıldığında bu kesit hızla düşer.',
      'Kesit yalnızca akım taşımaya göre değil, koruma cihazının açma süresiyle birlikte bu koşula göre de denetlenir. Ekranın da kendi kısa devre dayanımı vardır.',
    ],
    use: 'OG hücre çıkışı, trafo beslemesi ve ring kablolarında kesin kontrol; toprak arızasında ekran akımı ayrıca hesaplanır.',
  },
  {
    k: 'kilif', g: 'Koruma', t: 'Ekran Topraklama ve Şarj Akımı', real: 'Metal ekranın topraklanma biçimi ve kapasitif akım',
    cam: { pos: [12, 7, 15], tgt: [0, 1.1, 0] }, calc: 'kilif',
    p: [
      'OG kablosu toprağa karşı bir kondansatör gibidir; her kilometrede küçük bir kapasitif şarj akımı çeker. Hat uzadıkça bu akım ve buna bağlı reaktif güç artar.',
      '$$I_c = 2\\pi f\\,C\\,U_0\\,L$$',
      'Metal ekran tek uçtan topraklanırsa kılıf üzerinde endüklenen gerilim boyla artar ve dokunma açısından sınırlanır. Çift uçtan topraklanırsa gerilim düşer ama ekran ile iletken arasındaki kuplaj dolaşım akımı oluşturur. Seçim hat boyu, kısa devre akımı ve ekran kesitine göre yapılır.',
      'Ekran topraklaması hücredeki topraklama barasına bağlanır; kablo başlıkları ve ekran bağlantısı bakımda ayrı ayrı kontrol edilir.',
    ],
    use: 'Uzun OG kablolu ring ve besleme hatlarında ekran bağlantı şeması, kılıf gerilimi ve dokunma güvenliği hesabında.',
  },
];

export const PARTS = {
  iletken: { t: 'Bakır İletken', b: 'Çok telli bakır ya da alüminyum. Kesiti akım taşıma, gerilim düşümü ve kısa devre ısıl kapasitesine göre seçilir.' },
  yalitim: { t: 'XLPE Yalıtım', b: 'Çapraz bağlı polietilen. Sürekli sıcaklık 90 °C, kısa devrede 250 °C’ye dayanır; OG kablosunun ana yalıtkanıdır.' },
  ekran: { t: 'Metal Ekran', b: 'Bakır tel veya şerit. Kapasitif akımı ve toprak arıza akımını taşır; kısa devrede kendi ısıl sınırı vardır.' },
  kilif: { t: 'Dış Kılıf', b: 'PVC ya da PE dış kılıf; nemi ve mekanik darbeyi engeller. Metal ekranın topraklanması ayrı bir bağlantıyla yapılır.' },
  yaricap: { t: 'Yarı İletken Ekran', b: 'İletken ve yalıtım yüzeyine uygulanan ince katman. Elektrik alanını düzgünleştirir, kısmi boşalma riskini azaltır.' },
  toprak: { t: 'Toprak Dolgu', b: 'Kablo kanalındaki çevre toprak. Isı özdirenci yükseldikçe kablo soğuyamaz, taşıma kapasitesi düşer.' },
  kablo: { t: 'OG Kablosu', b: 'Gömülü ya da kanalda çekili OG kablosu. Yan yana çok kablo varsa gruplama katsayısı uygulanır.' },
  isi: { t: 'Isı Yayılımı', b: 'Kablo kaybı çevresindeki toprağa yayılır. Toprak sıcak, kuru ya da sıkışıksa sıcaklık 90 °C sınırına erken dayanır.' },
  kaynak: { t: 'Besleme Ucu', b: 'Gerilimin kaynağa bağlandığı uç. Gerilim düşümü hesabı bu noktadan yük ucuna yapılır.' },
  yuk: { t: 'Yük Ucu', b: 'Trafo ya da dağıtım panosu. Gerilim düşümü ve kısa devre akımı bu noktada kontrol edilir.' },
  ekranToprak: { t: 'Ekran Topraklama', b: 'Metal ekranın topraklama barasına bağlandığı nokta. Tek uçlu ya da çift uçlu olabilir.' },
  ariza: { t: 'Toprak Arızası', b: 'Kablo ekranına akan arıza akımı ekranı ısıtır; süre ve akım ekran kesitine göre denetlenir.' },
};

const fmtr = (d) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: d });
export const fmt = (v, d = 1) => fmtr(d).format(v);

/** 1x bakır XLPE OG kablosu tipik değerleri (12/20–19/33 kV sınıfı, temsili). */
export const SECTIONS = [35, 50, 70, 95, 120, 150, 185, 240, 300, 400];
export const CABLES = {
  35: { Iz: 175, C: 0.19 }, 50: { Iz: 200, C: 0.21 }, 70: { Iz: 245, C: 0.24 }, 95: { Iz: 295, C: 0.27 },
  120: { Iz: 335, C: 0.3 }, 150: { Iz: 380, C: 0.33 }, 185: { Iz: 430, C: 0.36 }, 240: { Iz: 500, C: 0.41 },
  300: { Iz: 565, C: 0.46 }, 400: { Iz: 650, C: 0.52 },
};
export function cableProps(S) {
  const s = Math.max(35, S);
  const c = CABLES[s] ?? CABLES[400];
  return { R: 22.5 / s, X: 0.11, Iz: c.Iz, C: c.C };
}

const TEMP_K = { 10: 1.1, 15: 1.05, 20: 1, 25: 0.95, 30: 0.89, 35: 0.84, 40: 0.77 };
const RHO_K = { 0.7: 1.14, 1: 1, 1.5: 0.85, 2: 0.72, 3: 0.55 };
const DEPTH_K = { 0.5: 1.05, 0.7: 1, 1: 0.98, 1.2: 0.96, 1.5: 0.94 };
const GROUP_K = { 1: 1, 2: 0.85, 3: 0.75, 4: 0.68, 6: 0.6 };

export function calcAkim({ S, Ib, soilT, soilRho, depth, group }) {
  const { Iz: base } = cableProps(S);
  const k = (TEMP_K[soilT] ?? 1) * (RHO_K[soilRho] ?? 1) * (DEPTH_K[depth] ?? 1) * (GROUP_K[group] ?? 1);
  const Iz = base * k;
  return { base, k, Iz, ok: Ib <= Iz, balance: Iz / Math.max(1, Ib) };
}

export function calcGerilim({ S, Ib, Lkm, cosphi, Un }) {
  const { R, X } = cableProps(S);
  const sinphi = Math.sqrt(Math.max(0, 1 - cosphi * cosphi));
  const dU = Math.sqrt(3) * Ib * Lkm * (R * cosphi + X * sinphi); // V (R, X: Ω/km; L: km)
  const pct = (dU / Un) * 100;
  return { dU, pct, R, X, ok: pct <= 1.5 };
}

export function calcIsil({ S, Ik, t }) {
  const I = Ik * 1000, k = 143;
  const req = Math.sqrt(I * I * Math.max(0.01, t)) / k;
  const tmax = Math.pow((k * S) / I, 2);
  return { req, tmax, ok: S >= req };
}

export function calcKilif({ S, Lkm, Un, freq, bond }) {
  const { C, Iz } = cableProps(S);
  const U0 = (Un * 1000) / Math.sqrt(3), L = Lkm * 1000;
  const Ic = 2 * Math.PI * freq * C * 1e-6 * U0 * L;
  const Q = (3 * U0 * Ic) / 1000; // kVAr
  const ok = bond === 'both' || Lkm <= 1;
  return { C, Ic, Q, ok, Iz };
}
