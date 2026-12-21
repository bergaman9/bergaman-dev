/** Paratoner (yıldırımdan korunma) rehberi: dersler, parça açıklamaları ve hesaplar. IEC/TS EN 62305 esas alınmıştır. */

/** Koruma seviyesi (LPL) tablosu: küre yarıçapı, kafes gözü, iniş iletkeni aralığı, k_i, yakalama verimi, akım sınırları. */
export const CLS = [
  { n: 'I', r: 20, mesh: 5, dist: 10, ki: 0.08, E: 0.98, imax: 200, imin: 3 },
  { n: 'II', r: 30, mesh: 10, dist: 10, ki: 0.06, E: 0.95, imax: 150, imin: 5 },
  { n: 'III', r: 45, mesh: 15, dist: 15, ki: 0.04, E: 0.9, imax: 100, imin: 10 },
  { n: 'IV', r: 60, mesh: 20, dist: 20, ki: 0.04, E: 0.8, imax: 100, imin: 16 },
];

export const LESSONS = [
  {
    k: 'yildirim', fog: [90, 320], g: 'Temel', t: 'Yıldırım Nasıl Oluşur?', real: 'Ölçeksiz şema: bulut yerden kilometrelerce yüksektedir',
    cam: { pos: [46, 26, 64], tgt: [0, 25, 0] }, calc: 'cak',
    p: [
      'Fırtına bulutunun alt kısmı negatif, üst kısmı pozitif yüklenir. Alt yük zemine yaklaştıkça arada kalan hava yalıtkanlığını yitirmeye başlar.',
      'Önce zayıf bir öncü, yaklaşık 50 m’lik adımlarla buluttan yere iner. Zemine birkaç on metre kala yerden, özellikle sivri uçlardan karşı yüklü kanallar yükselir. İkisi buluşunca iletken bir yol oluşur.',
      'Bulut yükü bu yoldan boşalır: geri dönüş darbesi. Tipik tepe akımı 30 kA civarındadır, 200 kA’a çıkabilir; kanal yaklaşık 30 000 °C’ye ısınır ve şok dalgası gök gürültüsünü oluşturur.',
      'Yıldırım akımı büyüdükçe öncü daha uzaktan “görünür”. Bu mesafe, sonraki derslerin temelidir:',
      '$$r = 10\\, I^{0{,}65}$$',
      'Burada $r$ metre, $I$ kA cinsindendir.',
    ],
    use: 'Her koruma tasarımının başlangıcı: yapı, oluşabilecek akım ve gerilim bilinerek korunur.',
  },
  {
    k: 'risk', out: true, g: 'Temel', t: 'Risk ve Koruma Seviyesi', real: 'IEC 62305-2 risk yönetimi',
    cam: { pos: [36, 30, 46], tgt: [0, 4, 0] }, calc: 'risk',
    p: [
      'Her yapıya paratoner gerekmez. Önce yılda kaç doğrudan yıldırım düşeceği hesaplanır; sonra bunun kabul edilebilir riskin üzerinde olup olmadığına bakılır.',
      '$$N_D = N_g \\cdot A_D \\cdot C_D \\cdot 10^{-6}$$',
      '$N_g$ yerel yıldırım yoğunluğu (çarpma/km²·yıl), $A_D$ yapının yıldırımı kendine çeken eşdeğer alanı, $C_D$ çevre katsayısıdır.',
      '$$A_D = L\\,W + 6H\\,(L+W) + 9\\pi H^2$$',
      'Alan, yapının her kenarından yaklaşık $3H$ dışarı taşar: yüksek bina çok daha geniş bir alandan yıldırım çeker. Haritada sarı halka bu alandır.',
      'Koruma seviyesi (LPL I-IV) yakalama verimi $E$’yi belirler. Yakalanamayan $(1-E)$ oranı yapıya doğrudan düşer.',
    ],
    use: 'Hastane, depo, okul, patlayıcı ortam ve yüksek binalar. Gereklilik; risk hesabı ve ilgili yönetmeliklerle birlikte belirlenir.',
  },
  {
    k: 'uc', g: 'Yakalama', t: 'Yakalama Uçları', real: 'Yan yana üç tipik çözüm, yaklaşık 1,6 m',
    cam: { pos: [4.6, 2.6, 7.2], tgt: [0, 0.9, 0] }, calc: 'uc',
    p: [
      'Yakalama ucu, yıldırımın bağlanacağı, bilerek yüksek tutulmuş metaldir. Standartta üç biçimi vardır: çubuk (Franklin), askı teli ve kafes.',
      'Franklin çubuğu en az 16 mm çaplı düz çubuktur. Etkisi yüksekliği ve konumuyla belirlenir; ucun sivriliği korumayı artırmaz.',
      'Erken akım başlatmalı (ESE) uçlar, yıldırımdan önce karşı kanal başlatarak daha geniş alan koruduğunu öne sürer. IEC 62305-3 bu cihazların iddia edilen yarıçapını tasarımda kabul etmez; ESE seçilecekse ulusal standart (örneğin NF C 17-102) ve şartname açıkça belirtilmelidir.',
      'Eski radyoaktif kaynaklı paratonerler artık kullanılmaz; bulunursa yetkili kuruma bildirilmelidir.',
    ],
    use: 'Çubuk: çatı ve baca. Askı teli: uzun çatı ve tank. ESE: yalnızca şartnamesi onu açıkça isteyen projelerde.',
  },
  {
    k: 'kure', out: true, g: 'Yakalama', t: 'Yuvarlanan Küre Yöntemi', real: 'IEC 62305-3 temel tasarım yöntemi',
    cam: { pos: [34, 17, 48], tgt: [0, 11, 0] }, calc: 'kure',
    p: [
      'Yarıçapı $R$ olan hayali bir küre yapının üstünde yuvarlanır. Küreye değen her nokta yıldırımın düşebileceği noktadır; çubuklar bu noktaları küreden önce yakalayacak biçimde yerleştirilir.',
      'Küre yarıçapı seviyeye göre değişir: I için 20 m, II için 30 m, III için 45 m, IV için 60 m. Sıkı seviye, küçük küre, yani daha çok çubuk demektir.',
      'Çubuklar arası açıklık fazlaysa küre aralarına sarkıp çatıya değer. Sarkma $\\delta$, çubuğun çatı üstündeki yüksekliğinden küçük kalmalıdır:',
      '$$\\delta = R - \\sqrt{R^2 - (s/2)^2} \\le h$$',
      '$$s_{maks} = 2\\sqrt{2Rh - h^2}$$',
      'Sağdaki modelde küre çatı çubuklarının üstünde gezer. Kırmızı nokta, kürenin çatıya değdiği korumasız yeri gösterir.',
    ],
    use: 'Karmaşık biçimli yapılar ve eğimli çatılar için en güvenilir yöntem; diğer yöntemlerin ölçütüdür.',
  },
  {
    k: 'aci', out: true, g: 'Yakalama', t: 'Koruma Açısı Yöntemi', real: 'Çubuk yüksekliği küre yarıçapından küçük olmalı',
    cam: { pos: [22, 13, 28], tgt: [0, 6, 0] }, calc: 'aci',
    p: [
      'Çubuğun ucundan bir koni çizilir; koninin içi korunur. Basit ve düşük yapılar için hızlı bir yöntemdir.',
      'IEC 62305-3’te açı, seviyeye ve çubuk yüksekliğine göre eğriden okunur. Burada aynı $R$ yarıçaplı küre yönteminden türeyen eşdeğer koruma yarıçapı hesaplanır:',
      '$$r_0 = \\sqrt{h\\,(2R - h)} \\qquad \\alpha = \\arctan\\dfrac{r_0}{h}$$',
      'Çubuk yükseldikçe $r_0$ büyür, ama açı $\\alpha$ küçülür: koni sivrilir. Yöntem yalnızca $h \\le R$ için geçerlidir; üstünde küre yöntemine geçilir.',
    ],
    use: 'Direkler, küçük depolar, kulübeler, tek çubukla korunabilen yapılar.',
  },
  {
    k: 'kafes', out: true, g: 'Yakalama', t: 'Kafes (Faraday) Yöntemi', real: 'Düz çatılar için; göz genişliği seviyeye bağlı',
    cam: { pos: [26, 22, 32], tgt: [0, 6, 0] }, calc: 'kafes',
    p: [
      'Çatı, kare gözlü bir iletken ağla örtülür. Göz genişliği seviyeye göre: I için 5 × 5 m, II için 10 × 10 m, III için 15 × 15 m, IV için 20 × 20 m.',
      'Çatının çevresinde mutlaka kapalı bir çevre iletkeni bulunur. Çatıdaki havalandırma, klima ve anten gibi metal parçalar ağa bağlanır; bağlanmayanlar yıldırımı içeri taşıyabilir.',
      'Kafesin içinde yıldırım akımı dış iletkenlerden akar, içerideki manyetik alan zayıflar. Zayıflama göz boyutuna bağlıdır: kafes alanı sıfırlamaz, azaltır.',
    ],
    use: 'Düz çatılı fabrika, depo, alışveriş merkezi ve konut blokları.',
  },
  {
    k: 'inis', out: true, g: 'İletim', t: 'İniş İletkenleri', real: 'Bakır ya da galvanizli çelik, en az 50 mm²',
    cam: { pos: [20, 13, 24], tgt: [0, 4, 0] }, calc: 'inis', xr: true,
    p: [
      'İniş iletkeni, yakalanan akımı toprağa taşır. Akım mümkün olduğunca çok paralel yola bölünür; böylece her yolda gerilim düşümü ve manyetik kuvvet azalır.',
      'En az iki iletken gerekir; iletkenler çevre boyunca eşit aralıkla yerleştirilir. Aralık seviyeye göre: I ve II için 10 m, III için 15 m, IV için 20 m.',
      'İletken ile yapı içindeki metaller arasında yeterli ayırma mesafesi bırakılmazsa ark atlar:',
      '$$s = k_i \\,\\dfrac{k_c}{k_m}\\, l$$',
      '$k_i$ seviyeye, $k_c$ iletken sayısına, $k_m$ araya giren malzemeye (hava 1, beton/tuğla 0,5) bağlıdır; $l$ ise noktadan en yakın eşpotansiyel bağlantıya olan iletken uzunluğudur.',
      'Yerden yaklaşık 1,8 m yükseklikteki ölçüm klemensi, topraklamayı ayırarak ölçmeyi sağlar. Alt kısım, dokunmaya karşı yalıtkan boruyla korunur.',
    ],
    use: 'Her paratonerli yapı. Duvar içinde ya da dışında yürütülebilir; metal cephe ve beton donatı iniş iletkeni olarak kullanılabilir.',
  },
  {
    k: 'toprak', fog: [60, 240], under: true, g: 'İletim', t: 'Topraklama', real: 'Kesit görünüm, derinlik ölçekli', xr: true,
    cam: { pos: [22, 8, 28], tgt: [0, -2.5, 0] }, calc: 'toprak',
    p: [
      'Yıldırım akımı toprakta elektrodun çevresine yayılır. Amaç tek bir direnç değerinden çok, yapı içinde eşpotansiyeli korumaktır; düşük direnç bunu kolaylaştırır. Genel hedef 10 Ω’un altıdır.',
      'A tipi düzende her iniş iletkenine ayrı çubuk ya da yatay elektrot bağlanır. B tipi düzende yapıyı çevreleyen halka veya temel topraklayıcı kullanılır; eşpotansiyel için tercih edilir.',
      'Tek bir düşey çubuğun direnci:',
      '$$R = \\dfrac{\\rho}{2\\pi L}\\left(\\ln\\dfrac{8L}{d} - 1\\right)$$',
      'Elektrottan $r$ uzaklıkta potansiyel $V(r) = \\dfrac{I\\rho}{2\\pi r}$ ile azalır. Yürüyen kişinin iki ayağı arasındaki fark adım gerilimidir; bu yüzden elektrot çevresinde halkalar tehlikelidir.',
      'Beton temel donatısı doğru bağlanırsa kendiliğinden temel topraklayıcı olur.',
    ],
    use: 'Her koruma sistemi. Topraklama; bina topraklaması, elektrik şebekesi ve telekom ile birleştirilerek tek bir eşpotansiyel sistem oluşturulur.',
  },
  {
    k: 'spd', fog: [50, 200], g: 'İç Koruma', t: 'Aşırı Gerilim Koruması (SPD)', real: 'Üç kademeli koruma ve eşpotansiyel bağ',
    cam: { pos: [0, 3, 17.5], tgt: [0, 1.9, 0] }, calc: 'spd',
    p: [
      'Zarar yalnızca doğrudan darbeden gelmez: yakına düşen yıldırım hatlara aşırı gerilim indükler. İç koruma, bu darbeyi yapıya girerken sınırlar.',
      'Tip 1 (10/350 µs) yıldırım akımını taşır; ana panoda durur. Tip 2 (8/20 µs) indüklenen aşırı gerilimi karşılar; dağıtım panosundadır. Tip 3, hassas cihazın hemen önüne takılır.',
      'Seçim kuralı: SPD’nin koruma seviyesi $U_p$, cihazın darbe dayanımı $U_w$’nin %80’inden küçük olmalıdır.',
      '$$U_p \\le 0{,}8\\, U_w$$',
      'Ana pano SPD’si için darbe akımı: akımın yarısı toprağa, yarısı $m$ iletkene gider:',
      '$$I_{imp} \\approx \\dfrac{0{,}5\\, I_{maks}}{m}$$',
      'Bağlantı kabloları toplam en fazla 0,5 m olmalıdır; uzun kablo SPD’nin sağladığı korumayı yok eder. Su, gaz ve metal borular eşpotansiyel barasına bağlanır.',
    ],
    use: 'Bina girişindeki ana pano, kat panoları ve bilgisayar, tıbbi cihaz, otomasyon gibi hassas yükler.',
  },
  {
    k: 'senaryo', out: true, g: 'Uygulama', t: 'Sık Sorulan Senaryolar', real: 'Çatıda ve duvarda çubuk, hassas elektronik odası ve yanında daha yüksek bir direk',
    cam: { pos: [24, 15, 29], tgt: [0, 6, 0] }, calc: 'senaryo',
    p: [
      'Hassas elektronik cihazların bulunduğu bir odada paratoner tek başına yeterli değildir. Paratoner yalnızca doğrudan darbeyi yakalar ve akımı toprağa taşır; cihazları asıl koruyan, ana pano, dağıtım panosu ve cihaz önündeki kademeli SPD’ler ile eşpotansiyel bağlamadır. Yakalama çubuğu odanın doğrudan üstünde olmalı, iniş iletkeni odanın kablo güzergâhından ayrı ve mümkünse metal kanal içinde yürütülmelidir.',
      'Çubuk doğrudan odanın üstüne mi, duvara mı? Çatıdaki çubuk korunacak hacmin üstünde olduğu için daha etkilidir. Duvara monte edilen çubuk ancak yuvarlanan küre hesabı çatıyı ve odayı koruyorsa kabul edilebilir; duvardaki çubuk çatı kotunun altında kalırsa çatının bir bölümü korumasız kalır. Duvar montajında ayırma mesafesi ve iniş yolu ayrıca denetlenmelidir.',
      'Çubuğun yapının en yüksek noktası olması gerekir mi? Mutlaka en yüksek nokta olması şart değildir; belirleyici olan, seçilen koruma seviyesinin küresine çatıdan önce değmesidir. Ancak yanında çubuktan daha yüksek bir direk, baca veya ağaç varsa yıldırım önce ona bağlanabilir; bu durumda çubuğun koruma etkisi azalır ya da yok olur. Yüksek cisimler ya koruma hacmine katılmalı ya da ayrıca değerlendirilmelidir.',
      'Kesin olarak “bu yapıya yıldırım düşmez” denebilir mi? Hayır. IEC 62305 yakalama verimini seviyeye göre %98 (LPL I) ile %80 (LPL IV) arasında tanımlar; tasarım akımını aşan bir darbe de bu oranın dışında kalır. Koruma bir olasılık hesabıdır; kalan risk, bakım ve denetimle izlenmelidir.',
      'Paratoner varken yıldırım başka yere düşer mi? Evet. Çubuk yalnızca kendi koruma hacmi içindeki noktaları gölgeler; hacmin dışındaki bir ağaca, komşu binaya, direğe veya havai hatta yıldırım düşebilir. Paratoner bütün yıldırımları kendine çekmez; koruma alanı sınırlıdır.',
    ],
    use: 'Hassas elektronik içeren konut, ofis, klinik ve küçük tesislerde ön değerlendirme. Uygulama projesi risk analizi, küre hesabı, ayırma mesafesi ve SPD seçimiyle birlikte yetkili mühendis tarafından yapılır.',
  },
  {
    k: 'sistem', out: true, g: 'Uygulama', t: 'Yalıtılmış ve Yalıtılmamış Sistem', real: 'Çubuk yapıya bağlı mı, ayrı mı duruyor?',
    cam: { pos: [24, 15, 29], tgt: [0, 6, 0] }, calc: 'senaryo',
    p: [
      'Yalıtılmamış (bağlı) sistemde yakalama ucu ve iniş iletkenleri yapıya bağlıdır. Yıldırım akımı yapının iletkenlerinden akar; içeride metal parçalarla arasında yeterli ayırma mesafesi ya da doğrudan bağlantı gerekir. Yapı topraklamasıyla tek eşpotansiyel sistem oluşur.',
      'Yalıtılmış sistemde çubuk, korunan yapıdan ayrı bir direğe ya da yapıdan yeterli uzaklıkta kurulur ve akım yapıya hiç girmez. Patlayıcı ortam, hassas bilgi işlem odası ve metal olmayan çatılar için tercih edilir.',
      'Ayırma mesafesi akımın yapıya atlamasını engeller. Aynı hesap yalıtılmış sistemde direk ile yapı arasındaki en küçük mesafeyi de verir:',
      '$$s = k_i \\,\\dfrac{k_c}{k_m}\\, l$$',
      'Ayrı direk yaklaşımının bedeli, daha çok çubuk ve direktir; çünkü küre yöntemi her bir direk için ayrı koruma hacmi verir.',
    ],
    use: 'Yakıt depoları, patlayıcı ortamlar, sunucu ve veri merkezleri, ahşap veya metal olmayan çatılı yapılar.',
  },
  {
    k: 'seviye', out: true, g: 'Uygulama', t: 'Koruma Seviyesi Nasıl Seçilir?', real: 'Verim, akım sınırları ve kalan risk',
    cam: { pos: [36, 30, 46], tgt: [0, 4, 0] }, calc: 'seviye',
    p: [
      'Seviye I en sıkı korumayı, IV en gevşek korumayı verir. Seviye, yakalama verimi $E$ ve yıldırım akımı sınırları ile tanımlanır: seviye I yıldırımların %98’ini, seviye IV %80’ini yakalamayı hedefler.',
      'Hiçbir seviye yüzde yüzü vermez. Yakalanamayan $(1 - E)$ oranı yapıya, koruma hacmi dışından doğrudan çarpabilir. Kalan olasılık, yapının ömründe en az bir kez bu olayın yaşanma olasılığıdır:',
      '$$P = 1 - e^{-N_D (1 - E)\\, T}$$',
      'Seviye; yapının kullanım amacı, içindeki değerler, can güvenliği ve yönetmelik şartına göre seçilir. Hassas ya da tehlikeli tesiste daha sıkı seviye seçilir, ama bunun maliyeti ve bakım yükü de artar.',
    ],
    use: 'Hastane, depo, veri merkezi ve endüstriyel tesislerde seviye seçimi; risk analizinin bir sonucudur.',
  },
  {
    k: 'bakim', out: true, g: 'İşletme', t: 'Muayene, Bakım ve Test', real: 'Topraklama ölçümü, bağlantı kontrolü, yıllık bakım',
    cam: { pos: [20, 13, 24], tgt: [0, 4, 0] }, calc: 'bakim', xr: true,
    p: [
      'Paratoner kurulduktan sonra da bakım ister. İlk muayene tamamlanınca; ardından seviyeye göre yıllık ya da iki yılda bir görsel muayene, belirli aralıklarla da ölçümlü muayene yapılır.',
      'Görsel muayenede korozyon, gevşek bağlantı, kırık ya da kopmuş iletken, yeni eklenen çatı metalleri ve hasar kontrol edilir. Ölçümlü muayenede topraklama direnci ve bağlantı süreklilik direnci ölçülür.',
      'Ölçüm klemensi ayrıldığında her bir iniş iletkeninin topraklama direnci ayrı ölçülür. Hedef toplamda 10 Ω’un altı ve bağlantı noktalarında birkaç miliohmdur.',
      'Yıldırım düştükten sonra tüm bağlantılar ve SPD’ler kontrol edilir; SPD’lerin durum göstergesi ve yenileme tarihleri kayıt altına alınır.',
    ],
    use: 'Tüm paratonerli yapılar; kayıtlar, çizimler ve ölçüm raporları bakım dosyasında saklanır.',
  },
];
export const VIEWS = Object.fromEntries(LESSONS.map((l) => [l.k, l.cam]));

