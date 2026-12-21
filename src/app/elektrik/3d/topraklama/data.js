/** Topraklama ve elektrik güvenliği rehberi: dersler, parça açıklamaları ve canlı hesaplar. IEC 60364 / EN 50522 esas alınmıştır. */

export const LESSONS = [
  {
    k: 'neden', g: 'Temel', t: 'Neden Topraklarız?', real: 'Yalıtım hatasında gövdeye dokunan kişi',
    cam: { pos: [0, 9, 27], tgt: [0, 1.2, 0] }, calc: 'neden',
    p: [
      'Bir cihazın faz iletkeni yalıtımını kaybederse metal gövde şebeke gerilimine çıkar. Topraklama yoksa gövdeye dokunan ilk kişi arıza çevriminin parçası olur; vücut direnci kuru elde binlerce ohm, ıslak elde yaklaşık bin ohm mertebesindedir.',
      'Koruma iletkeni (PE) gövdeyi düşük empedanslı bir yolla topraklama sistemine bağlar. Arıza akımı büyür, sigorta ya da kaçak akım rölesi süreyi kısaltır; dokunma gerilimi, açma gerçekleşene kadar sınırlı süreyle görülür.',
      '$$I_B = \\dfrac{U_T}{R_B}$$',
      'Burada $U_T$ temas gerilimi, $R_B$ vücut ve temas direncidir. 30 mA mertebesi kalp ritmi için kritik eşik sayılır; bu yüzden 30 mA kaçak akım rölesi ek koruma olarak kullanılır.',
    ],
    use: 'Her metal gövdeli cihaz, pano, motor ve izolasyon hatası oluşabilecek her tesisat. Topraklama; arıza akımını büyütmek, gerilimleri sınırlamak ve koruyucu açmayı sağlamak içindir.',
  },
  {
    k: 'sistemler', g: 'Temel', t: 'TN, TT ve IT Sistemleri', real: 'Kaynağın ve gövdelerin topraklama biçimi tek harfle anlatılır',
    cam: { pos: [0, 14, 32], tgt: [0, 1, 0] }, calc: 'sistemler',
    p: [
      'Birinci harf kaynağın durumunu söyler: T, trafo yıldız noktasının doğrudan topraklı olduğu; I, topraktan yalıtılmış ya da yüksek empedansla bağlı olduğu anlamına gelir. İkinci harf ise gövdelerin toprağa nasıl bağlandığını gösterir: T doğrudan kendi elektroduna, N kaynağın topraklı noktasına iletkenle.',
      'TN sistemde arıza bir kısa devredir; akım PE üzerinden döner ve aşırı akım koruyucusu açar. TT sistemde döngü toprak dirençlerinden geçer, akım küçük kalır; hızlı açma için kaçak akım rölesi esastır. IT sistemde ilk arıza akımı küçüktür, sistem çalışmaya devam eder; ikinci arıza TN benzeri davranır.',
      '$$R_A\\, I_{\\Delta n} \\le U_L$$',
      'TT için temel koşul budur: topraklama direnci ile kaçak akım rölesi eşik akımının çarpımı izin verilen dokunma gerilimini (kuru ortamda 50 V) aşmamalıdır.',
    ],
    use: 'Türkiye dağıtım şebekesinde binalar çoğunlukla TN-C-S gelir, soket ve ıslak hacimlerde TT davranışı ve ek koruma gerekir. Hastane ameliyathaneleri ve proses endüstrisinde IT kullanılır.',
  },
  {
    k: 'elektrot', under: true, g: 'Uygulama', t: 'Topraklama Elektrotları', real: 'Çubuk, halka, temel ve levha elektrotları',
    cam: { pos: [0, 4.5, 25], tgt: [0, -0.8, 0] }, calc: 'elektrot',
    p: [
      'Düşey çubuk, derin ve nemli katmanlara ulaşmak için en yaygın çözümdür. Halka elektrot bina çevresini sarar, adım gerilimini düzeltir ve yıldırım topraklamasıyla birleştirilebilir. Beton içindeki temel donatısı iyi bağlanırsa büyük bir doğal elektrottur.',
      'Direnç esas olarak toprak özdirencine bağlıdır: nem, tuzluluk, sıcaklık ve donma mevsime göre katlarca değişir. Aynı elektrot yazın ve kışın çok farklı ölçülebilir.',
      '$$R_1 = \\dfrac{\\rho}{2\\pi L}\\left[\\ln\\left(\\dfrac{8L}{d}\\right)-1\\right]$$',
      'Paralel çubuklar birbirinin etki alanına girer; aralık çubuk boyundan küçükse verim düşer. Çubuklar en az boyları kadar uzak yerleştirilir.',
    ],
    use: 'Yapı topraklaması genelde temel ya da halka elektrotla, paratoner ve özel cihazlar ayrıca çubuklarla yapılır. Tüm topraklama sistemleri tek eşpotansiyel sistemde birleştirilir.',
  },
  {
    k: 'potansiyel', under: true, g: 'Güvenlik', t: 'Adım ve Temas Gerilimi', real: 'Elektrot çevresinde alçalan toprak potansiyeli',
    cam: { pos: [11, 9, 15], tgt: [3, 0.8, 0] }, calc: 'potansiyel',
    p: [
      'Arıza akımı toprağa tek noktadan girerse çevrede yarım küreler hâlinde yayılır ve potansiyel uzaklıkla hiperbolik azalır. Elektroda yakın adımlarda iki ayak arasındaki fark büyük olabilir.',
      'Adım gerilimi bir metre aralığındaki iki noktanın farkıdır; temas gerilimi, uzanabileceğiniz bir metal ile ayaklarınızın bastığı nokta arasındaki farktır. Potansiyel denetimi; halka elektrotlar, ızgara ve yalıtkan yüzeylerle bu farkları küçültür.',
      '$$V(r) = \\dfrac{I\\rho}{2\\pi r}, \\qquad U_{adim}=V(r)-V(r+1)$$',
      'Elektrodan uzaklaştıkça fark hızla küçülür; ancak akım büyükse, örneğin yıldırım ve OG arızasında, onlarca metre ötede bile fark tehlikeli olabilir.',
    ],
    use: 'OG merkezleri, paratonerler ve yüksek akımlı arızalarda çitleme, ızgara ve uzaktan kumanda; konutlarda ise eşpotansiyel bağlama ve hızlı açma temel önlemlerdir.',
  },
  {
    k: 'esit', g: 'Güvenlik', t: 'Eşpotansiyel Bağlama', real: 'Dokunulabilir her metal aynı potansiyelde',
    cam: { pos: [0, 3.8, 20], tgt: [0, 2, 0] }, calc: 'esit',
    p: [
      'Ana eşpotansiyel barası; su, gaz, ısıtma tesisatı, kablo tavaları, metal yapı ve temel topraklamasını aynı noktaya bağlar. Arıza anında hepsi birlikte yükselir; iki metal arasında dokunulabilir fark kalmaz.',
      'Bağlama arızayı gidermez; koruyucu açma çalışana kadar potansiyel farkını ortadan kaldırır. Bu yüzden hızlı açma ve eşpotansiyel bağlama birlikte düşünülür.',
      '$$S \\ge \\dfrac{\\sqrt{I^2 t}}{k}$$',
      'Bağlama iletkeni kesiti, koruyucu iletkende olduğu gibi adiabatik ısınmaya göre seçilir; bakır PVC için $k \\approx 115\\ \\text{A}\\sqrt{s}/\\text{mm}^2$.',
    ],
    use: 'Her binanın ana panosu yanında; banyo, mutfak ve yüzme havuzunda ek eşpotansiyel bağlama ayrıca uygulanır.',
  },
  {
    k: 'kar', g: 'Koruma', t: 'Kaçak Akım Rölesi (KAR)', real: 'Toroidden geçen akım farkını gören manyetik denge',
    cam: { pos: [0, 3.6, 18], tgt: [0, 2.2, 0] }, calc: 'kar',
    p: [
      'KAR, faz ve nötr iletkenlerinin ikisini de bir toroid çekirdekten geçirir. Normalde iki akım eşit ve zıt yönlüdür, çekirdekte net akı oluşmaz. Bir iletken üzerinden toprağa ya da gövdeye kaçak olursa fark akı belirir ve mekanizma açar.',
      '30 mA, insan vücudu için ek koruma değeridir; soketler, dış mekân ve ıslak hacimlerde kullanılır. 100 ve 300 mA değerleri yangın ve seçicilik içindir ama kişiyi tek başına korumaz.',
      'KAR aşırı yük ve kısa devreyi görmez; mutlaka sigorta ya da MCB ile birlikte kullanılır. Sürücü, EV şarjı ve DC kaçak üreten yüklerde A, F ya da B tipi seçilir.',
    ],
    use: 'Konutta banyo ve mutfak dahil tüm soket devreleri, sanayide taşınabilir el aletleri ve yangın riski olan dağıtım hatları.',
  },
  {
    k: 'acma', g: 'Koruma', t: 'Otomatik Açma ve Sigorta', real: 'Arıza akımı sigortayı mı açacak, kişi mi bekleyecek?',
    cam: { pos: [0, 5, 19], tgt: [0, 2.2, 0] }, calc: 'acma',
    p: [
      'TN sistemde koruma, arıza akımının aşırı akım cihazını yeterli sürede açacak büyüklükte olmasına dayanır. Kablo uzadıkça çevrim empedansı büyür, arıza akımı küçülür; uzun hatlarda sigorta geç açabilir.',
      'MCB manyetik açma eğrileri: B tipi 3–5 $I_n$, C tipi 5–10 $I_n$, D tipi 10–20 $I_n$ aralığında anında açar. Garanti için eğrinin üst değeri kullanılır.',
      '$$Z_S\\, I_a \\le U_0$$',
      'Burada $Z_S$ arıza çevrimi empedansı, $I_a$ belirlenen sürede açmayı garanti eden akımdır. Koşul sağlanmıyorsa kablo kalınlaştırılır, hat kısaltılır ya da kaçak akım rölesine geçilir.',
    ],
    use: 'Her uç devresinin sonunda; soket devrelerinde hızlı açma hedeflenir. Ölçümle çevrim empedansı doğrulanmadan tasarım tamamlanmış sayılmaz.',
  },
  {
    k: 'olcme', under: true, g: 'Uygulama', t: 'Ölçüm ve Bakım', real: 'Wenner dört uç ve gerilim düşümü yöntemi',
    cam: { pos: [0, 5, 28], tgt: [0, -0.5, 1] }, calc: 'olcme',
    p: [
      'Topraklama direnci, elektrottan uzağa yerleştirilen akım ve gerilim çubuklarıyla ölçülür. Gerilim çubuğu, elektrot ile akım çubuğu arasında yaklaşık %62 konumundayken ölçüm en güvenilirdir.',
      'Toprak özdirenci Wenner dizisiyle bulunur: dört çubuk eşit $a$ aralığıyla dizilir, ölçülen dirençten $\\rho = 2\\pi a R$ elde edilir. Aralık büyüdükçe daha derin katmanlar ölçülür.',
      'Kritik kusurların çoğu ölçümde görülür: gevşek klemens, kopuk halka, korozyon ve ayrılmış topraklama hattı. Süreklilik, çevrim empedansı ve KAR açma süresi de aynı kontrolün parçasıdır.',
    ],
    use: 'Her yeni tesisat tesliminde ve periyodik bakımda; özellikle yıldırım ve topraklama içeren sistemlerde mevsimsel ölçüm tekrarı önerilir.',
  },
];

