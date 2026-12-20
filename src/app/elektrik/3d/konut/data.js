export const CIRCUITS0 = [
  { id: 'c1', tag: 'C1', name: 'Aydınlatma', P: 600, L: 18, S: 1.5, curve: 'B', In: 10, cos: 0.95, lim: 3, grp: 2, color: '#f5b942' },
  { id: 'c2', tag: 'C2', name: 'Salon prizleri', P: 2200, L: 22, S: 2.5, curve: 'C', In: 16, cos: 0.95, lim: 5, grp: 2, color: '#60a5fa' },
  { id: 'c3', tag: 'C3', name: 'Mutfak prizleri', P: 3000, L: 14, S: 2.5, curve: 'C', In: 16, cos: 0.95, lim: 5, grp: 2, color: '#c084fc' },
  { id: 'c4', tag: 'C4', name: 'Banyo ve termosifon', P: 2000, L: 16, S: 2.5, curve: 'C', In: 16, cos: 1.0, lim: 5, grp: 2, color: '#2dd4bf' },
  { id: 'c5', tag: 'C5', name: 'Klima', P: 1800, L: 12, S: 2.5, curve: 'C', In: 16, cos: 0.9, lim: 5, grp: 1, color: '#fb923c' },
].map((c) => ({ ...c, phases: 1 }));

/** Sayaç dış duvarda: MX, MZ */
export const EX = 1.75, EZ = -4.1, MX = 1.0, MZ = -3.13, POLE_X = 2;
export const PZ = -2.885, PX = 1.0, PY = 1.5, DEVZ = PZ - 0.008;
export const MCB_X0 = PX - 0.2, MCB_STEP = 0.055;
export const mcbX = (i) => MCB_X0 + i * MCB_STEP;

export const VIEWS = {
  genel: { pos: [5, 9, 18], tgt: [0, 0.6, -1] },
  pano: { pos: [1.35, 1.6, -1.45], tgt: [PX - 0.02, PY, PZ] },
  sayac: { pos: [2.3, 2.0, -5.6], tgt: [0.6, 1.45, MZ] },
  mutfak: { pos: [-0.75, 2.3, -2.3], tgt: [-3.3, 0.9, -1.15] },
  banyo: { pos: [-1.7, 2.35, 4.3], tgt: [-2.75, 0.75, 1.2] },
  toprak: { pos: [3.0, 1.45, -6.1], tgt: [EX - 0.15, 0.15, EZ + 0.4] },
  direk: { pos: [9, 6.5, -2], tgt: [POLE_X, 6, -8.6] },
  ust: { pos: [0, 12.5, 0.01], tgt: [0, 0, 0] },
};

export const INFO = {
  service: { a: [POLE_X, 7.6, -8.6], t: 'Şebeke girişi', b: 'Sokaktaki betonarme direkten üç faz ve bir nötr (4 iletken) geçer. Tek fazlı daire bunlardan yalnızca birini ve nötrü alır; aralarında yaklaşık 230 V vardır. Üç fazlı binalar dördünü de kullanır.', tip: 'Şebeke tarafında çalışma yalnızca yetkili ekiplerindir.' },
  meter: { a: [MX, 1.75, MZ - 0.1], t: 'Elektrik sayacı', b: 'Dağıtım şirketinin ölçü cihazı. Okunabilmesi için binanın dışında, kilitli kutudadır. Tükettiğiniz enerjiyi (kWh) sayar. Sayaçtan önceki bölüm şirkete aittir.', tip: 'Plombalıdır; kurcalamayın.' },
  main: { a: [PX - 0.2, PY - 0.1, PZ + 0.07], t: 'Ana şalter (2P)', b: 'Bütün daireyi tek hamlede ayırır. Anma akımı abonelik gücüne ve besleme kablosuna uygun seçilir.', tip: 'Tıklayın: şalteri kapatıp açın.' },
  kar: { a: [PX - 0.1, PY - 0.1, PZ + 0.07], t: 'Kaçak akım rölesi (30 mA)', b: 'Akım faz-nötr dışında bir yoldan (örneğin vücuttan) akarsa milisaniyeler içinde keser. Aşırı akıma karşı korumaz.', tip: 'Sarı TEST düğmesine tıklayın, röle atar. Kola tıklayıp sıfırlayın.' },
  mcb: { a: [PX, PY + 0.12, PZ + 0.07], t: 'Otomatik sigortalar (MCB)', b: 'Her devrenin kendi sigortası vardır. Aşırı yükte ısıl, kısa devrede manyetik olarak atar. B eğrisi 3–5, C eğrisi 5–10 katında manyetik açar.', tip: 'Bir sigortaya tıklayın: devre enerjisiz kalır.' },
  cables: { a: [2.6, 2.46, PZ], t: 'Kablolar ve renkler', b: 'Kesit akıma ve döşemeye göre seçilir: aydınlatma 1,5 mm², priz 2,5 mm² başlangıç noktasıdır. Bu modelde faz kırmızı, nötr siyah, koruma iletkeni sarı-yeşil gösterilir.', tip: 'Kabloya tıklayın: devrenin hesabı açılır.' },
  outlets: { a: [-3.4, 1.1, -2.93], t: 'Priz ve armatürler', b: 'Her devre bir hat boyunca prizleri ve armatürleri besler. Islak hacimde uygun IP sınıfı ve 30 mA KAR zorunludur.', tip: 'Bir prize veya lambaya tıklayın.' },
  earth: { a: [EX, 0.08, EZ], t: 'Topraklama', b: 'Sarı-yeşil koruma iletkeni, panodaki PE barasından toprak çubuğuna gider. Arızada akım güvenli yoldan akar. Şart: Ra × IΔn ≤ 50 V.', tip: 'Direnci hesap kartında değiştirin. Yönetmelik sınırlarını kontrol edin.' },
};

export const STEPS = [
  { t: 'Şebeke', view: 'direk', key: 'service' },
  { t: 'Sayaç', view: 'sayac', key: 'meter' },
  { t: 'Ana şalter', view: 'pano', key: 'main', door: true },
  { t: 'KAR', view: 'pano', key: 'kar', door: true },
  { t: 'Sigortalar', view: 'pano', key: 'mcb', door: true },
  { t: 'Kablolar', view: 'genel', key: 'cables' },
  { t: 'Priz ve ışık', view: 'mutfak', key: 'outlets' },
  { t: 'Topraklama', view: 'toprak', key: 'earth' },
];
