import { ParatonerViewer } from '../3d/Viewer';

const title = 'Paratoner ve Yıldırımdan Korunma Rehberi';
const description = 'Yıldırımın oluşumundan topraklamaya on ders: yuvarlanan küre, koruma açısı, kafes yöntemi, iniş iletkenleri, topraklama ve SPD. Hassas elektronik odası, çubuğun duvara mı çatıya mı monte edileceği ve yıldırımın başka yere düşmesi gibi senaryolar 3B modellerle anlatılır.';

export const metadata = {
  title,
  description,
  keywords: ['paratoner', 'yıldırımdan korunma', 'yuvarlanan küre', 'faraday kafesi', 'iniş iletkeni', 'topraklama', 'SPD', 'aşırı gerilim koruması', 'hassas elektronik', 'IEC 62305'],
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/paratoner' },
  openGraph: { title: `${title} • Bergaman`, description, url: 'https://www.bergaman.dev/elektrik/paratoner', type: 'website' },
  twitter: { card: 'summary_large_image', title: `${title} • Bergaman`, description },
};

export default function Page() {
  return <ParatonerViewer />;
}
