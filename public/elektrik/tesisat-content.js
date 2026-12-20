/* Elektrik Tesisatı 101 · rehber adımları ve malzeme kataloğu (veri). */

export const CHAPTERS = [
  'Enerjinin yolculuğu',
  'Ev tesisatı ve malzemeler',
  'Gerilim, faz ve RMS',
  'Tesisat tipleri',
  'Hesap ve seçicilik',
];

export const STEPS = [
  // 1 · Enerjinin yolculuğu
  {
    ch: 0, t: 'Mahalle trafosu (Narlı bina)', view: 'trafo', hi: ['trafo'],
    b: 'Şehir şebekesi 34,5 kV gibi yüksek gerilimle taşınır; mahalledeki dağıtım trafosu bunu fazlar arası 400 V, faz–nötr 230 V alçak gerilime indirir. Türkiye\'de mahalle trafoları çoğunlukla betonarme "Narlı" tipi köşk binada (100–400 kVA), konut sitelerinde ve sanayide daha büyük köşklerde (400–1600 kVA) olur. OG kabloları çatıdaki porselen buşinglerden, AG ise yeraltı kablosuyla çevredeki AG direğine çıkar. Sargı bağlantısı Dyn11\'dir: OG tarafı üçgen, AG tarafı yıldız ve nötr çıkışlıdır. Yüksek gerilim aynı gücü daha küçük akımla taşımak içindir: I = P / (√3·U).',
    tip: 'Trafo binalarının kapısında sarı "elektrik tehlikesi" levhası bulunur; OG ve trafo yalnızca yetkili personelin çalışma alanıdır, yaklaşma mesafelerine uyulur.',
  },
  {
    ch: 0, t: 'Çelik kafes direk ve OG hattı', view: 'celikDirek', hi: ['ogline'],
    b: 'OG (orta gerilim, 34,5 kV) hatları şehir içinde çelik kafes direklerle taşınır: dört ayak, kuşaklar ve çaprazlardan oluşan gövde rüzgâra ve çekme kuvvetine dayanıklıdır. Tepedeki travers ve üç iğne izolatör L1–L2–L3 fazlarını birbirinden ve direkten yalıtır; iletkenler direkler arasında sarkarak (katener) uzanır. OG hattı merkezden çıkıp Narlı trafo binasının çatı buşinglerine girer. Kırsalda ahşap (emprenyeli) direkler, şehir içi OG\'de çelik kafes ya da demir direk, AG dağıtımında ise betonarme direk kullanılır.',
    tip: 'OG hatlarında faz–toprak gerilimi 20 kV civarındadır; direk altında durmak, tırmanmak veya iletken sarkmasına yaklaşmak ölümcüldür.',
  },
  {
    ch: 0, t: 'Betonarme AG direkleri (traversli)', view: 'direk', hi: ['agline'],
    b: 'Alçak gerilim dağıtımı mahallede betonarme (santrifüj) direklerle yapılır. Direk konik gövdelidir; tepedeki travers üzerinde dört iğne tipi porselen izolatör vardır: L1, L2, L3 fazları ve nötr. Trafo binasından yeraltı kablosuyla gelen enerji bu direkte havaya çıkar; hat direkten direğe dört iletkenle devam eder. Gövdedeki demir basamaklar (tırmanma çivileri) bakım içindir; sarı numara levhası (ör. 152/3) direğin kimliğidir. Evin önündeki direk "servis direği"dir; evin servis hattı buradan çıkar.',
    tip: 'AG direklerinde iletkenler yalıtımlı (Hawk/Fox gibi) ya da çıplak olabilir. Kopan iletkene asla dokunulmaz; en az 8 m uzaklaşıp dağıtım şirketine haber verilir.',
  },
  {
    ch: 0, t: 'AG dağıtım hattı ve servis girişi', view: 'sokak', hi: ['agline', 'service'],
    b: 'Alçak gerilim dağıtım hattı dört iletkenlidir: L1, L2, L3 ve nötr; fazlar arası 400 V, faz–nötr 230 V\'tur. Evinize gelen servis hattı servis direğinin traversinden duvara havai olarak ya da kanaldan sayaç panosuna girerek ulaşır. Tek fazlı abonede servis iki iletkenlidir: faz (kahverengi) ve nötr (mavi). Üç fazlı abonede dört iletken (3 faz + nötr) çekilir.',
    tip: 'Servis hattı ve sayaç dağıtım şirketinin sorumluluğundadır; sayaç plombası kırılmaz.',
  },
  {
    ch: 0, t: 'Sayaç ve abonelik', view: 'sayac', hi: ['service', 'meter'],
    b: 'Sayaç tüketilen aktif enerjiyi kWh cinsinden ölçer. Dairelerde tek fazlı, iş yerleri ve büyük dairelerde üç fazlı sayaç kullanılır; büyük akımlarda akım trafosu (CT) devreye girer. Sayaçtan sonrası tüketici tesisatıdır; sorumluluğu ve bakımı aboneye aittir.',
    tip: 'Akıllı sayaçlar uzaktan okunur. Tesisatta değişiklik yapmadan önce dağıtım şirketine başvurulur.',
  },
  // 2 · Ev tesisatı ve malzemeler
  {
    ch: 1, t: 'Ana şalter (giriş kesici)', view: 'pano', hi: ['main'],
    b: 'Bütün tesisatı tek hamlede ayırır. Tek fazda 2 kutuplu (faz + nötr), üç fazda 4 kutuplu (3P + N) seçilir. Anma akımı abonelik gücüne, servis kablosuna ve KAR\'a uygun olmalıdır; KAR anma akımı ana şalterden küçük olamaz. Ayırıcı görevi görür; aşırı akım koruması sigortalara aittir.',
    tip: 'Bakımdan önce ana şalter kapatılır, kilitleme-etiketleme yapılır ve gerilim yokluğu ölçülür.',
  },
  {
    ch: 1, t: 'Kaçak akım rölesi (KAR / RCD)', view: 'pano', hi: ['kar'],
    b: 'Faz ve nötrden geçen akımların bileşkesini bir toroid akım trafosuyla izler; gövdeye ya da toprağa kaçan akım eşiği aştığında milisaniyeler içinde açar. 30 mA insan koruması için ek korumadır; 300 mA yangın koruması içindir. Aşırı yüke ve kısa devreye karşı korumaz, o iş sigortanındır. Tip AC sinüzoidal, Tip A darbe ve DCFC bileşenli, Tip B ise üç fazlı sürücü ve EV şarj gibi kaçaklar içindir.',
    tip: 'Sarı TEST düğmesine ayda bir basın; röle atmalı. 300 mA seçici (S tipi) ana KAR, 30 mA daire KAR\'ının üstünde kullanılır.',
  },
  {
    ch: 1, t: 'Otomatik sigortalar (MCB) ve eğrileri', view: 'pano', hi: ['mcb'],
    b: 'Her devrenin kendi minyatür devre kesicisi vardır. Aşırı yükte bimetal ısıl olarak, kısa devrede manyetik olarak atar. B eğrisi 3–5 katında, C eğrisi 5–10 katında, D eğrisi 10–20 katında manyetik açar; kalkış akımı yüksek klima ve motor yüklerinde C tercih edilir. Sigorta kabloyu korur: Ib ≤ In ≤ Iz. Aynı zamanda linyenin ayırıcısıdır.',
    tip: 'Sigorta anma akımı, kablonun taşıyabileceği akımdan büyük olamaz. 6 kA kesme kapasitesi konutlar için tipiktir.',
  },
  {
    ch: 1, t: 'Yangın ve ark koruması (AFDD, dedektör)', view: 'pano', hi: ['fire'],
    b: 'Gevşek klemens, ezilmiş kablo ya da hasarlı izolasyon seri veya paralel ark oluşturur ve yangın çıkarır. AFDD (ark arıza algılama cihazı, IEC 62606) arkın yüksek frekanslı gürültüsünü tanıyıp devreyi kısa sürede açar. Tavandaki duman dedektörü erken uyarı verir; yangın dirençli kablolar (FE180) tahliye ve alarm hatlarının bütünlüğünü korur.',
    tip: 'AFDD, KAR ve sigortanın yerini almaz; onları tamamlar. Özellikle yatak odası ve çocuk odası devrelerinde önerilir.',
  },
  {
    ch: 1, t: 'Aşırı gerilim koruması (SPD / parafudr)', view: 'pano', hi: ['spd'],
    b: 'Yıldırım ve şebeke anahtarlama darbelerini (kilovolt mertebesinde) toprağa boşaltır. Tip 1 doğrudan yıldırım darbesi (10/350 µs) için ana girişte, Tip 2 (8/20 µs) tali panoda, Tip 3 ise hassas cihazların prizinde kullanılır. Bağlantı iletkenleri kısa tutulur ve önünde yedek sigorta bulunur.',
    tip: 'Parafudrun gösterge penceresi yeşilden kırmızıya döndüyse kartuş değiştirilir. SPD kaçak akım rölesi değildir.',
  },
  {
    ch: 1, t: 'Kablolar, renkler ve kesitler', view: 'genel', hi: ['cables'],
    b: 'Kesit; devre akımına, döşeme şekline, ortam sıcaklığına ve gruplamaya göre seçilir. Boru içinde tek damar NYA, çok damarlı güç kablosu NYY, halojensiz alev geciktirici N2XH yaygındır. Yaygın başlangıç: aydınlatma 1,5 mm², priz 2,5 mm², yüksek güçlü cihazlar 4–6 mm². Renk kodu: faz kahverengi/siyah/gri, nötr açık mavi, koruma iletkeni sarı-yeşil.',
    tip: 'Uzun hatta gerilim düşümü de kesiti belirler; kesit büyüdükçe düşüm azalır.',
  },
  {
    ch: 1, t: 'Boru, kanal ve buat (bağlantı kutusu)', view: 'buat', hi: ['buat'],
    b: 'Kablolar duvar ve tavanda boru ya da kanal içinde ilerler: sıva altında PVC spiral boru, sıva üstünde sert PVC boru veya kablo kanalı. Ek ve dallanma noktalarında buat kullanılır; iletkenler buat içinde klemensle birleştirilir. Kutu hacminin yaklaşık %40\'ından fazlası kablo ile doldurulmaz; buatlar bakım için erişilebilir kalır, gömülüp kapatılmaz.',
    tip: 'Buat IP sınıfı ortama uymalı: kuru hacim IP20, banyo/mutfak sıva üstü IP44+, dış ortam IP65.',
  },
  {
    ch: 1, t: 'Priz, anahtar ve armatürler', view: 'mutfak', hi: ['outlets'],
    b: 'Her linye, üzerindeki prizleri ve armatürleri bir hat boyunca besler. Prizler 16 A\'dir; mutfak tezgâhı, çamaşır ve bulaşık makinesi, klima gibi yüksek güçlü cihazlar ayrı linyelerle beslenir. Anahtarlar fazı keser, nötrü değil. Islak hacimde (banyo) prizler uygun IP sınıfında olmalı ve devre 30 mA KAR ile korunmalıdır.',
    tip: 'Bir prize birden çok yüksek güçlü cihaz bağlamayın; hepsinin gücü toplanır.',
  },
  {
    ch: 1, t: 'Topraklama ve eş potansiyel', view: 'toprak', hi: ['earth'],
    b: 'Sarı-yeşil koruma iletkeni prizlerin ve metal gövdelerin toprak hattını panodaki PE barasından toprak çubuğuna taşır. Arıza olduğunda akım güvenli yoldan akar ve koruma cihazı atar. TN-C-S sistemde nötr ve PE panoda ayrılır; TT sistemde her tüketicinin kendi toprak elektrodu olur. Banyo ve mutfakta ana eş potansiyel bağlantısı yapılır.',
    tip: 'Topraklama direnci ölçülür. Şart: Ra × IΔn ≤ 50 V (30 mA için Ra ≤ 1667 Ω). Geçerli yönetmelik sınırlarını kontrol edin.',
  },
  // 3 · Gerilim, faz ve RMS
  {
    ch: 2, t: 'Vrms nedir? Neden 230 V?', view: 'sayac', hi: ['meter'],
    b: 'Şebeke gerilimi 50 Hz sinüzoidal bir dalgadır: v(t) = V_tepe·sin(ωt). Ölçü aletinin gösterdiği 230 V etkin (RMS) değerdir: V_rms = V_tepe / √2. Buna göre tepe değeri 230·√2 ≈ 325 V, tepeden tepeye ≈ 650 V\'tur. RMS, aynı dirençte aynı ısıyı veren DC gerilimine eşdeğerdir (P = V_rms²/R); bu yüzden akım ve güç hesapları RMS değerlerle yapılır.',
    tip: '220 V eski standarttır; Türkiye\'de günümüzde 230/400 V kullanılır. Bazı ülkelerde 240 V (ör. Birleşik Krallık) nominaldir; ±%10 tolerans bandı bu farkı kapsar.',
  },
  {
    ch: 2, t: 'Neden 230 V faz–nötr, 400 V faz–faz?', view: 'sanayi', hi: ['motor'],
    b: 'Dağıtım trafosunun AG sargısı yıldız bağlıdır; her sargı faz ile nötr arasında 230 V üretir. Fazlar arasındaki 120°\'lik açı farkı yüzünden iki faz arasındaki gerilim faz geriliminin √3 katıdır: U_hat = √3·U_faz = √3·230 ≈ 398 ≈ 400 V. Eski 220 V şebekede bu değer 220·√3 ≈ 381 ≈ 380 V idi; "380 V" adı buradan kalma alışkanlıktır. Üç faz aynı kesitle daha fazla güç taşır: P = √3·U_hat·I·cosφ; üç fazlı motor döner alan üretir.',
    tip: 'Binaya üç faz + nötr + PE (beş iletken) gelir. Fazlar dengelenmezse nötrden akım akar ve faz gerilimleri kayar.',
  },
  {
    ch: 2, t: 'Tek faz mı, üç faz mı? (Monofaze / Trifaze)', view: 'sanayiPano', hi: ['sPanoInner'],
    b: 'Tek faz (monofaze): 230 V, faz + nötr + PE; aydınlatma, priz ve küçük cihazlar içindir. Üç faz (trifaze): fazlar arası 400 V; motorlar, asansör, büyük klima ve sanayi yükleri içindir. Aynı güç için üç fazlı akım tek fazlının yaklaşık üçte biridir: I_1f = P/(U_faz·cosφ), I_3f = P/(√3·U_hat·cosφ). Paneldeki "Gerilim, faz ve RMS" bölümünde iki durumu karşılaştırabilirsiniz.',
    tip: 'Motor gibi dengeli üç fazlı yüklerde nötr gerekmez; priz ve aydınlatma gibi tek fazlı yükler için nötr çekilir.',
  },
  // 4 · Tesisat tipleri
  {
    ch: 3, t: 'Müstakil ev tesisatı', view: 'genel', hi: ['service', 'meter', 'panel'],
    b: 'Havai servis hattı → sayaç → ana şalter → KAR → sigortalar → linyeler. Ev kendi toprak çubuğuna sahiptir (TT) ya da TN-C-S ile beslenir. Yük genelde tek fazlıdır; 7–10 kW abonelik tipiktir. Ayrı binalarda servis girişi ve topraklama noktası binaya aittir.',
    tip: 'Bahçe, garaj gibi eklentiler ayrı linye ve uygun kesitle beslenir.',
  },
  {
    ch: 3, t: 'Apartman: bina girişi ve sayaç panosu', view: 'apartmanSayac', hi: ['apartman'],
    b: 'Binaya gelen servis kablosu önce bina giriş panosuna (ana kesici + SPD) ve sayaç panosuna girer. Her daire kendi sayacına sahiptir; ortak aydınlatma, asansör ve hidrofor ayrı sayaç ve panodan beslenir. Bina üç fazlı gelir, daireler çoğunlukla tek fazlıdır. Sayaç panosu merdiven boşluğu veya giriş katında, erişilebilir bir noktada olur.',
    tip: 'Sayaç ve öncesi dağıtım şirketinin; sonrası bina yönetiminin sorumluluğundadır.',
  },
  {
    ch: 3, t: 'Kolon hattı ve tali pano', view: 'apartmanPano', hi: ['taliPano'],
    b: 'Kolon hattı, binanın düşey besleme kablosudur: merdivenden ya da şafttan yukarı çıkar ve her katın tali panosunu besler (ör. 5×16 mm² NYY). Dairenin tali panosunda ana şalter (2P), 30 mA KAR ve linye sigortaları bulunur; böylece arıza yalnızca o daireyi etkiler.',
    tip: 'Kolon hattı kesiti daire sayısına ve toplam yüke göre seçilir; uzun kolonlarda gerilim düşümü kontrol edilir.',
  },
  {
    ch: 3, t: 'Sanayi tesisi: OG hücre, trafo, ana pano', view: 'sanayi', hi: ['sanayi'],
    b: 'Sanayi tesisinde enerji OG hücreden (34,5 kV) girer; kesici ve koruma röleleriyle trafoyu korur. Dağıtım trafosu (ör. 1000 kVA, 34,5/0,4 kV, Dyn11) gerilimi 400 V\'a indirir. Ana dağıtım panosunda TMŞ (molded case kesici), bakır bara sistemi, kompanzasyon kademeleri ve motor feeder\'ları bulunur. Yüksek kısa devre akımları nedeniyle koordinasyon ve seçicilik hayati önemdedir.',
    tip: 'OG ve trafo işletmesi yetkili elektrik personelinin sorumluluğundadır; topraklama ve kilitleme prosedürleri uygulanır.',
  },
  {
    ch: 3, t: 'Sanayi panosu: TMŞ, bara ve kompanzasyon', view: 'sanayiPano', hi: ['sPanoInner'],
    b: 'TMŞ (MCCB) yüksek akımlı giriş ve çıkışları keser; manyetik açma ayarı kısa devre korumasını ayarlamayı sağlar. Bakır baralar (L1, L2, L3, N, PE) yükü panonun boyunca dağıtır. Endüktif yüklerin (motorlar) düşürdüğü cosφ\'yi düzeltmek için kondansatör kademeleri kontaktörlerle devreye alınır; harmonik varsa %7 detuned reaktör kullanılır. EPDK, endüktif reaktif oranın %20\'yi aşmamasını ister.',
    tip: 'Kompanzasyon kontaktörleri hızlı açıp kapatmaya uygun (kondansatör kontaktörü) olmalı ve deşarj dirençleriyle korunmalıdır.',
  },
  {
    ch: 3, t: 'Üç fazlı motor ve yolverme', view: 'sanayiMotor', hi: ['motor'],
    b: 'Üç fazlı asenkron motor 400 V\'ta döner manyetik alanla çalışır; akımı I = P / (√3·U·cosφ·η) formülüyle bulunur (ör. 15 kW, cosφ 0,85, η 0,9 → ≈ 28 A). Küçük motorlar doğrudan yoldan (DOL), orta güçlüler yıldız-üçgen, büyükler ve hız kontrolü gerektirenler sürücüyle (VFD) kalkış yapar. Kontaktör akımı keser, termik röle aşırı yükten korur.',
    tip: 'Motor kalkış akımı anma akımının 5–8 katı olabilir; sigorta ve iletken seçiminde bu dikkate alınır.',
  },
  // 5 · Hesap ve seçicilik
  {
    ch: 4, t: 'Hesap: kesit, gerilim düşümü, açma', view: 'pano', hi: ['mcb', 'cables'],
    b: 'Aşağıdaki "Değerlerle oyna" bölümünden devre seçip yük gücü, kablo uzunluğu, kesit, eğri ve ortam sıcaklığıyla oynayın. Üç koşul birlikte sağlanmalıdır: akım taşıma (Ib ≤ In ≤ Iz), gerilim düşümü (aydınlatma %3, priz %5 sınırı) ve arıza anında otomatik açma (Ik ≥ Ia, yani Zs ≤ U0/Ia).',
    tip: 'Kesit büyüdükçe Iz artar, gerilim düşümü azalır; eğri C\'den D\'ye geçmek açma akımını yükseltir ve Zs şartını zorlaştırır.',
  },
  {
    ch: 4, t: 'Seçicilik (koordinasyon)', view: 'pano', hi: ['main', 'kar', 'mcb'],
    b: 'Arıza yalnızca ilgili linyenin sigortasını atmalı; ana şalter ve KAR açmamalıdır. Bunun için üst kademe anma akımı alt kademeden yeterince büyük seçilir (ör. 40 A ana şalter, 16 A MCB) ve 300 mA S tipi ana KAR, 30 mA daire KAR\'ının üstünde kullanılır. Kısa devrede manyetik açma eğrileri ve I²t değerleri karşılaştırılır.',
    tip: 'Tam seçicilik her zaman mümkün olmayabilir; kritik tesislerde üretici seçicilik tabloları ve röle koordinasyon eğrileri kullanılır.',
  },
];

