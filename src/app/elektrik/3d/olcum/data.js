/** Topraklama ölçümü (Wenner, düşüm yöntemi, döngü empedansı) ve RCD testleri rehberi. */

export const LESSONS = [
  {
    k: 'wenner', g: 'Toprak Ölçümü', t: 'Wenner Dört Uç Yöntemi', real: 'Eşit aralıklı dört çubukla toprak özdirenci',
    cam: { pos: [16, 11, 19], tgt: [0, 0.5, 0] }, under: true, calc: 'wenner',
    p: [
      'Toprak özdirenci, elektrot direncinden bağımsız olarak toprağın kendi özelliğidir. Wenner dizisinde dört çubuk eşit $a$ aralığıyla düz bir hatta çakılır.',
      '$$\\rho = 2\\pi a R$$',
      'Dıştaki iki çubuk test akımını gönderir, içteki ikisi gerilim düşümünü ölçer. Ölçülen $\\rho$, yaklaşık $a$ derinliğine kadarki ortalama toprağı temsil eder; aralık büyüdükçe daha derin katmanlar ölçülür.',
      'Toprak özdirenci nem, tuzluluk ve sıcaklıkla mevsimden mevsime değişir. Tek bir ölçüm yıl boyu değeri garanti etmez; kritik tesislerde farklı mevsimlerde tekrar edilir.',
    ],
    use: 'Topraklama projesinin ilk adımı: elektrot tipini, boyunu ve sayısını belirlemek için toprak özdirenci ölçülür.',
  },
  {
    k: 'dusum', g: 'Toprak Ölçümü', t: 'Düşüm (Fall-of-Potential) Yöntemi', real: 'Gerilim çubuğu %62 konumunda en kararlı okuma',
    cam: { pos: [18, 11, 20], tgt: [0.5, 0.5, 0] }, under: true, calc: 'dusum',
    p: [
      'Topraklama elektrodunun direncini ölçmek için elektroddan yeterince uzağa bir akım çubuğu, araya da bir gerilim çubuğu yerleştirilir. Cihaz akım gönderir, gerilim çubuğundaki düşümü okur.',
      'Gerilim çubuğu elektroda yakınken okuma yüksek, akım çubuğuna yakınken düşüktür. İkisi arasındaki düz bölge, gerçek topraklama direncidir; standart konum elektrottan uzaklığın yaklaşık %62’sidir.',
      'Elektrot çevresinde gerilim çubuğu düz bölgede değilse ölçüm hatalıdır. Bu yüzden akım çubuğu genelde elektrot boyunun birkaç katı uzağa çakılır ve okumanın düz bölgeye oturduğu grafikte kontrol edilir.',
    ],
    use: 'Çubuk, halka ve temel elektrotlarının direncini ölçerken; klemens açılarak yıldırım topraklaması ayrı ölçülür.',
  },
  {
    k: 'dongu', g: 'Tesisat Ölçümü', t: 'Döngü Empedansı ($Z_s$)', real: 'Prizden faz–PE arıza çevriminin ölçümü',
    cam: { pos: [9, 6.5, 12], tgt: [0, 1.9, 0] }, calc: 'dongu',
    p: [
      'Döngü empedansı $Z_s$, bir arıza anında fazdan toprağa akan akımın karşılaştığı toplam empedanstır: besleme empedansı $Z_e$ ile faz ve koruma iletkenlerinin direnci $R_1 + R_2$.',
      '$$Z_s = Z_e + R_1 + R_2, \\qquad I_F = \\dfrac{U_0}{Z_s}$$',
      'Ölçüm prizde ya da pano çıkışında özel bir test cihazıyla yapılır. Cihaz kısa bir süre için faz ile PE arasına yük bağlar ve gerilim düşümünden empedansı hesaplar; bu sırada KAR açmamalıdır.',
      'Amaç, garanti açma akımının sağlandığını görmektir: $Z_s \\le U_0 / I_a$. Sağlanmıyorsa iletken kesiti büyütülür, hat kısaltılır ya da kaçak akım rölesine dayanılır.',
    ],
    use: 'Her uç devresinin tesliminde ve periyodik kontrolde; sigorta seçiminin doğru çalıştığını kanıtlar.',
  },
  {
    k: 'rcd', g: 'Koruma Testi', t: 'RCD (KAR) Testleri', real: 'Yarım, bir ve beş kat akımda açma davranışı',
    cam: { pos: [10, 6.5, 13], tgt: [0, 2, 0] }, calc: 'rcd',
    p: [
      'Kaçak akım rölesinin üç temel testi vardır: anma akımının yarısı ($0{,}5\\,I_{\\Delta n}$) açmamalı, anma akımında ($I_{\\Delta n}$) 300 ms içinde açmalı, beş katında ($5\\,I_{\\Delta n}$) 40 ms içinde açmalıdır.',
      'Test cihazı prizden faz–PE arasına ayarlanabilir bir kaçak akım enjekte eder ve rölenin açma süresini milisaniye cinsinden ölçer. Ayrıca röle üzerindeki T düğmesiyle mekanik test yapılır; bu test devre akımını ölçmez.',
      '30 mA rölede 0,5 kat sınırı 15 mA’dir. Normal tesisat sızıntısı bu değerin altında kalmalıdır; aksi hâlde röle rastgele açabilir ya da hassasiyetini kaybetmiş olabilir.',
    ],
    use: 'Konut, ofis, şantiye ve ıslak hacim panolarının periyodik kontrolünde; her ay T düğmesi, yılda bir cihazla test önerilir.',
  },
  {
    k: 'rapor', g: 'Uygulama', t: 'Saha Ölçüm Raporu', real: 'Ölçümlerin tek tabloda karşılaştırılması ve kabul ölçütleri',
    cam: { pos: [10, 7, 13], tgt: [0, 2, 0] }, calc: 'rapor',
    p: [
      'Bir tesisin topraklama ve koruma ölçümleri birlikte değerlendirilir: toprak özdirenci ve elektrot direnci tasarımı, döngü empedansı otomatik açmayı, RCD testleri ek korumayı doğrular.',
      'Her ölçüm tarih, hava ve toprak nemi, cihaz seri numarası ve ölçüm noktasıyla kaydedilir. Kritik tesislerde topraklama direnci mevsimsel olarak tekrar ölçülür.',
      'Kabul ölçütleri: döngü empedansı garanti açma akımını sağlamalı, 30 mA RCD 300 ms altında açmalı, topraklama direnci projede öngörülen sınırın altında kalmalıdır. Buradaki değerler tipik ölçüm örnekleridir.',
    ],
    use: 'Tesis kabulü, periyodik denetim ve arıza sonrası incelemede tutanak eki olarak kullanılır.',
  },
];

