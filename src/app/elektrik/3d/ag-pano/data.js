/** AG pano seçiciliği ve kısa devre koordinasyonu rehberi: dersler, parçalar ve hesaplar. */

export const LESSONS = [
  {
    k: 'kisa-devre', g: 'Temel', t: 'Kısa Devre Akımı', real: 'Bara üzerinde hesaplanan arıza akımı ve tepe değeri',
    cam: { pos: [10, 7.5, 14], tgt: [0, 2.1, 0] }, calc: 'ik',
    p: [
      'Bir AG panosunda koruma seçimi, baraya gelebilecek en büyük kısa devre akımıyla başlar. Akım; kaynak gerilimi ile trafo ve kablo empedansına bağlıdır.',
      '$$I_k = \\dfrac{c\\,U_n}{\\sqrt{3}\\,Z_k}$$',
      '$c$ gerilim katsayısı (genelde 1,05), $Z_k$ arıza noktasına kadarki toplam empedanstır. Tepe akım $i_p \\approx 2{,}1\\,I_k$ alınır; kesicinin kesme kapasitesi bu değeri aşmalıdır.',
      'Panoda ana kesici, bara ve çıkış kesicileri bu akıma göre seçilir. Kablo uzadıkça $Z_k$ büyür, akım küçülür; seçicilik hesabı ise en büyük ve en küçük arıza akımının ikisinde de yapılır.',
    ],
    use: 'Her AG panosu projesinde: ana kesici kesme kapasitesi, bara dayanımı ve çıkış koruma ayarlarının çıkış noktasıdır.',
  },
  {
    k: 'egri', g: 'Koruma', t: 'MCB Açma Eğrileri (B / C / D)', real: 'Manyetik açma eşiği ve termik gecikme bölgesi',
    cam: { pos: [4.2, 4.4, 11], tgt: [-0.6, 2.3, 0] }, calc: 'egri',
    p: [
      'Otomatik sigorta iki bölgede çalışır: aşırı yükte termik eleman gecikmeli açar, kısa devrede manyetik tetikleme anında devreye girer. Eğri harfi bu manyetik eşiği belirler.',
      'B tipi 3–5, C tipi 5–10, D tipi 10–20 kat anma akımında anında açar. Lamba, priz ve genel yüklerde C; motor ve trafo gibi yüksek kalkışlı yüklerde D ya da ayarlı MCCB seçilir.',
      'Açma koşulu $I_F \\ge I_a$ olmalıdır: burada $I_a$ eğrinin üst sınırıyla anma akımının çarpımıdır. Sağlanmıyorsa sigorta kısa devreyi geç açar ve kablo ısınır.',
    ],
    use: 'Konut, ofis ve küçük işletme panolarında çıkış devrelerinin seçimi ve gerilim düşümü kontrolüyle birlikte kullanılır.',
  },
  {
    k: 'secicilik', g: 'Koordinasyon', t: 'Ana ve Çıkış Kesici Seçiciliği', real: 'Arızaya en yakın kesici önce açar',
    cam: { pos: [10, 7, 13], tgt: [0, 2, 0] }, calc: 'secicilik',
    p: [
      'Seçicilik, bir çıkışta arıza olduğunda yalnızca o çıkışın kesicisinin açması, ana kesicinin beklememesidir. Böylece enerjinin geri kalanı çalışmaya devam eder.',
      'MCB–MCB koordinasyonunda pratik kural akım oranı en az 1,6’dır: ana kesici çıkış kesicisinden bu kadar büyükse kısa devrede de daha yavaş kalır. Akım oranı yetmiyorsa üreticinin enerji sınırlama ya da seçicilik tablolarına bakılır.',
      'Kesicilerin manyetik eşiği $I_a = k\\,I_n$, seçicilik sınırı üst kesicinin anlık eşiğidir. Arıza akımı bu sınırın altında kaldığı sürece alt kesici tek başına açar.',
    ],
    use: 'Tali dağıtım panoları, apartman ana panoları ve iki kademeli her AG dağıtımında kesinti alanını daraltmak için.',
  },
  {
    k: 'kaskad', g: 'Koordinasyon', t: 'Kaskad ve Enerji Sınırlama', real: 'Üst kesici arıza enerjisini sınırlayınca alt kesici rahatlar',
    cam: { pos: [9, 6.5, 12], tgt: [0, 2, 0] }, calc: 'kaskad',
    p: [
      'Bazı üst kesiciler kısa devreyi ilk yarım periyotta keserek geçen enerjiyi ($I^2t$) küçültür. Bu sınırlama sayesinde alt kesicinin tek başına dayanamayacağı bir barada ikili kombinasyon güvenli hâle gelir.',
      'Kaskad (back-up) koruma üreticinin test edilmiş kombinasyon tablolarıyla belgelenir; rastgele iki kesiciyi yan yana koymak kaskad sayılmaz.',
      'Kesicinin koşullu kısa devre dayanımı $I_{cc}$ değeri, önündeki sınırlayıcı kesiciyle birlikte baraya gelebilecek akımın üstünde olmalıdır.',
    ],
    use: 'Ana panoda kesme kapasitesi yüksek kompakt bir MCCB varken çok sayıda küçük çıkış kesicisi kullanılan tesislerde maliyeti düşürür.',
  },
  {
    k: 'kar', g: 'Koruma', t: 'KAR Seçiciliği (30 mA / 300 mA S)', real: 'Kişisel koruma ile yangın korumasının birlikte çalışması',
    cam: { pos: [9, 6, 12], tgt: [0, 2.2, 0] }, calc: 'kar',
    p: [
      'Ana panodaki 300 mA kaçak akım rölesi yangına karşı koruma sağlar; çıkışlardaki 30 mA cihazlar kişisel ek korumadır. İkisi birlikteyken yalnızca arızalı çıkışın 30 mA cihazı açmalıdır.',
      'Bunun için ana cihaz S tipi (gecikmeli) seçilir ve anma akımı alt cihazların toplamına göre en az üç kat büyük tutulur. Aksi hâlde bir çıkıştaki kaçak, ana cihazı da açtırır.',
      'KAR’lar aşırı yük ve kısa devre koruması değildir; her çıkışta MCB ile seri kullanılır. Kaçak akım seviyesi, tesisatın normal sızıntı akımından büyük seçilmelidir.',
    ],
    use: 'Tali dağıtım panoları, şantiye dağıtımı, soket grupları ve ıslak hacim besleyen tüm çıkışlarda.',
  },
];