export const PARTS = {
  ariza: { t: 'Arıza Noktası', b: 'Faz iletkeni gövdeye temas etti. Gövde artık şebeke geriliminde; dokunma gerilimi temas çözülene kadar sürer.' },
  govde: { t: 'Cihaz Gövdesi', b: 'Yalıtım hatasında faz potansiyeline çıkar. PE iletkeni bu gövdeyi toprağa düşük empedansla bağlar.' },
  pe: { t: 'Koruma İletkeni (PE)', b: 'Sarı-yeşil iletken. Arıza akımını kaynağa döndürerek koruyucuyu hızla açtırır; yük akımı taşımaz.' },
  toprak: { t: 'Topraklayıcı', b: 'Arıza akımının toprağa yayıldığı elektrot. Direnci ve çevresindeki potansiyel dağılımı güvenliği belirler.' },
  trafo: { t: 'Trafo Yıldız Noktası', b: 'AG nötrü. TN sistemde gövde iletkenleri bu noktaya, TT sistemde toprak elektroduna bağlıdır.' },
  pano: { t: 'Dağıtım Panosu', b: 'Sigorta ve kaçak akım rölesinin bulunduğu nokta. Zamanında açma, akımın büyüklüğüne ve çevrim empedansına bağlıdır.' },
  tn: { t: 'TN Sistem', b: 'Gövdeler kaynağın topraklı noktasına PE ile bağlıdır. Arıza kısa devredir; aşırı akım koruyucusu açar.' },
  tt: { t: 'TT Sistem', b: 'Gövdeler kendi elektroduna bağlıdır. Döngü direnci yüksek olduğu için kaçak akım rölesi esastır.' },
  it: { t: 'IT Sistem', b: 'Kaynak topraktan yalıtılmıştır. İlk arıza sistemden akım çekmez; izolasyon izleme alarmı gerekir.' },
  cubuk: { t: 'Düşey Çubuk', b: 'Bakır kaplı çelik çubuk nemli katmanlara iner. Birkaç çubuk paralellenirse aralık en az boy kadar tutulmalıdır.' },
  halka: { t: 'Halka Elektrot', b: 'Bina çevresini saran iletken. Adım gerilimini düzeltir ve yıldırım topraklamasıyla birleştirilebilir.' },
  temel: { t: 'Temel Elektrodu', b: 'Beton içindeki donatıya bağlanan doğal elektrot. Büyük temas alanı nedeniyle direnci düşük ve kararlıdır.' },
  levha: { t: 'Levha Elektrot', b: 'Toprağa gömülen metal levha. Alan darlığında kullanılır; çubuk ve halka genellikle daha verimlidir.' },
  met: { t: 'Ana Eşpotansiyel Barası', b: 'Tesisattaki tüm metal sistemlerin buluştuğu nokta. Arıza anında dokunulabilir metaller arasında fark bırakmaz.' },
  su: { t: 'Su Tesisatı Bağlantısı', b: 'Metal borular baraya bağlanır; boruya dokunan kişi ile cihaz gövdesi aynı potansiyelde kalır.' },
  gaz: { t: 'Gaz Tesisatı Bağlantısı', b: 'Yalıtkan flanş kuralına uyularak baraya bağlanır; ark ve kıvılcım riski sınırlanır.' },
  isitma: { t: 'Isıtma Tesisatı', b: 'Radyatör ve kazan gibi sürekli dokunulan metaller eşpotansiyel sisteme katılır.' },
  toroid: { t: 'Toroid (Ölçü Çekirdeği)', b: 'Faz ve nötr aynı çekirdekten geçer. Net akı, kaçak akımın vektörel toplamıdır; eşikte açma zinciri kurulur.' },
  karCihaz: { t: 'Kaçak Akım Rölesi', b: '30 mA ek koruma içindir; aşırı yük ve kısa devre koruması değildir. MCB ile birlikte kullanılır.' },
  mcb: { t: 'Otomatik Sigorta', b: 'Aşırı yükte gecikmeli, kısa devrede manyetik açar. Eğrisi (B, C, D) hangi akımda anında açacağını belirler.' },
  hat: { t: 'Besleme ve PE Hattı', b: 'Arıza çevriminin empedansı kaynak, faz ve PE iletkeninden oluşur. Hat uzadıkça akım küçülür, açma yavaşlar.' },
  tester: { t: 'Toprak Ölçüm Cihazı', b: 'Elektroda test akımı gönderir ve gerilim düşümünü okur. Klemens açılarak tek başına ölçüm yapılır.' },
  pinler: { t: 'Ölçüm Çubukları', b: 'Wenner dizisinde eşit aralıklı dört çubuk toprak özdirencini; düşüm yönteminde akım-gerilim çubukları elektrot direncini verir.' },
};

