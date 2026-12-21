/** YG hücresi, topraklama ağı ve röle koordinasyonu rehberi (Seviye 7): dersler, parça açıklamaları ve canlı hesaplar. */

export const LESSONS = [
  {
    k: 'hucre', g: 'Hücre', t: 'YG Hücresi ve Bara Sistemi', real: 'Metal-clad hücre kesiti: bara, kesici ve kablo bölmeleri',
    cam: { pos: [10, 7, 14], tgt: [0, 2.1, 0] }, calc: 'hucre',
    p: [
      'Orta gerilim hücresi tek bir metal gövde içinde bölmelerden oluşur: üstte bara bölmesi, ortada kesici ve ölçü transformatörleri, en altta kablo ve topraklama bölmesi. Bölmeler arası metal ekranlar arıza arkını sınırlar, bakım sırasında çalışanı korur.',
      'Bara üç faz bakır ya da alüminyumdan oluşur; anma kısa devre akımı (Icc) ve termik dayanımı (Ith) etiketinde yazar. Kesici, arıza akımını ark söndürerek keser; ayırıcı yalnızca yüksüz konum değiştirir, yük akımı kesmez.',
      '$$I_{cc} \\le I_{kesme}, \\qquad I_{th} \\text{ süresi boyunca } I^2 t \\text{ sınırlı}$$',
      'Hücre seçiminde ilk soru baradaki kısa devre gücüdür: trafo gücü ve şebeke empedansı bu akımı belirler, kesici etiketi de bunu aşmalıdır.',
    ],
    use: 'Trafo merkezleri, hastane ve fabrika OG dağıtımı, ring şebekeler (RMU) ve tüm metal-clad YG panoları.',
  },
  {
    k: 'kilitleme', g: 'Hücre', t: 'Kilitleme ve Bakım Güvenliği', real: 'Kesici-ayırıcı-toprak anahtarı sırası kilitlerle zorlanır',
    cam: { pos: [9, 6, 13], tgt: [0, 2, 0] }, calc: 'kilitleme',
    p: [
      'En tehlikeli hata, enerjili bara varken topraklama anahtarını kapatmaktır. Bu mekanik ve elektriksel kilitlerle engellenir: kesici açık olmadan ayırıcı hareket etmez, ayırıcı açık olmadan toprak anahtarı kapanmaz, toprak kapalıysa kapak açılmaz.',
      'Bakım sırası beş güvenlik kuralıdır: ayır, kilitle/etiketle, gerilim yokluğunu ölç, toprağa ve kısa devre et, çevreyi koru. Kilit, insanın sırayı unutsa bile makinenin izin vermemesidir.',
      'Panelde konumları değiştirin: aykırı kombinasyonlar tehlikeli/durum satırlarında işaretlenir.',
    ],
    use: 'Her YG hücre bakımında ve manevrasında zorunlu disiplin. Aynı mantık şalt sahası kilitleme şemalarına da uygulanır.',
  },
  {
    k: 'izgara', g: 'Topraklama Ağı', t: 'Topraklama Izgarası', real: 'İletken ağı ve düşey çubuklarla geniş tabanlı elektrot',
    cam: { pos: [17, 13, 19], tgt: [0, 0, 0.5] }, calc: 'izgara',
    p: [
      'Büyük tesislerde tek çubuk yerine gömülü iletken ızgarası kullanılır. Izgara alanı büyüdükçe direnç düşer, yüzey potansiyel farkları düzleşir; köşe ve çevre çubukları akımı toprağa yayar.',
      'Direnç esas olarak toplam gömülü iletken boyuna ve alanın köşe yarıçapına bağlıdır (Sverak yaklaşımı). Göz aralığı küçüldükçe iletken boyu artar ama temas gerilimi kontrolü esas belirleyicidir.',
      '$$R_g \\approx \\rho\\left(\\frac{1}{L_T} + \\frac{1}{\\sqrt{5A}}\\right)$$',
      'Burada $L_T$ toplam iletken boyu, $A$ ızgara alanıdır. Hesap ön değerlendirmedir; kesin değer ölçümle doğrulanır.',
    ],
    use: 'YG trafo merkezleri, şalt sahaları, enerji santralleri ve büyük endüstriyel sahalar.',
  },
  {
    k: 'adim', g: 'Topraklama Ağı', t: 'Adım ve Dokunma Gerilimi', real: 'Yüzey tabakası ve ızgara gözleri farkı sınırlar',
    cam: { pos: [16, 11, 18], tgt: [0.5, 0.4, 0.5] }, calc: 'adim',
    p: [
      'Izgara potansiyeli arıza akımında yükselir (GPR). Kişiyi koruyan, bu potansiyelin tamamı değil göz içindeki farklardır: dokunma gerilimi el ile ayak arasındaki, adım gerilimi iki ayak arasındaki farktır.',
      'Çakıl gibi yüksek özdirençli yüzey tabakası ayak temas direncini büyütür; izin verilen gerilim $E_{izin} = (1000 + 1{,}5\\,\\rho_s)\\,0{,}116/\\sqrt{t_s}$ formülüyle süreye bağlı küçülür.',
      'Göz aralığını küçültmek mesh gerilimini azaltır; topraklama ızgarası bu yüzden yalnızca direnç için değil, potansiyel denetimi için de tasarlanır.',
    ],
    use: 'Şalt sahası çitleri, trafo merkezleri ve yıldırım topraklamasında çevre güvenliği.',
  },
  {
    k: 'role', g: 'Koruma', t: 'Aşırı Akım Rölesi (50/51)', real: 'Akım transformatörü ve IEC ters zaman eğrisi',
    cam: { pos: [9, 6.5, 13], tgt: [0, 1.9, 0] }, calc: 'role',
    p: [
      'Sayısal röle, CT sekonderinden akımı okur. 50 fonksiyonu anlık aşırı akımdır; 51 fonksiyonu IEC ters zaman eğrisini uygular: akım büyüdükçe açma süresi kısalır.',
      '$$t = TMS \\cdot \\dfrac{0{,}14}{M^{0{,}02}-1}, \\qquad M = \\dfrac{I}{I_p}$$',
      'Eşik akımı $I_p$, yük akımının üzerinde (genelde 1,2–1,5 katı) seçilir ki motor kalkışı ve normal yükler röleyi çalıştırmasın. TMS zaman çarpanıdır; küçük TMS hızlı, büyük TMS sabırlı demektir.',
    ],
    use: 'Her OG/AG besleme çıkışında; motorlar, trafolar ve hatlar ayrı ayarlarla korunur.',
  },
  {
    k: 'koordinasyon', g: 'Koruma', t: 'Röle Koordinasyonu ve Seçicilik', real: 'Arızaya en yakın kesici açmalı, üsttekiler beklemeli',
    calc: 'koordinasyon', cam: { pos: [13, 8, 16], tgt: [0.5, 1.8, 0] },
    p: [
      'Seçicilik şu demektir: hat sonunda arıza olursa yalnızca o çıkışın kesicisi açmalı, ana kesici beklemelidir. İki rölenin eğrileri arasında her arıza akımında zaman payı (genelde en az 0,3 sn) bırakılır.',
      'Akım büyüdükçe eğriler birbirine yaklaşır; bu yüzden koordinasyon en büyük arıza akımında da kontrol edilir. Pay yetersizse üst rölenin TMS değeri ya da eşiği yeniden ayarlanır.',
      'Panelde iki rölenin ayarlarını değiştirin: fark 0,3 sn altına inerse seçicilik kaybolur ve üst kesici de açabilir.',
    ],
    use: 'Trafo merkezlerinden motor panosuna kadar her kademeli dağıtımda ayar hesaplarının temelidir.',
  },
  {
    k: 'senaryo', g: 'Uygulama', t: 'Arıza Senaryosu: Kim Önce Açmalı?', real: 'Hat sonu arızası ile barada arıza aynı değildir',
    cam: { pos: [14, 9, 17], tgt: [0.5, 1.8, 0] }, calc: 'senaryo',
    p: [
      'Hat sonundaki arızada akım küçük, röle zamanları uzundur; sıralama üstteki rölenin gecikmesiyle korunur. Barada (hücre içinde) arıza olursa akım çok büyür, en yakın koruma ani açar; yine de üst kademe bu sürede açmamalıdır.',
      'İki konumda da zaman payı korunuyorsa tesis seçicidir: kullanıcı farkında bile olmadan arızalı çıkış devre dışı kalır. Pay yoksa tüm tesis durur, arıza arama süresi uzar.',
      'Panelde arıza konumunu değiştirip iki rölenin (giriş ve çıkış) sürelerini karşılaştırın.',
    ],
    use: 'Kesintisizliğin kritik olduğu hastane, veri merkezi ve proses tesislerinde ayar doğrulamasının özeti.',
  },
];

