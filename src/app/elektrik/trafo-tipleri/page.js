import { TrafoViewer } from '../3d/Viewer';

export const metadata = {
  title: 'Trafo Tipleri Rehberi: Temelden Dağıtım Trafosuna',
  description: 'Trafonun çalışma ilkesinden evleri besleyen 400/230 V dağıtım trafosuna sekiz ders: içi açılabilen 3B modeller, sarım oranı, kayıp ve güç hesapları.',
  alternates: { canonical: 'https://www.bergaman.dev/elektrik/trafo-tipleri' },
};

export default function Page() {
  return <TrafoViewer />;
}
