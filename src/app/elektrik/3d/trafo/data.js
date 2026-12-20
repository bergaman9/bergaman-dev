/** Trafo rehberi: dersler, parça açıklamaları ve hesaplar. */
export const LESSONS = [
  {
    k: 'temel', g: 'Temel', t: 'Trafo Nasıl Çalışır?', real: 'Laboratuvar modeli, yaklaşık 20 cm',
    cam: { pos: [1.3, 1.6, 4.2], tgt: [0, 0.66, 0] }, calc: 'tek',
    p: [
      'Trafo, gerilimi yükselten ya da düşüren cihazdır. Hareketli parçası yoktur ve yalnızca alternatif akımla çalışır.',
      'Primer sargıya gerilim uygulanınca demir çekirdekte sürekli yön değiştiren bir manyetik akı oluşur. Mavi oklar bu akıdır. Aynı akı sekonder sargının içinden de geçer ve orada gerilim üretir.',
      'İki sargı arasında elektriksel bağlantı yoktur; enerji manyetik alanla taşınır. Gerilimler sarım sayılarıyla orantılıdır: U1 / U2 = N1 / N2.',
    ],
    use: 'Bütün trafoların ortak ilkesi. Diğer tipler bu yapının farklı biçimleridir.',
  },
  {
    k: 'mantel', g: 'Temel', t: 'Mantel Tipi Trafo', real: 'Yaklaşık 10 cm, 50 ile 500 VA arası',
    cam: { pos: [1.4, 1.5, 3.7], tgt: [0, 0.56, 0] }, calc: 'tek',
    p: [
      'Önceki modelde sargılar ayrı bacaklardaydı. Burada ikisi de orta bacaktadır; akı iki yandan dolaşıp geri döner ve çekirdek sargıyı manto gibi sarar.',
      'Sargılar iç içe olduğu için akının neredeyse tamamı ikisinden de geçer. Kaçak akı azalır, yük altında gerilim daha az düşer.',
    ],
    use: 'Kumanda panolarındaki 230/24 V trafolar, eski adaptörler, zil trafoları.',
  },
  {
    k: 'toroid', g: 'Temel', t: 'Toroidal Trafo', real: 'Yaklaşık 12 cm çap, 100 ile 1000 VA arası',
    cam: { pos: [1.3, 2.4, 3.2], tgt: [0, 0.3, 0] }, calc: 'tek',
    p: [
      'Çekirdek, şerit sacın halka biçiminde sarılmasıyla yapılır. Akının yolunda hava aralığı olmadığından boşta akımı ve uğultusu düşüktür.',
      'Aynı güçte daha küçük ve hafiftir. Karşılığında sarımı zordur ve şebekeye ilk bağlandığı anda yüksek mıknatıslanma akımı çeker.',
    ],
    use: 'Ses yükselteçleri, tıbbi cihazlar, aydınlatma ve ölçü aletleri.',
  },
  {
    k: 'ucfaz', g: 'Üç Faz', t: 'Üç Fazlı Trafonun İçi', real: '400 kVA aktif kısım, yaklaşık 1 m genişlik',
    cam: { pos: [0.75, 0.95, 2.1], tgt: [0, 0.42, 0] }, calc: 'grup',
    p: [
      'Üç bacağın her biri bir faza aittir. Üç fazın akıları 120° kaymalı olduğu için toplamları her an sıfırdır; dördüncü bir dönüş bacağı gerekmez.',
      'Her bacakta içte kalın iletkenli alçak gerilim (AG), dışta ince telli orta gerilim (OG) sargısı vardır. AG içtedir, çünkü topraklı çekirdeğe yalıtılması daha kolaydır. Sağdaki bobinler iç yapı görünsün diye kesilmiştir.',
      'Dyn11 bağlantıda OG üçgen, AG yıldızdır. Yıldız noktası nötr olarak dışarı çıkar; evdeki 230 V faz ile bu nötr arasındadır.',
    ],
    use: 'Yağlı ve kuru tip dağıtım trafolarının içindeki aktif kısım.',
  },
  {
    k: 'yagli', g: 'Üç Faz', t: 'Yağlı Dağıtım Trafosu', real: '400 kVA, 34,5/0,4 kV: yaklaşık 1,5 × 0,9 × 1,6 m',
    cam: { pos: [1.9, 1.95, 3.2], tgt: [0, 0.78, 0] }, calc: 'guc', xr: true,
    p: [
      'Mahallelerdeki 400/230 V şebekeyi besleyen trafo budur. Orta gerilimi (Türkiye’de çoğunlukla 34,5 kV) fazlar arası 400 V’a, faz-nötr 230 V’a indirir.',
      'Aktif kısım yağa batırılmıştır. Yağ hem yalıtır hem ısıyı taşır: ısınan yağ yükselir, dalgalı kazan duvarında soğuyup aşağı iner. Hermetik tipte kazan tümüyle kapalıdır; dalga duvarlar yağın genleşmesiyle esner.',
      'Üstteki üç uzun izolatör OG, dört kısa izolatör AG tarafıdır (üç faz + nötr). İç yapıyı görmek için röntgeni açın.',
    ],
    use: 'Bina tipi trafo merkezleri, köşkler, direk üstü trafolar, küçük sanayi.',
  },
  {
    k: 'kuru', g: 'Üç Faz', t: 'Kuru Tip Trafo', real: '1000 kVA: yaklaşık 1,8 × 1,1 × 2,0 m',
    cam: { pos: [1.9, 1.9, 3.9], tgt: [0, 0.95, 0] }, calc: 'guc', xr: true,
    p: [
      'Yağ yoktur. OG sargısı vakum altında epoksi reçineye dökülür, soğutmayı hava yapar. Yanıcı sıvı bulunmadığından bina içine konabilir.',
      'Alttaki fanlar devreye girince trafo geçici olarak daha fazla yüklenebilir. Sargılardaki sıcaklık algılayıcıları önce alarm verir, sonra kesiciyi açtırır.',
      'Reçine yüzeyi dokunmaya karşı yalıtım sayılmaz: enerjiliyken dokunmak öldürücüdür. Bu yüzden kafes ya da hücre içinde durur.',
    ],
    use: 'Hastane, AVM, yüksek bina, metro, veri merkezi.',
  },
  {
    k: 'direk', g: 'Üç Faz', t: 'Direk Üstü Trafo', real: 'Platform yaklaşık 4 m yükseklikte', out: true,
    cam: { pos: [12, 6.6, 17], tgt: [0, 5.3, 0] }, calc: 'ev', xr: true,
    p: [
      'Köyde ve şehir kenarında evleri besleyen düzenek budur. Platformdaki cihaz 5. dersteki yağlı trafodur; yalnızca direğe kurulmuştur.',
      'Enerjinin yolu: OG hattı → sigortalı ayırıcı → trafo → direk dibindeki AG panosu → evlere giden 400/230 V hat.',
      'Parafudrlar yıldırım darbesini toprağa akıtır. Kazan, parafudr ve nötr topraklanır.',
    ],
    use: 'Kırsal yerleşim, tarımsal sulama, şehir çeperi. Genellikle 400 kVA’ya kadar.',
  },
  {
    k: 'akim', g: 'Ölçü', t: 'Akım Trafosu', real: 'Yaklaşık 8 cm, bara tipi',
    cam: { pos: [1.9, 1.9, 3.9], tgt: [0.1, 0.7, 0] }, calc: 'ct', xr: true,
    p: [
      'Güç aktarmak için değil, ölçmek için yapılmıştır. Yüzlerce amperi 5 A’e (ya da 1 A’e) oranlı olarak küçültür; sayaç ve röle bu küçük akımı okur.',
      'Primer sargısı, ortasından geçen baranın kendisidir: tek sarım. 200/5 oranlı trafoda sekonder 40 sarımdır.',
      'Altın kural: bara akım taşırken sekonder uçları asla açık bırakılmaz. Karşı koyacak akım kalmayınca çekirdek doyar ve uçlarda öldürücü gerilim oluşur. Ölçü aleti sökülecekse önce S1-S2 kısa devre edilir.',
    ],
    use: 'Sayaç panoları, kompanzasyon röleleri, OG koruma röleleri.',
  },
];
export const VIEWS = Object.fromEntries(LESSONS.map((l) => [l.k, l.cam]));