export const PARTS = {
  bara: { t: 'Bakır Bara', b: 'Üç faz bakır bara. Kısa devre akımı buradan geçer; kesit ve mesafe dayanımı $i_p$ tepe akımına göre belirlenir.' },
  anaKesici: { t: 'Ana Kesici', b: 'Girişteki MCCB ya da ana şalter. Seçicilikte üst kademedir; alt kademe açmadan önce beklemelidir.' },
  cikisKesici: { t: 'Çıkış Kesicisi (MCB)', b: 'Linyeyi koruyan otomatik sigorta. Eğrisi (B/C/D) manyetik açma eşiğini belirler.' },
  mccb: { t: 'MCCB / Ayarlı Koruma', b: 'Anma akımı ve manyetik eşiği ayarlanabilen kompakt şalter. Seçicilik hesabında eşik ayarı kullanılır.' },
  karCihaz: { t: 'Kaçak Akım Rölesi', b: 'Artık akımı toroidden okur. 30 mA kişisel ek koruma, 300 mA S tipi gecikmeli yangın korumasıdır.' },
  toroid: { t: 'Toroid', b: 'Faz ve nötr iletkenleri birlikte geçer. Net akı sıfırdan sapınca (kaçak) açma sinyali üretilir.' },
  kablo: { t: 'Linye Kablosu', b: 'Kesiti $I_b \\le I_n \\le I_z$ ve gerilim düşümü koşuluyla seçilir. Uzunluk arttıkça arıza akımı küçülür.' },
  egri: { t: 't–I Eğrisi', b: 'Sigortanın akıma göre açma süresi. Termik bölge eğimli, kısa devre bölgesi dikeydir.' },
  sinirlama: { t: 'Enerji Sınırlayıcı', b: 'Kısa devreyi ilk yarım periyotta keserek $I^2t$ değerini düşürür. Kaskad tablosu bu davranışa dayanır.' },
  ariza: { t: 'Arıza Noktası', b: 'Faz–PE ya da faz–faz kısa devresi. Akımın büyüklüğü hangi korumanın açacağını belirler.' },
};

const fmtr = (d) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: d });
export const fmt = (v, d = 1) => fmtr(d).format(v);

export function calcIk({ c, Zk }) {
  const z = Math.max(0.005, Zk);
  const Ik = (c * 400) / (Math.sqrt(3) * z) / 1000;
  return { Ik, ip: 2.1 * Ik, ok: Ik <= 50 };
}

const CURVE = { B: [3, 5], C: [5, 10], D: [10, 20] };
export function calcCurve({ In, curve, If }) {
  const [lo, hi] = CURVE[curve] ?? CURVE.C;
  const Ia = hi * In, M = If / In;
  const instant = If >= Ia;
  const t = instant ? 0.01 : M <= 1.13 ? Infinity : (0.1 * 0.14) / (Math.pow(M, 0.02) - 1) + 0.01;
  return { lo, hi, Ia, M, instant, t, ok: instant };
}

export function calcSelectivity({ InUp, InDn, If }) {
  const ratio = InUp / InDn, limit = 1.6 * InDn, okRatio = ratio >= 1.6, okCurrent = If <= limit;
  return { ratio, limit, okRatio, okCurrent, ok: okRatio && okCurrent };
}

export function calcKaskad({ Ik, limit }) {
  return { ok: Ik <= limit, margin: limit > 0 ? limit / Math.max(1, Ik) : 0 };
}

export function calcKar({ mainRm, sub, mainType }) {
  const ratio = mainRm / sub;
  const ok = mainType === 'S' && ratio >= 3;
  return { ratio, ok };
}
