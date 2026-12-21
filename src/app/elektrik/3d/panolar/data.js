'use client';

// Pano rehberinin ders, parça, kamera ve hesap verileri.
export const PARTS = {
  govde: { t: 'Pano gövdesi', b: 'Sac metal kabin; koruma sınıfı, havalandırma ve mekanik dayanım pano tipine göre seçilir.' },
  bara: { t: 'Ana bara', b: 'Bakır veya alüminyum iletkenlerden oluşur. Kesiti sürekli akım, kısa devre dayanımı ve sıcaklık artışına göre belirlenir.' },
  kesici: { t: 'Devre kesici', b: 'Normal yük akımını taşır; açma kapasitesi ve koruma ayarları tesisin kısa devre seviyesine uygun olmalıdır.' },
  kontaktor: { t: 'Kontaktör', b: 'Motor veya yük devresini sık açma-kapama için kumanda eder. Kısa devre korumasının yerine geçmez.' },
  termik: { t: 'Aşırı yük rölesi', b: 'Motorun aşırı yüklenmesini algılar. Kısa devre koruması ayrıca sağlanır.' },
  surucu: { t: 'Frekans konvertörü', b: 'Motor hızını frekans ve gerilim kontrolüyle ayarlar. Harmonik, EMC ve soğutma koşulları dikkate alınır.' },
  kondansator: { t: 'Kondansatör kademesi', b: 'Reaktif gücü kompanze eder. Deşarj direnci, sigorta ve uygun anahtarlama elemanları gerektirir.' },
  regulator: { t: 'Reaktif güç kontrol rölesi', b: 'Akım trafosu ölçümüne göre kondansatör kademelerini otomatik devreye alır.' },
  ct: { t: 'Akım trafosu', b: 'Ölçü ve koruma devrelerine orantılı akım sağlar. Sekonderi enerjiliyken açık bırakılmaz.' },
  plc: { t: 'PLC', b: 'Dijital ve analog giriş/çıkışlarla makine otomasyonunu yürütür.' },
  kapi: { t: 'Pano Kapısı', b: 'Kapı gövdeye menteşeli, kilitli ve topraklama örgüsüyle gövdeye bağlıdır. Üzerinde ölçü aletleri, ikaz lambaları ve ekranlar bulunabilir; böylece pano kapalıyken izlenebilir.' },
  sigorta: { t: 'Otomatik Sigorta (MCB)', b: 'Raya oturan küçük şalter. Aşırı yükte termik, kısa devrede manyetik açar. Eğrisi (B, C, D) yükün kalkış akımına göre seçilir.' },
  klemens: { t: 'Klemens', b: 'Dış kabloların panoya bağlandığı sıralı bağlantı noktaları. Numaralı olmaları arıza bulmayı ve bakımı kolaylaştırır.' },
  ps: { t: '24 V DC Güç Kaynağı', b: 'Alternatif gerilimi kumanda ve PLC için 24 V DC’ye çevirir. Kaynağın gücü, bağlı modüllerin toplam akımına yüzde 20-30 pay bırakacak biçimde seçilir.' },
  role: { t: 'Ara Röle', b: 'PLC çıkışını güçlü yüklerden ayırır; küçük bir bobin akımıyla kontaktları açıp kapatır. Çıkış modülünü korur.' },
  hmi: { t: 'Operatör Paneli (HMI)', b: 'Dokunmatik ekran: prosesi izletir, ayar ve alarm girişi sağlar. PLC ile Ethernet ya da seri hat üzerinden haberleşir.' },
  sayac: { t: 'Elektronik Sayaç', b: 'Aktif ve reaktif enerjiyi, gücü ve demandı ölçer. Büyük akımlarda doğrudan değil, akım trafosu üzerinden bağlanır; gösterge çarpanla çarpılır.' },
  atsKontrol: { t: 'ATS Kontrol Cihazı', b: 'Her iki kaynağın gerilim ve frekansını izler. Şebeke gidince jeneratörü çalıştırır, gerilim uygun olunca transferi yapar; geri dönüşte bekleme süresi uygular.' },
  kilit: { t: 'Mekanik ve Elektrik Kilitleme', b: 'İki kesicinin aynı anda kapanmasını engeller. Şebeke ile jeneratör paralel bağlanırsa kısa devre ve jeneratör hasarı oluşur.' },
  toprak: { t: 'PE / topraklama barası', b: 'Koruma iletkenleri burada toplanır. Nötr ve PE bağlantıları sistem tasarımına göre ayrılır.' },
};

