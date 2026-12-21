import { PanolarViewer } from '../3d/Viewer';

const title = '3B Elektrik Panoları Rehberi';
const description = 'Ana dağıtım panosu, kompanzasyon panosu, motor kontrol merkezi (MCC), PLC ve otomasyon panosu, ölçüm ve sayaç panosu ve şebeke-jeneratör transfer panosu (ATS). 3B modeller, canlı hesaplar ve kesici-ayırıcı-topraklama senaryoları ile altı ders.';

export const metadata = {
  title,
  description,
  keywords: ['elektrik panosu', 'dağıtım panosu', 'kompanzasyon panosu', 'MCC', 'motor kontrol merkezi', 'PLC panosu', 'ölçüm panosu', 'ATS', 'şebeke jeneratör transferi', '3B elektrik panoları rehberi', 'devre kesici', 'bara', 'akım trafosu', 'güç faktörü'],
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/panolar' },
  openGraph: { title: `${title} • Bergaman`, description, url: 'https://www.bergaman.dev/elektrik/panolar', type: 'website' },
  twitter: { card: 'summary_large_image', title: `${title} • Bergaman`, description },
};

export default function PanolarPage() {
  return <PanolarViewer />;
}
