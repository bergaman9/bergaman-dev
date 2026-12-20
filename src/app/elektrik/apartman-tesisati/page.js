import { ApartmanViewer } from '../3d/Viewer';

export const metadata = {
  title: 'Apartman Elektrik Tesisatı: Üç Faz ve Kolon Hattı',
  description: 'Trafodan sayaç panosuna, kolon hattından dairelere üç fazlı apartman tesisatı: faz dengesi, nötr akımı ve kolon seçimi tıklayarak ve canlı hesapla.',
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/apartman-tesisati' },
};

export default function Page() {
  return <ApartmanViewer />;
}