export const PARTS = {
  cubuk: { t: 'Ölçüm Çubuğu', b: 'Toprağa çakılan metal çubuk. Wenner dizisinde dördü eşit aralıkla, düşüm yönteminde akım ve gerilim çubuğu olarak kullanılır.' },
  cihaz: { t: 'Toprak Ölçüm Cihazı', b: 'Elektroda test akımı gönderir, gerilim düşümünü okur. Dört uçlu modeller toprak özdirencini de hesaplar.' },
  toprak: { t: 'Toprak Yüzeyi', b: 'Ölçüm derinliği çubuk aralığına bağlıdır. Yüzeydeki kuru tabaka sonucu yanıltabilir.' },
  elektrot: { t: 'Test Elektrodu', b: 'Direnci ölçülecek topraklama elektrodu. Bağlantı klemensi açılarak diğer sistemlerden ayrılır.' },
  akimCubugu: { t: 'Akım Çubuğu', b: 'Test akımını toprağa veren uzak çubuk. Elektroddan yeterince uzakta olmalıdır; yakınsa okuma yanıltıcı olur.' },
  gerilimCubugu: { t: 'Gerilim Çubuğu', b: 'Elektrot ile akım çubuğu arasına çakılır. Düz bölgede, yaklaşık %62 uzaklıkta en doğru okumayı verir.' },
  priz: { t: 'Ölçüm Priz/Çıkışı', b: 'Döngü empedansı ve RCD testleri prizden ya da pano çıkışından yapılır. Test faz–PE arasına kısa süreli yük uygular.' },
  donguCihaz: { t: 'Döngü Empedansı Test Cihazı', b: 'Faz ile PE arasındaki çevrimi ölçer ve $Z_s$ değerini gösterir. KAR açtırmayan darbe modu tercih edilir.' },
  hat: { t: 'Faz ve PE İletkenleri', b: 'Döngünün tesisat içindeki bacağı. Kesit küçüldükçe ve hat uzadıkça $R_1 + R_2$ büyür.' },
  karCihaz: { t: 'Kaçak Akım Rölesi', b: 'Artık akımı toroidden okur. RCD test cihazı faz–PE arasına yapay kaçak akım uygulayıp açma süresini ölçer.' },
  toroid: { t: 'Toroid', b: 'Faz ve nötr iletkenleri birlikte geçer; net akı sıfırdan sapınca açma sinyali üretilir.' },
  testCihazi: { t: 'RCD Test Cihazı', b: 'Ayarlanabilir kaçak akım enjekte eder: 0,5×, 1× ve 5× anma akımında açma süresini ve yarım akımda açmama durumunu ölçer.' },
  rapor: { t: 'Ölçüm Tutanağı', b: 'Ölçüm noktası, cihaz bilgisi, tarih ve kabul ölçütüyle birlikte sonuçların kaydı. Denetim ve arıza incelemesinde referans olur.' },
};

const fmtr = (d) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: d });
export const fmt = (v, d = 1) => fmtr(d).format(v);

export function calcWenner({ aWen, Rw }) {
  const rho = 2 * Math.PI * aWen * Rw;
  const label = rho < 50 ? 'Çok iletken' : rho < 200 ? 'Uygun' : rho < 500 ? 'Zorlayıcı' : 'Çok yüksek';
  return { rho, depth: aWen, label, ok: rho <= 500 };
}

export function calcDusum({ sPos, Rtrue }) {
  const f = 1 + 0.5 * Math.tanh((0.62 - sPos) * 4);
  const Rm = Rtrue * f, err = (f - 1) * 100, ok = sPos >= 0.52 && sPos <= 0.72;
  return { Rm, err, ok, f };
}

export function calcDongu({ U0, Ze, R1, R2, In = 16 }) {
  const Zs = Ze + R1 + R2, If = U0 / Zs, Ia = 10 * In;
  return { Zs, If, Ia, ok: If >= Ia, limit: U0 / Ia };
}

export function calcRcdTest({ Idn, t1, t5, halfLeak }) {
  const passHalf = halfLeak < Idn, pass1 = t1 <= 300, pass5 = t5 <= 40;
  return { passHalf, pass1, pass5, ok: passHalf && pass1 && pass5, x1: 300, x5: 40 };
}

export function calcRapor({ aWen, Rw, U0, Ze, R1, R2, Idn, t1, t5, halfLeak, RgMeas }) {
  const w = calcWenner({ aWen, Rw }), d = calcDongu({ U0, Ze, R1, R2 }), r = calcRcdTest({ Idn, t1, t5, halfLeak });
  const rodOk = RgMeas <= 10;
  return { rho: w.rho, Zs: d.Zs, If: d.If, dOk: d.ok, rcdOk: r.ok, rodOk, ok: d.ok && r.ok && rodOk };
}
