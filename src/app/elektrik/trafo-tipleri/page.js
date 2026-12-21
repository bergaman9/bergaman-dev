import { TrafoViewer } from '../3d/Viewer';

const title = 'Trafo Tipleri Rehberi: Temelden Dağıtım Trafosuna';
const description = 'Trafo nasıl çalışır? Yağlı ve kuru tip trafo, direk üstü ve köşk tipi trafo merkezi, OG hücresi (RMU) içinde neler var, havai hatta kaç iletken bulunur ve akım trafosu nerede kullanılır? 3B modeller ve canlı hesaplarla on bir ders.';

export const metadata = {
  title,
  description,
  keywords: ['trafo tipleri', 'trafo nasıl çalışır', 'dağıtım trafosu', 'yağlı trafo', 'kuru tip trafo', 'OG hücresi', 'RMU', 'akım trafosu', 'havai hat', 'Dyn11', 'köşk tipi trafo merkezi'],
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/trafo-tipleri' },
  openGraph: { title: `${title} • Bergaman`, description, url: 'https://www.bergaman.dev/elektrik/trafo-tipleri', type: 'website' },
  twitter: { card: 'summary_large_image', title: `${title} • Bergaman`, description },
};

export default function Page() {
  return <TrafoViewer />;
}