export const PARTS = {
  bulut: { t: 'Fırtına Bulutu', b: 'Alt kısmı negatif, üst kısmı pozitif yüklü kümülonimbus. Bulut içindeki buz parçacıklarının çarpışması yükü ayırır.' },
  oncu: { t: 'Öncü Kanal', b: 'Buluttan zemine yaklaşık 50 m’lik adımlarla inen, zayıf akımlı iyonlaşmış yol. Dallanması, kanalın yolu aramasıdır.' },
  karsi: { t: 'Karşı Kanal (Streamer)', b: 'Yerdeki yüksek noktadan, öncüye doğru yükselen kısa kanal. Öncüyle buluştuğu noktada yıldırımın bağlanacağı yer belirlenir.', tip: 'Bu yüzden yüksek ve sivri noktalar yıldırım çeker.' },
  yaka: { t: 'Yakalama Ucu', b: 'Yıldırımın bağlanması için bilerek yüksek tutulan çubuk. Buradan iniş iletkeni ve topraklama sistemine akım güvenle taşınır.' },
  alan: { t: 'Eşdeğer Toplama Alanı', b: 'Yapının yıldırımı kendine çektiği yer: her kenardan yaklaşık $3H$ dışarı taşan alan. Bu alana düşen yıldırımların bir kısmı yapıya bağlanır.' },
  franklin: { t: 'Franklin Çubuğu', b: 'En az 16 mm çaplı bakır ya da galvanizli çelik çubuk. Koruma alanı yüksekliğine ve seçilen yönteme (küre, açı, kafes) göre hesaplanır.' },
  ese: { t: 'ESE Yakalama Ucu', b: 'Gövdesindeki düzenek yıldırımdan önce karşı kanal başlatır, ve böylece geniş alan korur denir. IEC 62305-3 bu iddiayı tasarımda kullanmaz; yalnızca ulusal standardın geçerli olduğu projelerde ve açık şartnameyle uygulanır.', tip: 'Aynı çubuk gibi iniş iletkeni ve topraklamaya bağlanır.' },
  askiTel: { t: 'Askı Teli', b: 'İki direk arasında gerilmiş iletken. Uzun çatı ve tankları korumak için kullanılır; küre yöntemiyle, sarkması hesaba katılarak tasarlanır.' },
  kure: { t: 'Yuvarlanan Küre', b: 'Yarıçapı seviyeye bağlı hayali küre. Çatıdaki çubuklara ve yapıya değdiği noktalar yıldırımın düşebileceği yerlerdir.' },
  kuruncu: { t: 'Çatı Çubukları', b: 'Küre yöntemiyle yerleştirilmiş yakalama çubukları. Yeşil: küre çatıya değmeden çubuklardan destek buluyor. Kırmızı: çubuklar çok seyrek ya da çok kısa.' },
  temas: { t: 'Korumasız Nokta', b: 'Küre iki çubuk arasından sarkıp çatıya değiyor: yıldırım buraya doğrudan bağlanabilir. Çubuk sıklaştırılmalı ya da yükseltilmelidir.' },
  koni: { t: 'Koruma Konisi', b: 'Çubuğun ucundan eşdeğer açıyla çizilen koni. İçindeki nesne yakalama ucunun korumasındadır; koniye dışarıdan giren nesne korumasızdır.' },
  mesh: { t: 'Çatı Kafesi', b: 'Kare gözlü iletken ağ. Göz genişliği seviyeye göre 5-20 m arasındadır. Kesişim noktaları sıkıca birleştirilir.' },
  cevre: { t: 'Çevre İletkeni', b: 'Çatı kenarını dolaşan kapalı iletken. Kafes bu iletkene bağlanır; iniş iletkenleri de buradan başlar.' },
  bag: { t: 'Çatı Üstü Metal Bağlantısı', b: 'Klima, baca, anten gibi metaller kafese bağlanmazsa yıldırım, onlar üzerinden içeri girebilir. Bağlantı kısa ve kalın yapılır.' },
  inis: { t: 'İniş İletkeni', b: 'Çatıdaki iletkenden toprağa inen bakır ya da galvanizli çelik iletken (en az 50 mm²). Çevre boyunca eşit aralıkla yerleştirilir.' },
  klemens: { t: 'Ölçüm Klemensi', b: 'Yerden yaklaşık 1,8 m’de, topraklamayı ayırarak ölçmeye yarayan klemens. Normalde kapalıdır.' },
  boru: { t: 'Koruma Borusu', b: 'İniş iletkeninin yerden ilk iki metresinde dokunma ve çarpma tehlikesine karşı kullanılan yalıtkan boru.' },
  ayirma: { t: 'Ayırma Mesafesi', b: 'İniş iletkeni ile içerideki metal parça arasında bırakılması gereken mesafe. Az olursa, yıldırım akımı sırasında aralarında ark oluşur.' },
  halka: { t: 'Halka Topraklayıcı (B Tipi)', b: 'Yapıyı çevreleyen, gömülü bakır ya da galvanizli çelik iletken. İniş iletkenlerini birbirine bağlar; yapı altında potansiyel farkı azalır.' },
  cubuk: { t: 'Topraklama Çubuğu', b: 'Düşey elektrot. Uzunluğu arttıkça, derin ve genelde daha nemli katmanlara ulaşır; yüzeysel direnç dalgalanmasından daha az etkilenir.' },
  potansiyel: { t: 'Potansiyel Halkaları', b: 'Elektrottan uzaklaştıkça toprak potansiyeli düşer. Yüzeyde halkalar arası fark, yürüyen kişide adım gerilimi oluşturur.' },
  temel: { t: 'Temel Donatısı', b: 'Betonarme temel çelikleri doğru bağlanırsa halka topraklayıcının görevini yapar. Eşpotansiyel için çok iyi bir çözümdür.' },
  ana: { t: 'Ana Pano: Tip 1 SPD', b: 'Bina girişindeki SPD. Yıldırım akımının ($10/350\\ \\mu s$) payını taşır. Koruma seviyesi genellikle 4 kV altına ayarlıdır.' },
  dagitim: { t: 'Dağıtım Panosu: Tip 2 SPD', b: 'Ana pano SPD’sinden sonra kalan ve indüklenen aşırı gerilimi ($8/20\\ \\mu s$) sınırlar. Tip 1 ile arasında yeterli kablo boyu ya da ayırma bobini bulunmalıdır.' },
  priz: { t: 'Priz Tipi SPD (Tip 3)', b: 'Hassas cihazın hemen önünde kalan son kademe. Koruma seviyesi 1,5 kV civarındadır.' },
  baralar: { t: 'Eşpotansiyel Barası', b: 'Su, gaz, ısıtma, kablo tavası ve metal iskelet bu baraya sarı-yeşil iletkenle bağlanır; yıldırım akımı sırasında hepsi aynı potansiyele çıkar, aralarında ark oluşmaz.' },
  boru2: { t: 'Metal Borular', b: 'Su ve gaz boruları (gaz borusunda yalıtkan flanş kuralına uyulur) eşpotansiyel barasına girişte bağlanır.' },
  toprakC: { t: 'Topraklayıcı', b: 'Eşpotansiyel barası, yapının temel veya halka topraklayıcısına bağlanır; gerekli tüm sistemler tek bir topraklamada buluşur.' },
};