export const MAT_CATS = ['Tümü', 'Kablo & Boru', 'Koruma', 'Pano', 'Son nokta', 'Topraklama', 'Dağıtım'];

export const MATERIALS = [
  {
    id: 'nya', cat: 'Kablo & Boru', name: 'NYA kablo (tek damar)', spec: '450/750 V PVC izoleli, boru içinde',
    desc: 'Sıva altı borularda tek damar olarak çekilir. Renk kodu iletkenin görevini belirtir: kahverengi/siyah/gri faz, açık mavi nötr, sarı-yeşil PE.',
    view: 'genel', pick: (R) => [R.parts['cables-c1']],
  },
  {
    id: 'nyy', cat: 'Kablo & Boru', name: 'NYY kablo (çok damarlı)', spec: '0,6/1 kV, PVC kılıflı güç kablosu',
    desc: 'Kolon hattı, servis ve pano beslemelerinde kullanılır. Beş damara kadar (3 faz + nötr + PE) üretilir; toprakta, kanalda ve açık havada döşenebilir.',
    view: 'apartmanKolon', pick: (R) => [R.ref.riser],
  },
  {
    id: 'boru', cat: 'Kablo & Boru', name: 'Boru ve kablo kanalı', spec: 'PVC spiral boru, sert PVC boru, sac/plastik kanal',
    desc: 'Kabloyu mekanik darbeden ve nemden korur, sonradan kablo çekmeyi kolaylaştırır. Kanalın %40\'ından fazlası kablo ile doldurulmaz.',
    view: 'buat', pick: (R) => [R.parts['cables-c1']],
  },
  {
    id: 'buat', cat: 'Kablo & Boru', name: 'Buat (bağlantı kutusu)', spec: 'Sıva altı 86×86 / 100×100, sıva üstü IP54–IP65',
    desc: 'Dallanma ve ek noktalarında kabloları klemensle birleştirir. Kapaklı ve erişilebilir olmalıdır; gömülüp kapatılan ek noktaları bakım açısından sakıncalıdır.',
    view: 'buat', pick: (R) => [R.parts.buat.children[0], R.parts.buat.children[5], R.parts.buat.children[10], R.parts.buat.children[15]],
  },
  {
    id: 'klemens', cat: 'Kablo & Boru', name: 'Klemens', spec: 'Vidalı veya yaylı (Wago), 2,5–6 mm²',
    desc: 'Buat ve pano içinde iletkenleri güvenli biçimde birleştirir. Gevşek klemens ısınma ve ark kaynağıdır; torkla sıkılır.',
    view: 'buat', pick: (R) => [R.parts.buat.children[2], R.parts.buat.children[3], R.parts.buat.children[4]],
  },
  {
    id: 'ana', cat: 'Pano', name: 'Ana şalter (giriş kesici)', spec: '2P 40 A (tek faz) / 4P (üç faz)',
    desc: 'Tesisatın tümünü tek hamlede ayırır. Anma akımı abonelik gücüne ve besleme kablosuna uygun, KAR akımından küçük olmamalıdır.',
    view: 'pano', pick: (R) => [R.parts.main],
  },
  {
    id: 'kar', cat: 'Koruma', name: 'Kaçak akım rölesi (KAR)', spec: '30 mA, Tip A, 40 A; ana KAR 300 mA S tipi',
    desc: 'Faz ve nötr akımlarının farkını izler; toprağa kaçan akımda milisaniyeler içinde açar. 30 mA insan, 300 mA yangın korumasıdır; aşırı yüke karşı korumaz.',
    view: 'pano', pick: (R) => [R.parts.kar],
  },
  {
    id: 'mcb', cat: 'Koruma', name: 'Otomatik sigorta (MCB)', spec: 'B / C / D eğri, 6–32 A, 6 kA',
    desc: 'Aşırı yükte bimetal, kısa devrede manyetik olarak atar. Sigorta kabloyu korur: Ib ≤ In ≤ Iz. B eğrisi 3–5, C 5–10, D 10–20 katında manyetik açar.',
    view: 'pano', pick: (R) => [R.parts.mcb.children[1]],
  },
  {
    id: 'afdd', cat: 'Koruma', name: 'AFDD (ark arıza algılama)', spec: 'IEC 62606, 1P+N, 16–40 A',
    desc: 'Gevşek bağlantı ya da hasarlı izolasyondan doğan arkın yüksek frekanslı gürültüsünü tanır ve devreyi kısa sürede açar. Yangın riskine karşı sigorta ve KAR\'ı tamamlar.',
    view: 'pano', pick: (R) => [R.ref.afdd],
  },
  {
    id: 'spd', cat: 'Koruma', name: 'SPD (parafudr)', spec: 'Tip 2, 8/20 µs, In 20 kA',
    desc: 'Yıldırım ve şebeke anahtarlama darbelerini toprağa boşaltır. Tip 1 ana girişte, Tip 2 tali panoda, Tip 3 prizde kullanılır; önünde yedek sigorta bulunur.',
    view: 'pano', pick: (R) => [R.parts.spd],
  },
  {
    id: 'smoke', cat: 'Koruma', name: 'Duman dedektörü', spec: 'Fotoelektrik, 9 V pil / 230 V, sesli uyarı',
    desc: 'Dumanı erken algılayıp sesli ve ışıklı alarm verir; yangın korumasının ilk halkasıdır. Tavan ortasına, hava akımından uzak monte edilir.',
    view: 'yangin', pick: (R) => [R.ref.smoke],
  },
  {
    id: 'meter', cat: 'Dağıtım', name: 'Sayaç', spec: '1 fazlı / 3 fazlı, doğrudan veya CT\'li',
    desc: 'Tüketilen aktif enerjiyi kWh cinsinden ölçer. Sayaç ve öncesi dağıtım şirketinin sorumluluğundadır; plombası kırılmaz.',
    view: 'sayac', pick: (R) => [R.parts.meter],
  },
  {
    id: 'trafo', cat: 'Dağıtım', name: 'Dağıtım trafosu', spec: '34,5/0,4 kV, Dyn11, 400 kVA (mahalle) / 1000 kVA (sanayi)',
    desc: 'Yüksek gerilimi 400/230 V alçak gerilime indirir: Narlı tipi betonarme köşkte (mahalle, 400 kVA) ya da metal kapaklı köşkte (sanayi, 1000 kVA). AG sargısı yıldız bağlıdır; nötr buradan çıkar. OG kabloları çatıdaki porselen buşinglere, AG kabloları direklere bağlanır.',
    view: 'trafo', pick: (R) => [R.parts.trafo],
  },
  {
    id: 'og', cat: 'Dağıtım', name: 'OG hücre', spec: '34,5 kV, kesici veya yük ayırıcı + sigortalı',
    desc: 'Orta gerilim girişinin kesildiği ve trafonun korunduğu metal kaplı hücredir. Gerilim varlığı göstergesi, topraklama ayırıcısı ve röleleri barındırır.',
    view: 'sanayi', pick: (R) => [R.parts.sHucre],
  },
  {
    id: 'mccb', cat: 'Pano', name: 'TMŞ (MCCB)', spec: '4P 250 A, ayarlanabilir manyetik açma',
    desc: 'Yüksek akımlı giriş ve çıkışları keser. Termik ayar aşırı yükü, manyetik ayar kısa devre korumasını ayarlar; motor ve trafo gibi yüksek kalkış akımlı yüklerde tercih edilir.',
    view: 'sanayiPano', pick: (R) => [R.ref.sMccb],
  },
  {
    id: 'bara', cat: 'Pano', name: 'Bara sistemi', spec: 'Bakır bara 40×10 mm, 1600 A',
    desc: 'L1, L2, L3, N ve PE baraları yükü panonun boyunca dağıtır. Kesit, toplam akıma ve kısa devre kuvvetlerine göre seçilir; izolatörlerle taşınır.',
    view: 'sanayiPano', pick: (R) => [R.parts.sBus],
  },
  {
    id: 'komp', cat: 'Pano', name: 'Kompanzasyon', spec: 'Kondansatör + kondansatör kontaktörü, %7 detuned reaktör',
    desc: 'Endüktif yüklerin düşürdüğü güç faktörünü düzeltir; akımı ve kayıpları azaltır. EPDK endüktif reaktif oranın %20\'yi aşmamasını ister.',
    view: 'sanayiPano', pick: (R) => [R.parts.sKomp],
  },
  {
    id: 'motor', cat: 'Son nokta', name: 'Asenkron motor', spec: '15 kW, 400 V, 3 faz, IE3',
    desc: 'Üç fazlı döner alanla çalışır; akımı I = P/(√3·U·cosφ·η) ile bulunur. Kontaktör + termik röle veya sürücü (VFD) ile kumanda edilir.',
    view: 'sanayiMotor', pick: (R) => [R.parts.motor],
  },
  {
    id: 'earth', cat: 'Topraklama', name: 'Toprak çubuğu ve PE barası', spec: 'Bakır kaplı çelik çubuk 16 mm; bakır PE barası',
    desc: 'PE barası koruma iletkenlerini toplar, toprak çubuğu (veya toprak elektrodu) şebekeye bağlar. Ra × IΔn ≤ 50 V koşulu aranır.',
    view: 'toprak', pick: (R) => [R.parts.earth],
  },
  {
    id: 'priz', cat: 'Son nokta', name: 'Priz (topraklı)', spec: '16 A, 250 V, topraklı (Schuko)',
    desc: 'Cihazı faz, nötr ve PE üzerinden bağlar. Mutfak, klima, çamaşır makinesi gibi yükler ayrı linyeden beslenir; banyoda uygun IP sınıfı gerekir.',
    view: 'mutfak', pick: (R) => [R.parts['outlets-c2'].children[0]],
  },
  {
    id: 'lamp', cat: 'Son nokta', name: 'Anahtar ve armatür', spec: '10 A anahtar, LED armatür',
    desc: 'Anahtar fazı keser; armatür tavan buatından beslenir. Aydınlatma linyesi 1,5 mm² ve B eğrisi 10 A sigortayla korunur.',
    view: 'genel', pick: (R) => [R.parts['outlets-c1']],
  },
];
