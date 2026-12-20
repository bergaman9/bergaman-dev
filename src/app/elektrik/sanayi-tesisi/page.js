import { SanayiViewer } from '../3d/Viewer';

export const metadata = {
  title: 'Sanayi Tesisi Elektrik Tesisatı: Motor ve Reaktif Kompanzasyon',
  description: 'Trafodan ana panoya, kompanzasyon panosundan asenkron motorlara üç fazlı sanayi tesisi: cosφ, trafo yüklenmesi, kalkış akımı ve reaktif ceza oranı tıklayarak ve canlı hesapla.',
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/sanayi-tesisi' },
};

export default function Page() {
  return <SanayiViewer />;
}