export const PARTS = {
  bara: { t: 'Ana Bara', b: 'Üç faz bakır/alüminyum bara. Kısa devre dayanımı ve termik limiti hücre etiketinde yazar; arıza akımı buradan beslenir.' },
  kesici: { t: 'Kesici', b: 'Yük ve arıza akımını kesebilen anahtarlama elemanı. Vakum ya da SF6 ark söndürme kullanır; konum göstergesi ve yay mekanizması vardır.' },
  ayirici: { t: 'Ayırıcı', b: 'Yüksüz konum değiştiren görünür kontak. Kesici açıkken devreyi gözle ayrılmış hâle getirir; yük altında çekilmez.' },
  toprakAnahtar: { t: 'Topraklama Anahtarı', b: 'Kabloyu toprağa bağlayan bıçak. Yalnız kesici ve ayırıcı açıkken kapanabilir; bakım güvenliği bu kilide dayanır.' },
  akimTrafosu: { t: 'Akım Trafosu (CT)', b: 'Bara akımını 5 A ya da 1 A sekondere oranlar. Röle ve sayaçlar buradan beslenir; sekonderi asla açık bırakılmaz.' },
  kablo: { t: 'Kablo Bölmesi', b: 'Çıkış kablosunun girdiği bölme. Topraklama anahtarı bu kabloyu toprağa bağlar; kapak kilidi yanlış sırayı engeller.' },
  hucre: { t: 'Hücre Gövdesi', b: 'Metal bölmeler arkı ve hatayı sınırlar. Kapak yalnız toprak anahtarı kapalıyken açılır.' },
  izgara: { t: 'Topraklama Izgarası', b: 'Gömülü bakır ızgara. Alanı ve iletken boyu direnci, göz aralığı potansiyel farklarını belirler.' },
  cubuklar: { t: 'Köşe Çubukları', b: 'Izgara köşelerine çakılan düşey çubuklar akımı derin katmanlara yayar; paralel grup direnci düşürür.' },
  yuzey: { t: 'Yüzey Tabakası', b: 'Çakıl gibi yüksek özdirençli tabaka adım geriliminde ayak direncini büyütür, izin verilen sınırı yükseltir.' },
  role: { t: 'Koruma Rölesi', b: 'CT akımını okur, 50/51 eğrisiyle süreyi hesaplar. Ayarları (eşik ve TMS) koordinasyon hesabının girdisidir.' },
  trafo: { t: 'Kaynak Trafo', b: 'Barayı besleyen güç trafosu. Kısa devre akımı trafo gücü ve empedansından gelir.' },
  yuk: { t: 'Yük / Motor Çıkışı', b: 'Arıza akımının aktığı çıkış hattı. En yakın kesicinin önce açması seçiciliğin tanımıdır.' },
};