const fmtr = (d) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: d });
export const fmt = (v, d = 1) => fmtr(d).format(v);

/** IEC 62305-1: yıldırım akımı ile küre yarıçapı. */
export const sphereR = (I) => 10 * Math.pow(I, 0.65);
const erf = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
/** Ilk negatif darbe: log-normal dağılım (medyan 31,1 kA, σ_ln 0,484); I'yı aşma olasılığı. */
export const exceed = (I) => 0.5 * (1 - erf(Math.log(I / 31.1) / (0.484 * Math.SQRT2)));

export function cak({ I, Rg }) { return { r: sphereR(I), U: I * Rg, p: exceed(I) * 100 }; }
export function risk({ L, W, H, Ng, Cd, cls }) {
  const AD = L * W + 6 * H * (L + W) + 9 * Math.PI * H * H, ND = Ng * AD * Cd * 1e-6, E = CLS[cls].E;
  return { AD, ND, T: ND > 0 ? 1 / ND : Infinity, E, miss: ND * (1 - E), reach: 3 * H };
}
/** Çatı çubukları: aralık s verildiğinde gerçek aralık, çubuk sayısı ve sarkma. */
export function sphere({ cls, hr, s, L = 14 }) {
  const R = CLS[cls].r, n = Math.ceil(L / s) + 1, sa = L / (n - 1), dip = R - Math.sqrt(R * R - (sa / 2) ** 2), smax = hr < R ? 2 * Math.sqrt(2 * R * hr - hr * hr) : 2 * R;
  return { R, n, sa, dip, smax, ok: dip <= hr + 1e-9 };
}
export function cone({ cls, h }) {
  const R = CLS[cls].r, hh = Math.min(h, R), r0 = Math.sqrt(hh * (2 * R - hh));
  return { R, r0, alpha: (Math.atan(r0 / hh) * 180) / Math.PI, area: Math.PI * r0 * r0, ok: h <= R };
}
export function mesh({ cls, L = 20, W = 12 }) {
  const m = CLS[cls].mesh, nx = Math.ceil(L / m), nz = Math.ceil(W / m);
  return { m, nx, nz, cx: L / nx, cz: W / nz, len: (nx + 1) * W + (nz + 1) * L };
}
export function down({ cls, km, l, L = 14, W = 9 }) {
  const P = 2 * (L + W), n = Math.max(2, Math.ceil(P / CLS[cls].dist)), kc = n === 2 ? 0.66 : n >= 3 ? 0.44 : 1, ki = CLS[cls].ki;
  return { P, n, ki, kc, km, s: (ki * kc * l) / km, spacing: P / n };
}
export function earth({ rho, Lr, n, I }) {
  const d = 0.016, R1 = (rho / (2 * Math.PI * Lr)) * (Math.log((8 * Lr) / d) - 1), eta = [1, 1, 0.9, 0.85, 0.8][n] ?? 0.8, R = R1 / (n * eta);
  const V = (r) => (I * 1000 * rho) / (2 * Math.PI * r);
  return { R1, R, U: I * 1000 * R, step: V(1) - V(2) };
}
export const CAT = { 4: 6, 3: 4, 2: 2.5, 1: 1.5 };
export function spd({ cls, cat, Up }) {
  const Uw = CAT[cat], lim = 0.8 * Uw;
  return { Iimp: (0.5 * CLS[cls].imax) / 4, Uw, lim, ok: Up <= lim };
}
