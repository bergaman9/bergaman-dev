import { ParatonerViewer } from '../3d/Viewer';

export const metadata = {
  title: 'Paratoner ve Yıldırımdan Korunma Rehberi',
  description: 'Yıldırımın oluşumundan topraklamaya dokuz ders: yuvarlanan küre, koruma açısı, kafes yöntemi, iniş iletkenleri, topraklama ve SPD için 3B modeller ve hesaplar.',
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/paratoner' },
};

export default function Page() {
  return <ParatonerViewer />;
}
