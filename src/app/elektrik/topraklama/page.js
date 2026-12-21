import { TopraklamaViewer } from '../3d/Viewer';

const title = 'Topraklama ve Elektrik Güvenliği Rehberi';
const description = 'Neden topraklanır? TN, TT ve IT sistemleri, çubuk-halka-temel elektrotları, adım ve temas gerilimi, eşpotansiyel bağlama, kaçak akım rölesi (KAR) ve otomatik açma koordinasyonu: sekiz ders, 3B modeller ve canlı hesaplar.';

export const metadata = {
  title,
  description,
  keywords: ['topraklama', 'elektrik güvenliği', 'TN TT IT sistemi', 'topraklama direnci', 'adım gerilimi', 'temas gerilimi', 'eşpotansiyel bağlama', 'KAR', 'kaçak akım rölesi', 'Wenner ölçümü'],
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/topraklama' },
  openGraph: { title: `${title} • Bergaman`, description, url: 'https://www.bergaman.dev/elektrik/topraklama', type: 'website' },
  twitter: { card: 'summary_large_image', title: `${title} • Bergaman`, description },
};

export default function Page() {
  return <TopraklamaViewer />;
}