export const LESSONS = [
  { k: 'anaDP', g: 'Dağıtım', t: 'Ana Dağıtım Panosu', real: 'AG ana giriş, ölçüm, ana kesici ve dağıtım baraları', calc: 'main', xr: true, cam: { pos: [4.8, 3.4, 6.4], tgt: [0, 1.35, 0] }, p: ['Ana dağıtım panosu, trafo veya şebeke kaynağından gelen enerjiyi tesisin tali panolarına dağıtır.', 'Ana kesici, ölçüm elemanları, bara sistemi ve çıkış korumaları tek bir kabin düzeninde toplanır.', 'Bara kesiti, kısa devre dayanımı, seçicilik ve sıcaklık artışı tasarımın temel başlıklarıdır.'] },
  { k: 'kompanzasyon', g: 'Dağıtım', t: 'Kompanzasyon Panosu', real: 'Kondansatör kademeleri ve reaktif güç kontrol rölesi', calc: 'comp', cam: { pos: [4.4, 3.1, 5.6], tgt: [0, 1.2, 0] }, xr: true, p: ['Kompanzasyon panosu, endüktif veya kapasitif reaktif gücü dengelemek için kondansatör ve gerektiğinde reaktör kademeleri kullanır.', 'Kontrol rölesi akım trafosundan aldığı ölçüme göre kademeleri sırayla devreye alır.', 'Kondansatör anahtarlamasında uygun kontaktör, sigorta, deşarj ve harmonik koşulları dikkate alınmalıdır.'] },
  { k: 'mkk', g: 'Motor Kontrol', t: 'Motor Kontrol Merkezi (MCC)', real: 'Motor fiderleri, kontaktörler, termik röleler ve kumanda', calc: 'motor', cam: { pos: [4.8, 3.5, 6.1], tgt: [0, 1.25, 0] }, xr: true, p: ['MCC, birden çok motorun besleme ve kumanda elemanlarını merkezi bir kabinde toplar.', 'Her motor fiderinde kısa devre koruması, kontaktör ve aşırı yük koruması bulunabilir.', 'Doğrudan yol verme, yıldız-üçgen veya sürücülü yol verme seçimi motor ve proses koşullarına bağlıdır.'] },
  { k: 'otomasyon', g: 'Kontrol', t: 'PLC ve Otomasyon Panosu', real: 'PLC, güç kaynağı, röleler, klemensler ve haberleşme', calc: 'control', cam: { pos: [4.5, 3.3, 5.7], tgt: [0, 1.25, 0] }, xr: true, p: ['Otomasyon panosu saha sensörleri ile aktüatörler arasındaki kontrol katmanıdır.', 'PLC giriş-çıkışları, 24 V DC güç kaynağı, ara röleler, klemensler ve haberleşme bileşenleri düzenli yerleştirilir.', 'Güç ve sinyal kabloları EMC gereksinimlerine göre ayrılır; ekranlama ve topraklama tekniği önemlidir.'] },
  { k: 'sayac', g: 'Ölçüm', t: 'Ölçüm ve Sayaç Panosu', real: 'Akım trafoları, sayaçlar ve ölçü devreleri', calc: 'meter', xr: true, cam: { pos: [4.1, 2.9, 5.2], tgt: [0, 1.3, 0] }, p: ['Ölçüm panosunda akım ve gerilim bilgileri sayaç veya analizöre güvenli ölçü devreleri üzerinden taşınır.', 'Akım trafosu sekonder devresi uygun kısa devre köprüsü ve klemenslerle düzenlenmelidir.', 'Ölçü sınıfı ve akım trafosu oranı yük ve ölçüm gereksinimine göre seçilir.'] },
  { k: 'ats', g: 'Yedekleme', t: 'Şebeke-Jeneratör Transfer Panosu', real: 'Şebeke ve jeneratör kaynakları arasında kilitlemeli transfer', calc: 'ats', cam: { pos: [4.8, 3.5, 6.2], tgt: [0, 1.3, 0] }, xr: true, p: ['ATS sistemi şebeke kaybında yükü jeneratör kaynağına aktarır; şebeke geri geldiğinde geri transfer yapar.', 'İki kaynağın paralellenmesine izin verilmeyen uygulamalarda mekanik ve elektriksel kilitleme gerekir.', 'Jeneratör devreye girme gecikmesi, soğutma süresi ve yük önceliklendirme ayarları projeye göre yapılır.'] },
];

export const VIEWS = Object.fromEntries(LESSONS.map((l) => [l.k, l.cam]));
export const fmt = (n, d = 1) => Number.isFinite(Number(n)) ? Number(n).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }) : '—';

// Dengeli üç faz için temel büyüklük hesapları; kayıplar ve harmonikler dahil değildir.
export function power({ V = 400, I = 100, pf = 0.9 }) {
  const cos = Math.max(0, Math.min(1, Number(pf)));
  const S = Math.sqrt(3) * V * I / 1000;
  return { S, P: S * cos, Q: S * Math.sqrt(1 - cos * cos) };
}
export function single({ V = 400, I = 100, pf = 0.9 }) {
  const S = V * I / 1000;
  return { S, P: S * Math.max(0, Math.min(1, pf)), Q: S * Math.sqrt(1 - Math.max(0, Math.min(1, pf)) ** 2) };
}
export function line({ P = 100, V = 400, pf = 0.9 }) {
  const c = Math.max(0.01, Math.min(1, pf));
  return { I: P * 1000 / (Math.sqrt(3) * V * c), S: P / c };
}
export const sizes = [160, 250, 400, 630, 800, 1000, 1250, 1600];
export const LINES = { Cu: { t: 'Bakır bara' }, Al: { t: 'Alüminyum bara' } };
