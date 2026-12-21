import { OlcumViewer } from '../3d/Viewer';

const title = 'Topraklama Ölçümü ve RCD Testleri';
const description = 'Wenner dört uç yöntemiyle toprak özdirenci, düşüm (fall-of-potential) yöntemiyle elektrot direnci, prizden döngü empedansı ve RCD (KAR) testleri: beş ders, 3D ölçüm sahneleri ve canlı hesaplar.';

export const metadata = {
  title,
  description,
  keywords: ['topraklama ölçümü', 'Wenner yöntemi', 'toprak özdirenci', 'düşüm yöntemi', 'fall of potential', 'döngü empedansı', 'RCD testi', 'KAR testi', 'kaçak akım rölesi testi'],
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/topraklama-olcumu' },
  openGraph: { title: `${title} • Bergaman`, description, url: 'https://www.bergaman.dev/elektrik/topraklama-olcumu', type: 'website' },
  twitter: { card: 'summary_large_image', title: `${title} • Bergaman`, description },
};

export default function Page() {
  return <OlcumViewer />;
}