export const PARTS = {
  cekirdek: { t: 'Çekirdek', b: 'İnce silisli sacların üst üste dizilmesiyle yapılır; akıya kolay bir yol sağlar. Tek parça demir olsaydı içinde girdap akımları dolaşır ve çekirdek aşırı ısınırdı. Saclar birbirinden yalıtılmıştır.', tip: 'Sac kalınlığı genellikle 0,23 ile 0,5 mm arasındadır.' },
  primer: { t: 'Primer Sargı', b: 'Enerjinin girdiği sargı. Kaynağa bağlanır ve çekirdekteki akıyı oluşturur.', tip: 'Sarım sayısını sağdaki karttan değiştirin: tel sayısı modelde de değişir.' },
  sekonder: { t: 'Sekonder Sargı', b: 'Enerjinin alındığı sargı. Gerilimi sarım sayısı belirler. Gerilim düşerken akım aynı oranda arttığı için teli daha kalındır.' },
  lamba: { t: 'Yük', b: 'Sekondere bağlı lamba. Yük akım çekince primer akımı da kendiliğinden artar; trafo enerji üretmez, yalnızca aktarır.' },
  serit: { t: 'Halka Çekirdek', b: 'Kesintisiz sarılmış yönlendirilmiş sac şerit. Akı hep haddeleme yönünde aktığı için kayıp düşüktür.' },
  og: { t: 'OG Sargısı', b: 'Çok sarımlı, ince telli orta gerilim sargısı. Akımı küçüktür: 400 kVA ve 34,5 kV’ta yalnızca 6,7 A.', tip: 'Yalıtım mesafesi gerilime göre belirlenir; bu yüzden en dıştadır.' },
  ag: { t: 'AG Sargısı', b: 'Az sarımlı, geniş iletkenli alçak gerilim sargısı. 400 kVA’da faz başına 577 A taşır; çoğunlukla folyo iletkenle sarılır.' },
  sikma: { t: 'Sıkma Profilleri', b: 'Sac paketini ve bobinleri sıkı tutar. Kısa devrede sargılar arasında çok büyük kuvvetler oluşur; gevşek bobin dağılır.' },
  ucgen: { t: 'Üçgen Bağlantı', b: 'Her OG bobininin sonu bir sonrakinin başına bağlanır. Üç köşe üç faz girişidir, nötr yoktur.' },
  yildiz: { t: 'Yıldız Noktası', b: 'Üç AG bobininin birer ucu burada birleşir. Bu nokta nötrdür ve işletme topraklamasına bağlanır.' },
  kazan: { t: 'Dalga Duvarlı Kazan', b: 'Yağı tutar ve ısıyı havaya verir. Dalgalar yüzeyi büyütür; hermetik tipte yağ genleştikçe esner.' },
  ogbusing: { t: 'OG Buşingleri', b: 'Orta gerilimi topraklı kazandan yalıtarak içeri alan porselen geçitler. Etekler, yağmurda ve kirde yüzeyden akım kaçmasını zorlaştırır.', tip: 'Yanlarındaki çubuklar ark boynuzudur: aşırı gerilimde ark porselen yerine burada oluşur.' },
  agbusing: { t: 'AG Buşingleri', b: 'Dört çıkış: nötr ve üç faz (2N, 2U, 2V, 2W). Fazlar arası 400 V, faz-nötr 230 V.' },
  kademe: { t: 'Kademe Değiştirici', b: 'OG sargısının sarım sayısını ayarlar; hattın başındaki ve sonundaki trafolarda çıkış geriliminin aynı kalmasını sağlar. Yaygın ayar ±2 × %2,5’tir.', tip: 'Yalnızca trafo enerjisizken çevrilir.' },
  termo: { t: 'Termometre', b: 'Üst yağ sıcaklığını gösterir. Kontaklı tipleri alarm ve açtırma verir.' },
  emniyet: { t: 'Basınç Tahliye Valfi', b: 'İç arızada oluşan gazın basıncı sınırı aşınca açılır ve kazanın yırtılmasını önler.' },
  plaka: { t: 'Etiket', b: 'Gücü, gerilimleri, bağlantı grubunu, kısa devre gerilimini (uk) ve ağırlıkları yazar. Trafo seçimi ve paralel bağlama bu bilgilerle yapılır.' },
  recine: { t: 'Reçine Dökümlü OG Bobini', b: 'Sargı, vakumda epoksiyle doldurulur; içinde hava kabarcığı kalmaz. Nemden ve tozdan etkilenmez.' },
  kopru: { t: 'Kademe Köprüleri', b: 'Kuru tipte kademe, bobinin önündeki köprünün yeri değiştirilerek ayarlanır. Trafo enerjisiz ve topraklı olmalıdır.' },
  fan: { t: 'Soğutma Fanları', b: 'Bobinlerin altından hava üfler. Doğal soğutma AN, fanlı soğutma AF diye yazılır.' },
  agbara: { t: 'AG Baraları', b: 'Bakır ya da alüminyum çıkış baraları: nötr ve üç faz. Ana panoya baradan ya da paralel kablolarla gidilir.' },
  hat: { t: 'OG Havai Hattı', b: 'Üç fazlı orta gerilim hattı. Nötr iletkeni yoktur.' },
  ayirici: { t: 'Sigortalı Ayırıcı', b: 'OG tarafında hem kısa devre koruması yapar hem trafoyu hattan ayırır.', tip: 'Yük altında açılmaz; önce AG tarafındaki yük kesilir.' },
  parafudr: { t: 'Parafudr', b: 'Normal gerilimde yalıtkandır. Yıldırım darbesinde iletken olur ve darbeyi toprağa akıtır. Trafoya olabildiğince yakın bağlanır.' },
  agpano: { t: 'AG Dağıtım Panosu', b: 'Trafonun 400/230 V çıkışını ana şalter ve sigortalarla kollara ayırır. Evlere giden her kol buradan korunur.' },
  aghat: { t: 'AG Hattı', b: 'Evlere giden askı telli, burulmuş yalıtkanlı kablo: üç faz ve nötr. Her ev genellikle bir faz ile nötr alır.' },
  toprak: { t: 'Topraklama', b: 'Kazan ve parafudrlar koruma topraklamasına bağlanır. Arıza akımı ve yıldırım darbesi toprağa buradan geçer.' },
  bara: { t: 'Primer Bara', b: 'Ölçülen akımın geçtiği iletken. Ortadan bir kez geçtiği için bir sarım sayılır; iki kez geçirilirse okunan akım iki katına çıkar.' },
  ctgovde: { t: 'Reçine Gövde', b: 'Halka çekirdeği ve sekonder sargıyı yalıtır. Akımın yönü P1’den P2’ye doğrudur; ters takılırsa sayaç ters yönde ölçer.' },
  ctuc: { t: 'S1 - S2 Uçları', b: 'Ölçü aletine giden sekonder uçlar. Bir ucu topraklanır. Bara akım taşırken bu uçlar açık bırakılmaz.' },
  alet: { t: 'Ampermetre', b: 'Sekonderdeki küçük akımı ölçer, kadranında primer akımı yazar.' },
};

