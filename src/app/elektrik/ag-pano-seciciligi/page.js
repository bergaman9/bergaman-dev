import { AgPanoViewer } from '../3d/Viewer';

const title = 'AG Pano Seçiciliği ve Kısa Devre Koordinasyonu';
const description = 'AG panoda kısa devre akımı, MCB açma eğrileri (B/C/D), ana-çıkış kesici seçiciliği, kaskad enerji sınırlama ve 30 mA / 300 mA S tipi KAR seçiciliği: beş ders, 3B pano sahneleri ve canlı hesaplar.';

export const metadata = {
  title,
  description,
  keywords: ['AG pano', 'seçicilik', 'kısa devre akımı', 'MCB eğrisi', 'B C D eğrisi', 'kaskad', 'enerji sınırlama', 'KAR seçiciliği', 'S tipi kaçak akım rölesi'],
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/ag-pano-seciciligi' },
  openGraph: { title: `${title} • Bergaman`, description, url: 'https://www.bergaman.dev/elektrik/ag-pano-seciciligi', type: 'website' },
  twitter: { card: 'summary_large_image', title: `${title} • Bergaman`, description },
};

export default function Page() {
  return <AgPanoViewer />;
}
