// Dokuz pano/şalt simülasyonu: temiz rota adı, 3B model kodu ve sayfa metinleri.
export const PANELLER = [
  { code: 'tdp', slug: 'tali-dagitim-panosu', old: 'tdp-tali-dagitim-panosu', title: 'Tali Dağıtım ve Aydınlatma Panosu (TDP-1)', desc: 'AG 0,4 kV TN-S · 18 linye · 4 x 30 mA KAR + 300 mA S ana KAR: linye gücü, kablo ve korumayla Ib ≤ In ≤ Iz, gerilim düşümü ve otomatik açma kontrolü.' },
  { code: 'mkp', slug: 'motor-kumanda-panosu', old: 'mkp-motor-kumanda-panosu', title: 'Motor Kumanda Panosu (MKP-1)', desc: 'AG 0,4 kV TN-S · DOL, ileri-geri ve yıldız-üçgen motor çıkışları: motor akımı, kontaktör, termik röle ve kablo kontrolü.' },
  { code: 'hcp', slug: 'hidrofor-ve-cctv-panosu', old: 'hcp-hidrofor-ve-cctv-panosu', title: 'Hidrofor ve CCTV Direk Panoları (HCP-1)', desc: 'Pompa dairesi ile 9 m kamera direği panoları: alternans pompa, PoE kamera yükü, UPS ve akü hesabı.' },
  { code: 'kap', slug: 'kompanzasyon-ve-ats-panosu', old: 'kap-kompanzasyon-ve-ats-panosu', title: 'Kompanzasyon ve ATS Panosu (KAP-1)', desc: '630 kVA trafo, 6 kademe detuned kompanzasyon ve şebeke-jeneratör ATS: kademe seçimi, cosφ ve geçiş kilitlemesi.' },
  { code: 'vpo', slug: 'vfd-plc-otomasyon-panosu', old: 'vpo-vfd-plc-otomasyon-panosu', title: 'VFD ve PLC Otomasyon Panosu (VPO-1)', desc: 'Pompa istasyonu: 2 x 15 kW frekans konvertörü, hat reaktörü, kompakt PLC ve HMI, 24 V DC güç bütçesi.' },
  { code: 'ogh', slug: 'og-hucre-ve-trafo', old: 'ogh-og-hucre-ve-trafo', title: 'Modüler OG Hücreler ve 1000 kVA Trafo (OGH-1)', desc: '34,5 kV hücreler ve 1000 kVA Dyn11 trafo: kısa devre akımları, 50/51 IDMT röle ayarı ve kesici seçimi.' },
  { code: 'ges', slug: 'ges-toplama-panosu', old: 'ges-toplama-panosu', title: 'Çatı GES DC/AC Toplama ve MPPT Panosu (GES-1)', desc: '52,8 kWp çatı GES: string gerilimi, MPPT penceresi, DC kablo ve IEC 62548 kontrolleri.' },
  { code: 'ygs', slug: 'yg-salt-sahasi', old: 'ygs-yg-salt-sahasi', title: '154 kV Şalt Sahası: Kilitleme ve Koruma (YGS-1)', desc: 'Çift bara ve kuplaj şalt sahası: IEC 61850 BCU kilitleme senaryoları ve 21 mesafe koruma.' },
  { code: 'evs', slug: 'ev-sarj-panosu', old: 'evs-ev-sarj-panosu', title: 'Otopark EV Şarj Dağıtım Panosu (EVS-1)', desc: '6 x 22 kW AC şarj, dinamik yük yönetimi (DLM) ve 400 V TN-S: akım dağıtımı ve kablo kontrolü.' },
];