const fmtr = (d) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: d });
export const fmt = (v, d = 1) => fmtr(d).format(v);

export const VIEWS = Object.fromEntries(LESSONS.map((l) => [l.k, l.cam]));

/** Hücre bara kısa devre kontrolü */
export function breakerCheck({ Isc = 25, rating = 31.5 }) {
  return { ok: Isc <= rating, margin: rating > 0 ? rating / Isc : 0 };
}

/** Kilitleme mantığı: konum kombinasyonundan durum üretir */
export function interlock({ cb = 'acik', iso = 'acik', earth = 'kapali', door = 'kapali' }) {
  const energized = cb === 'kapali';
  const earthed = earth === 'kapali';
  return {
    energized, earthed,
    danger: energized && earthed,
    doorRisk: door === 'acik' && energized,
    safe: !energized && iso === 'acik' && earthed && door === 'kapali',
  };
}

/** Sverak yaklaşımı (basitleştirilmiş) + paralel köşe çubukları */
export function gridResistance({ rho = 200, L = 40, W = 30, spacing = 5, nRod = 8, Lrod = 3 }) {
  const nx = Math.max(1, Math.ceil(L / spacing)), nz = Math.max(1, Math.ceil(W / spacing));
  const LT = (nx + 1) * W + (nz + 1) * L, A = L * W;
  const Rg = rho * (1 / LT + 1 / Math.sqrt(5 * A));
  const d = 0.016;
  const Rrod = (rho / (2 * Math.PI * Lrod)) * (Math.log((8 * Lrod) / d) - 1);
  const R = 1 / (1 / Rg + (nRod * 0.7) / Rrod);
  return { nx, nz, LT, A, Rg, Rrod, R };
}

/** IEEE 80 izin verilen adım/dokunma gerilimleri (50 kg vücut, Cs=1 yaklaşık) */
export function allowable({ rhoS = 3000, ts = 0.5 }) {
  const k = 0.116 / Math.sqrt(Math.max(0.01, ts));
  return { touch: (1000 + 1.5 * rhoS) * k, step: (1000 + 6 * rhoS) * k };
}

/** IEC standart ters zaman: t = TMS * 0.14 / (M^0.02 - 1) */
export function idt({ I, Ip, TMS }) {
  const M = I / Math.max(1, Ip);
  if (M <= 1) return Infinity;
  return (TMS * 0.14) / (Math.pow(M, 0.02) - 1);
}

/** İki röle koordinasyonu: aynı arıza akımında zaman payı */
export function coordination({ I, IpD, TMSd, IpU, TMSu }) {
  const td = idt({ I, Ip: IpD, TMS: TMSd }), tu = idt({ I, Ip: IpU, TMS: TMSu });
  const margin = tu - td;
  return { td, tu, margin, ok: Number.isFinite(td) && margin >= 0.3 };
}
