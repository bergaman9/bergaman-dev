/** Trafo rehberi: dersler, parça açıklamaları ve hesaplar. */
export const LESSONS = [
  {
    k: 'temel', g: 'Temel', t: 'Trafo Nasıl Çalışır?', real: 'Laboratuvar modeli, yaklaşık 20 cm',
    cam: { pos: [1.3, 1.6, 4.2], tgt: [0, 0.66, 0] }, calc: 'tek',
    p: [
      'Trafo, gerilimi yükselten ya da düşüren cihazdır. Hareketli parçası yoktur ve yalnızca alternatif akımla çalışır.',
      'Primer sargıya gerilim uygulanınca demir çekirdekte sürekli yön değiştiren bir manyetik akı oluşur. Mavi oklar bu akıdır. Aynı akı sekonder sargının içinden de geçer ve orada gerilim üretir.',
      'İki sargı arasında elektriksel bağlantı yoktur; enerji manyetik alanla taşınır. Gerilimler sarım sayılarıyla orantılıdır:',
      '$$\\dfrac{U_1}{U_2} = \\dfrac{N_1}{N_2} = \\dfrac{I_2}{I_1}$$',
      'Kayıpsız trafoda $S = U_1 I_1 = U_2 I_2$ olur: gerilim düşerken akım aynı oranda artar.',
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
      '$$U_{hat} = \\sqrt{3}\\, U_{faz} \\;\\Rightarrow\\; 400 = \\sqrt{3} \\cdot 230$$',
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
    k: 'direk', g: 'Kurulum', t: 'Direk Üstü Trafo', real: 'Platform yaklaşık 4 m yükseklikte', out: true,
    cam: { pos: [12, 6.6, 17], tgt: [0, 5.3, 0] }, calc: 'ev', xr: true,
    p: [
      'Köyde ve şehir kenarında evleri besleyen düzenek budur. Platformdaki cihaz 5. dersteki yağlı trafodur; yalnızca direğe kurulmuştur.',
      'Enerjinin yolu: OG hattı → sigortalı ayırıcı → trafo → direk dibindeki AG panosu → evlere giden 400/230 V hat.',
      'Parafudrlar yıldırım darbesini toprağa akıtır. Kazan, parafudr ve nötr topraklanır.',
    ],
    use: 'Kırsal yerleşim, tarımsal sulama, şehir çeperi. Genellikle 400 kVA’ya kadar.',
  },
  {
    k: 'kosk', g: 'Kurulum', t: 'Köşk Tipi Trafo Merkezi', real: 'Yaklaşık 4,5 × 2,2 × 2,5 m, 630 kVA’ya kadar',
    cam: { pos: [3.9, 3.6, 8.6], tgt: [0, 1.15, 0] }, calc: 'guc', xr: true,
    p: [
      'Köşk, trafoyu, orta gerilim hücresini ve alçak gerilim panosunu tek bir prefabrik kabukta toplayan hazır trafo merkezidir. Fabrikada monte edilip denenir, sahaya tek parça gelir; yalnızca temele oturtulup kablolar bağlanır.',
      'Enerjinin yolu soldan sağa: OG kablo → OG hücre → OG kablolar → trafo → AG bağlantı → AG pano → mahalleye giden kablolar. Hücredeki sigortalı yük ayırıcı trafoyu korur; kısa devrede sigorta atar ve devreyi açar.',
      'Köşkteki OG hücresi (RMU) tek bir gaz yalıtımlı kutu içinde üç bölümden oluşur: iki kablo yük ayırıcısı (ring girişi ve çıkışı) ile trafoyu koruyan sigortalı yük ayırıcı. Her bölümün topraklama konumu, kapasitif gerilim göstergesi ve kapı-kesici kilitlemesi vardır; bakım öncesi kablo topraklanır.',
      'Kapalı bir kutuda tek ısı kaynağı trafodur. Kayıpların toplamı panjurlardan atılmalıdır: $P_{kayıp} = P_0 + x^2 P_k$. Burada $x$ yüklenme oranıdır.',
    ],
    use: 'Şehir içi mahalleler, toplu konutlar, AVM ve fabrika besleme noktaları. Direk kurulamayan her yerde direk üstü trafonun yerine geçer.',
  },
  {
    k: 'hat', g: 'Şebeke', t: 'Havai Hat ve Yeraltı Kablosu', real: '34,5 kV orta gerilim: iki yol, tek amaç',
    cam: { pos: [2, 8, 33], tgt: [2.5, 3, 0] }, calc: 'hat', fog: [40, 120], under: true,
    p: [
      'Trafoya orta gerilimi iki yoldan taşırız: direklere asılı çıplak iletkenle (havai hat) ya da toprağa gömülü yalıtımlı kabloyla. Soldaki yarıda havai hat, sağdaki yarıda yeraltı kablosu kesit olarak görünür.',
      'Havai hatta hava yalıtkandır; iletkenler yalnızca izolatörde yalıtılır. Yapımı ucuz ve onarımı hızlıdır, ama yıldırım, rüzgâr, kar, ağaç ve kuştan etkilenir. Şehir ve ormanlık alanda kesinti riski yüksektir.',
      'Havai orta gerilim hattı üç fazlıdır: direkte üç çıplak iletken (L1, L2, L3) bulunur, nötr iletkeni yoktur. Alçak gerilim direk hattında ise üç faz ve bir nötr olmak üzere dört iletken vardır.',
      'Yeraltı kablosu yalıtımı kendi üzerindedir: bakır ekran, XLPE yalıtım ve dış kılıfla çevrilidir. Hava koşullarından etkilenmez ve görüntü kirliliği yaratmaz; ama birkaç kat pahalıdır, arızası gizlidir ve bulma ile onarım uzun sürer.',
      'Hat ve kablo birleşirken direkte kablo başlığı ve parafudr bulunur; hattaki aşırı gerilim kabloya geçmeden sınırlanır.',
      'Gerilim düşümü, iki yolda da aynı bağıntıyla hesaplanır; yalnızca hat sabitleri $r$ ve $x$ farklıdır:',
      '$$\\Delta U\\% = \\dfrac{\\sqrt{3}\\, I\\, L\\,(r\\cos\\varphi + x\\sin\\varphi)}{U} \\cdot 100$$',
    ],
    use: 'Köy ve şehirlerarası besleme: havai hat. Şehir içi, sahil ve ormanlık alan, tarihi doku: yeraltı kablosu.',
  },
  {
    k: 'kesici', g: 'Şebeke', t: 'Kesici ve Ayırıcı', real: 'Orta gerilim şalt: kendiniz çalıştırın',
    cam: { pos: [0.2, 3.1, 9.8], tgt: [0.1, 0.9, 0] }, calc: 'kesici',
    p: [
      'Üç ayrı cihaz, üç ayrı görev yapar. Ayırıcı bakım için gözle görülür bir açıklık oluşturur ama yük akımını kesemez. Kesici yük ve kısa devre akımını açıp kapatır. Topraklama ayırıcısı, bakım yapılacak hattı toprağa bağlar.',
      'Kural şudur: önce kesici, sonra ayırıcı açılır; kapatırken ters sıra izlenir. Ayırıcıyı yük altında açarsanız kontaklar arasında ark oluşur ve ayırıcı bunu söndüremez.',
      'Sağdaki düğmelerle ya da modeldeki cihazlara tıklayarak çalıştırın. Kilitlemeler gerçek şalttaki gibidir: yanlış sırada işlem reddedilir. “Arıza oluştur” ile koruma rölesinin kesiciyi attırmasını izleyin.',
      'Bakım için güvenli sıra: kesiciyi aç, ayırıcıyı aç, topraklamayı kapat, kilitle ve etiketle, gerilim olmadığını ölç.',
    ],
    use: 'Köşk ve bina tipi trafo merkezlerinin OG hücreleri, direkteki sigortalı ayırıcılar, şalt sahaları.',
  },
  {
    k: 'akim', g: 'Ölçü', t: 'Akım Trafosu', real: 'Yaklaşık 8 cm, bara tipi',
    cam: { pos: [1.9, 1.9, 3.9], tgt: [0.1, 0.7, 0] }, calc: 'ct', xr: true,
    p: [
      'Güç aktarmak için değil, ölçmek için yapılmıştır. Yüzlerce amperi 5 A’e (ya da 1 A’e) oranlı olarak küçültür; sayaç ve röle bu küçük akımı okur.',
      'Primer sargısı, ortasından geçen baranın kendisidir: tek sarım. 200/5 oranlı trafoda sekonder 40 sarımdır:',
      '$$\\dfrac{I_1}{I_2} = \\dfrac{N_2}{N_1} = \\dfrac{200}{5} = 40$$',
      'Akım trafosu güç sisteminin her ölçüm ve koruma noktasında kullanılır: servis sayaçları, kompanzasyon röleleri, OG aşırı akım ve toprak koruma röleleri, motor koruma röleleri, bara ve hat analizörleri. Sayaç ve röleler yüksek akımı doğrudan değil, 5 A (ya da 1 A) sekonder akımıyla görür.',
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
  og: { t: 'OG Sargısı', b: 'Çok sarımlı, ince telli orta gerilim sargısı. Akımı küçüktür: 400 kVA ve 34,5 kV’ta yalnızca 6,7 A: $I = S / (\\sqrt{3}\\, U)$.', tip: 'Yalıtım mesafesi gerilime göre belirlenir; bu yüzden en dıştadır.' },
  ag: { t: 'AG Sargısı', b: 'Az sarımlı, geniş iletkenli alçak gerilim sargısı. 400 kVA’da faz başına 577 A taşır; çoğunlukla folyo iletkenle sarılır.' },
  sikma: { t: 'Sıkma Profilleri', b: 'Sac paketini ve bobinleri sıkı tutar. Kısa devrede sargılar arasında çok büyük kuvvetler oluşur; gevşek bobin dağılır.' },
  ucgen: { t: 'Üçgen Bağlantı', b: 'Her OG bobininin sonu bir sonrakinin başına bağlanır. Üç köşe üç faz girişidir, nötr yoktur.' },
  yildiz: { t: 'Yıldız Noktası', b: 'Üç AG bobininin birer ucu burada birleşir. Bu nokta nötrdür ve işletme topraklamasına bağlanır.' },
  kazan: { t: 'Dalga Duvarlı Kazan', b: 'Yağı tutar ve ısıyı havaya verir. Dalgalar yüzeyi büyütür; hermetik tipte yağ genleştikçe esner.' },
  ogbusing: { t: 'OG Buşingleri', b: 'Orta gerilimi topraklı kazandan yalıtarak içeri alan porselen geçitler. Etekler, yağmurda ve kirde yüzeyden akım kaçmasını zorlaştırır.', tip: 'Yanlarındaki çubuklar ark boynuzudur: aşırı gerilimde ark porselen yerine burada oluşur.' },
  agbusing: { t: 'AG Buşingleri', b: 'Dört çıkış: nötr ve üç faz ($2N$, $2U$, $2V$, $2W$). Fazlar arası 400 V, faz-nötr 230 V.' },
  kademe: { t: 'Kademe Değiştirici', b: 'OG sargısının sarım sayısını ayarlar; hattın başındaki ve sonundaki trafolarda çıkış geriliminin aynı kalmasını sağlar. Yaygın ayar ±2 × %2,5’tir.', tip: 'Yalnızca trafo enerjisizken çevrilir.' },
  termo: { t: 'Termometre', b: 'Üst yağ sıcaklığını gösterir. Kontaklı tipleri alarm ve açtırma verir.' },
  emniyet: { t: 'Basınç Tahliye Valfi', b: 'İç arızada oluşan gazın basıncı sınırı aşınca açılır ve kazanın yırtılmasını önler.' },
  plaka: { t: 'Etiket', b: 'Gücü, gerilimleri, bağlantı grubunu, kısa devre gerilimini ($u_k$) ve ağırlıkları yazar. Trafo seçimi ve paralel bağlama bu bilgilerle yapılır.' },
  recine: { t: 'Reçine Dökümlü OG Bobini', b: 'Sargı, vakumda epoksiyle doldurulur; içinde hava kabarcığı kalmaz. Nemden ve tozdan etkilenmez.' },
  kopru: { t: 'Kademe Köprüleri', b: 'Kuru tipte kademe, bobinin önündeki köprünün yeri değiştirilerek ayarlanır. Trafo enerjisiz ve topraklı olmalıdır.' },
  fan: { t: 'Soğutma Fanları', b: 'Bobinlerin altından hava üfler. Doğal soğutma AN, fanlı soğutma AF diye yazılır.' },
  agbara: { t: 'AG Baraları', b: 'Bakır ya da alüminyum çıkış baraları: nötr ve üç faz. Ana panoya baradan ya da paralel kablolarla gidilir.' },
  hat: { t: 'OG Havai Hattı', b: 'Üç fazlı orta gerilim hattı: direkte üç çıplak faz iletkeni (L1, L2, L3) vardır, nötr yoktur. AG direk hattında ise üç faz ve bir nötr olmak üzere dört iletken bulunur.' },
  ayirici: { t: 'Sigortalı Ayırıcı', b: 'OG tarafında hem kısa devre koruması yapar hem trafoyu hattan ayırır.', tip: 'Yük altında açılmaz; önce AG tarafındaki yük kesilir.' },
  parafudr: { t: 'Parafudr', b: 'Normal gerilimde yalıtkandır. Yıldırım darbesinde iletken olur ve darbeyi toprağa akıtır. Trafoya olabildiğince yakın bağlanır.' },
  kosk: { t: 'Prefabrik Köşk', b: 'Beton ya da sac-polyester kabuk. Trafo, OG hücre ve AG pano fabrikada monte edilir; yapı ve cihazlar IEC 62271-202 (prefabrik yüksek/alçak gerilim trafo merkezleri) esaslarına göre denenir. Her bölümün ayrı kapısı vardır: OG hücreye girmeden AG panoya ulaşılabilir.', tip: 'Zeminin altında kablo kanalı ve yağ çukuru bulunduğu için köşk bir temel üzerine oturur.' },
  kapi: { t: 'Kapılar ve Panjurlar', b: 'Trafonun kayıpları ısıya dönüşür: 400 kVA için tam yükte yaklaşık 3,6 kW. Panjurlar soğuk havanın alttan girip ısınan havanın üstten çıkmasını sağlar. Yalnızca yetkili kişi girer; kapı ile hücre arasında anahtarlı kilitleme bulunur.' },
  rmu: { t: 'OG Hücre (RMU)', b: 'Kompakt, gaz yalıtımlı halka ana hücre. İki kablo yük ayırıcısı mahalle ringine bağlanır; üçüncü bölüm sigortalı yük ayırıcıyla trafoyu korur. Her yük ayırıcının topraklama konumu vardır: bakım yapılacak kablo önce topraklanır.', tip: 'Önündeki sarı lambalar, kapasitif algılayıcıyla hücrede gerilim olup olmadığını gösterir.' },
  kcukur: { t: 'Yağ Çukuru', b: 'Trafonun altındaki çakıllı havuz. Kazan sızdırırsa yağı toplar; çakıl yağı süzer ve yanıyorsa alevi söndürür. Hacmi, trafodaki yağın tamamını alacak büyüklükte olmalıdır.', tip: '400 kVA bir trafo birkaç yüz litre yağ taşır.' },
  kogkablo: { t: 'OG Kablolar', b: 'Bakır ekranlı, XLPE yalıtımlı üç tek damarlı kablo hücreden trafonun OG buşinglerine gider. Kablo ucundaki başlık (terminasyon) elektrik alanını düzenler; arızaların önemli bir kaynağı kötü yapılmış başlıklardır.', tip: 'Ekran tek uçtan toprağa bağlanır.' },
  kagkablo: { t: 'AG Bağlantısı', b: 'Trafonun dört AG buşingi (üç faz ve nötr) kablo ya da baralarla AG panoya gider. 400 kVA’da faz başına yaklaşık 577 A aktığından paralel kablo gerekir. Kırmızılar faz, siyah nötrdür.' },
  ktoprak: { t: 'Topraklama Barası', b: 'Trafo kazanı, hücre, pano ve kapı çerçeveleri sarı-yeşil iletkenle bu baraya bağlanır; bara dışarıdaki halka topraklayıcıya gider. Arıza anında dokunulabilir metaller aynı potansiyelde kalır, adım ve dokunma gerilimi sınırlanır.', tip: 'Nötr, işletme topraklamasına ayrıca bağlanır.' },
  hatDirek: { t: 'Beton Direk ve Travers', b: 'Orta gerilim hattını taşıyan, çoğunlukla öngerilmeli beton direk. Üstteki çelik travers üç iletkeni aralarında yalıtım mesafesi kalacak biçimde tutar.' },
  hatIletken: { t: 'Çıplak İletken', b: 'Çelik özlü alüminyum (Al/Çelik): çelik mukavemeti, alüminyum iletkenliği sağlar. Sarkma, sıcaklık ve rüzgâra göre hesaplanır; sarkma çok olursa zemine ya da yapıya yaklaşır.' },
  hatIzolator: { t: 'Pin İzolatör', b: 'İletkeni travers üzerinde yalıtan porselen ya da cam parça. Kirlenme ve yağmurda yüzeyden kaçak olmaması için etekleri vardır.' },
  hatGecis: { t: 'Hat-Kablo Geçiş Direği', b: 'Havai hat burada yeraltına iner. Üç kablo başlığı (terminasyon) ve parafudr bulunur; kablonun ekranı topraklanır.' },
  kabloDemet: { t: 'Yeraltı Kablosu', b: 'Üç tek damarlı XLPE kablo, üçgen demet halinde. Her biri: iletken, yarı iletken katman, XLPE yalıtım, bakır ekran ve dış kılıf. Ekran, kablonun dışında elektrik alanını sıfırlar.' },
  kumYatagi: { t: 'Kum Yatağı', b: 'Kablonun çevresindeki 10 cm’lik elenmiş kum. Kılıfı sivri taşlardan korur ve ısıyı toprağa iletir.' },
  uyariBandi: { t: 'Uyarı Bandı ve Koruma Levhası', b: 'Kablonun üstündeki kırmızı uyarı bandı ve beton levha; kazı yapan kişiyi kablodan önce uyarır. Kablo genellikle 1 metre civarında derinliğe gömülür.' },
  sAyirici: { t: 'Ayırıcı', b: 'Devreyi gözle görülür biçimde ayırır; bakım yapan kişi “açık” olduğunu görebilir. Yük akımını kesemez: yük altında açılırsa kontaklar arasında ark oluşur. Bu yüzden önce kesici açılır. Yük akımını açabilen cihaza “yük ayırıcı” denir; sigortayla birlikte RMU hücrelerinde kullanılır.', tip: 'Tıklayarak açıp kapatın.' },
  kesici: { t: 'Kesici (Vakum)', b: 'Yük ve kısa devre akımını açıp kapatabilen tek cihaz. Vakum şişesi içinde kontaklar ayrılınca ark, akımın sıfır geçişinde söner. Orta gerilimde vakum ya da SF6 kullanılır. Koruma rölesinin emriyle kendiliğinden açar.', tip: 'Tıklayarak açıp kapatın.' },
  toprakAyirici: { t: 'Topraklama Ayırıcısı', b: 'Bakım yapılacak hattı toprağa bağlar. Hat üzerinde kalan kapasitif yükü boşaltır; yanlışlıkla gerilim gelirse kısa devre olur ve kesici açar. Kapalıyken kesici ve ayırıcı kapatılamaz.', tip: 'Yalnızca kesici ve ayırıcı açıkken kapanır.' },
  role: { t: 'Koruma Rölesi', b: 'Akım trafosundan ölçtüğü akım ayar değerini aşarsa (aşırı akım rölesi, 50/51) kesiciye açma emri verir. Arıza giderilmeden kesici kapatılmaz.' },
  sebekeYuk: { t: 'Beslenen Trafo', b: 'Kesicinin yük tarafındaki trafo. Lamba yanıyorsa trafo enerjilidir: bu hâlde bakım yapılmaz.' },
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
/** Hat sabitleri (tipik): r, x Ω/km, I_z taşıma akımı. */
export const LINES = { havai: { t: 'Havai hat, 95 mm² Al/Çelik', r: 0.31, x: 0.37, Iz: 290 }, kablo: { t: 'Yeraltı kablosu, 240 mm² Al XLPE', r: 0.16, x: 0.11, Iz: 400 } };
export function line({ P, L, type, U1 }) {
  const c = LINES[type], cos = 0.95, sin = Math.sqrt(1 - cos * cos), I = (P * 1e6) / (Math.sqrt(3) * U1 * 1000 * cos);
  const dU = (Math.sqrt(3) * I * L * (c.r * cos + c.x * sin)) / (U1 * 1000) * 100, loss = (3 * I * I * c.r * L) / 1000;
  return { I, use: (100 * I) / c.Iz, dU, loss, lossPct: (loss / (P * 1000)) * 100 };
}
export function village({ homes, kw }) {
  const kva = (homes * kw) / 0.95, need = kva / 0.8, pick = sizes(false).find((s) => s >= need);
  return { kva, pick, use: pick ? (100 * kva) / pick : null, I: kva / (Math.sqrt(3) * 0.4) };
}