const fmtr = (d) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: d });
export const fmt = (v, d = 1) => fmtr(d).format(v);

export const VIEWS = Object.fromEntries(LESSONS.map((l) => [l.k, l.cam]));

/** 1. ders: yalıtım hatasında vücut akımı */
const BODY_R = { kuru: 5000, islak: 1000, yalitli: 100000 };
export function bodyCurrent({ U = 230, body = 'islak' }) {
  const R = BODY_R[body] ?? 1000, I = (U / R) * 1000;
  return { R, I, danger: I >= 30, warn: I >= 10 && I < 30 };
}

/** 2. ders: TN/TT/IT arıza hesabı */
export function systemCalc({ system = 'TN', U0 = 230, Zs = 0.8, peShare = 50, Ra = 20, Rb = 10, Idn = 30, Ia = 100, itmA = 20 }) {
  if (system === 'TT') {
    const loop = Ra + Rb, If = U0 / loop, Ut = If * Ra, limit = 50 / (Idn / 1000);
    return { If, Ut, ok: Ra <= limit, limit, loop };
  }
  if (system === 'IT') {
    const If = itmA / 1000, Ut = If * Ra;
    return { If, Ut, ok: Ut <= 50, limit: 50 };
  }
  const If = U0 / Zs, Ut = U0 * (peShare / 100);
  return { If, Ut, ok: Zs * Ia <= U0, loop: Zs };
}