const fmtr = (d) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: d });
export const fmt = (v, d = 1) => fmtr(d).format(v);

/** AB 548/2014 ve 2019/1783, Kademe 2 en yüksek kayıplar (Um ≤ 24 kV): [P0, Pk] watt. */
const OIL = { 50: [81, 750], 100: [130, 1250], 160: [189, 1750], 250: [270, 2350], 400: [387, 3250], 630: [540, 4600], 1000: [693, 7600], 1600: [1080, 12000] };
const DRY = { 100: [252, 1800], 160: [360, 2600], 250: [468, 3400], 400: [675, 4500], 630: [990, 7100], 1000: [1395, 9000], 1600: [1980, 13000] };
export const sizes = (dry) => Object.keys(dry ? DRY : OIL).map(Number);

/** İdeal tek fazlı trafo; çekirdek kesiti 12 cm². */
export function single({ V1, N1, N2, P }) {
  const V2 = (V1 * N2) / N1, I2 = P / V2;
  return { V2, I2, I1: P / V1, B: V1 / (4.44 * 50 * N1 * 12e-4) };
}
export function power({ S, U1, load }, dry) {
  const t = dry ? DRY : OIL, size = t[S] ? S : 400, [P0, Pk] = t[size];
  const uk = dry ? 6 : size > 630 ? 6 : 4, x = load / 100, I2 = size / (Math.sqrt(3) * 0.4), loss = P0 + x * x * Pk, out = size * 1000 * x;
  return { size, P0, Pk, uk, I1: size / (Math.sqrt(3) * U1), I2, Ik: I2 / (uk / 100) / 1000, loss, eff: (100 * out) / (out + loss), best: 100 * Math.sqrt(P0 / Pk), day: (loss * 24) / 1000 };
}
export function village({ homes, kw }) {
  const kva = (homes * kw) / 0.95, need = kva / 0.8, pick = sizes(false).find((s) => s >= need);
  return { kva, pick, use: pick ? (100 * kva) / pick : null, I: kva / (Math.sqrt(3) * 0.4) };
}
