import { YgViewer } from '../3d/Viewer';

const title = 'YG Hücresi, Topraklama Ağı ve Röle Koordinasyonu';
const description = 'Metal-clad YG hücresi bölmeleri, kesici-ayırıcı-toprak kilitlemeleri, topraklama ızgarası direnci, adım ve dokunma gerilimi ile 50/51 aşırı akım rölesi koordinasyonu ve seçiciliği: yedi ders, 3B modeller ve canlı hesaplarla.';

export const metadata = {
  title,
  description,
  keywords: ['YG hücresi', 'metal clad', 'orta gerilim hücresi', 'kesici ayırıcı kilitleme', 'topraklama ızgarası', 'adım gerilimi', 'dokunma gerilimi', 'röle koordinasyonu', 'seçicilik', '50/51 aşırı akım rölesi', 'IEC ters zaman eğrisi'],
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/yg-hucre-ve-koordinasyon' },
  openGraph: { title: `${title} • Bergaman`, description, url: 'https://www.bergaman.dev/elektrik/yg-hucre-ve-koordinasyon', type: 'website' },
  twitter: { card: 'summary_large_image', title: `${title} • Bergaman`, description },
};

export default function Page() {
  return <YgViewer />;
}