/** 3. ders: düşey çubuk ve paralel grup direnci */
export function electrode({ rho = 100, L = 3, n = 2, spacing = 4 }) {
  const d = 0.016;
  const R1 = (rho / (2 * Math.PI * L)) * (Math.log((8 * L) / d) - 1);
  const base = [1, 1, 0.92, 0.88, 0.84][n] ?? 0.84;
  const eta = spacing >= L ? base : base * 0.9;
  const R = R1 / (n * eta);
  return { R1, R, eta, ok: R <= 10 };
}

/** 4. ders: elektrot çevresinde potansiyel, adım ve temas gerilimi */
export function potential({ I = 1000, rho = 100, r = 2 }) {
  const rr = Math.max(0.5, r);
  const V = (x) => (I * rho) / (2 * Math.PI * x);
  const V1 = V(rr), V2 = V(rr + 1), step = V1 - V2;
  return { V1, V2, step, touch: V1, ok: step <= 50 };
}

/** 5. ders: eşpotansiyel iletkeni adiabatik kesiti (bakır PVC, k=115) */
const STD_SIZES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];
export function bondingSection({ I = 5, t = 1 }) {
  const req = (I * 1000 * Math.sqrt(Math.max(0.01, t))) / 115;
  const sel = STD_SIZES.find((s) => s >= req) ?? STD_SIZES[STD_SIZES.length - 1];
  return { req, sel, ok: sel >= req };
}

/** 6. ders: KAR eşik ve TT izin verilen topraklama direnci */
export function rcd({ Idn = 30, imbal = 45, Ra = 20 }) {
  const limit50 = 50 / (Idn / 1000), limit25 = 25 / (Idn / 1000);
  return { limit50, limit25, trips: imbal >= Idn, ok: Ra <= limit50 };
}

/** 7. ders: MCB eğrisi ve çevrim empedansı ile garanti açma kontrolü */
const CURVES = { B: [3, 5], C: [5, 10], D: [10, 20] };
export function coordination({ curve = 'C', In = 16, Zs = 1.2, U0 = 230 }) {
  const [lo, hi] = CURVES[curve] ?? CURVES.C;
  const Ia = hi * In, If = U0 / Zs;
  return { lo, hi, Ia, If, ok: If >= Ia, margin: Ia > 0 ? If / Ia : 0 };
}

/** 8. ders: Wenner dört uç ile toprak özdirenci */
export function wenner({ a = 5, R = 8 }) {
  const rho = 2 * Math.PI * a * R;
  const label = rho < 50 ? 'Çok iletken' : rho < 200 ? 'Uygun' : rho < 500 ? 'Zorlayıcı' : 'Çok yüksek';
  return { rho, label };
}
