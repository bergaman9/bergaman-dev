import { KonutViewer } from '../3d/Viewer';

export const metadata = {
  title: 'Konut Elektrik Tesisatı: Sayaçtan Prize',
  description: 'Tek fazlı bir dairenin sayaç, ana şalter, kaçak akım rölesi, sigorta panosu, devreler ve topraklamasını tıklayarak keşfedin; canlı hesapla kontrol edin.',
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/konut-tesisati' },
};

export default function Page() {
  return <KonutViewer />;
}
