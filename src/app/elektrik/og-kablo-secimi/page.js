import { OgKabloViewer } from '../3d/Viewer';

const title = 'OG/YG Kablo Seçimi, Gerilim Düşümü ve Isıl Kapasite';
const description = 'Orta gerilim kablosu yapısı, akım taşıma ve düzeltme katsayıları (toprak sıcaklığı, özdirenç, derinlik, gruplama), gerilim düşümü, kısa devre ısıl kapasitesi ve ekran topraklama: beş ders, 3B kesitler ve canlı hesaplar.';

export const metadata = {
  title,
  description,
  keywords: ['OG kablo seçimi', 'YG kablo', 'orta gerilim kablosu', 'XLPE kablo', 'akım taşıma kapasitesi', 'gerilim düşümü', 'kısa devre ısıl kapasitesi', 'ekran topraklama', 'şarj akımı'],
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/og-kablo-secimi' },
  openGraph: { title: `${title} • Bergaman`, description, url: 'https://www.bergaman.dev/elektrik/og-kablo-secimi', type: 'website' },
  twitter: { card: 'summary_large_image', title: `${title} • Bergaman`, description },
};

export default function Page() {
  return <OgKabloViewer />;
}
