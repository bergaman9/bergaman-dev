import PageContainer from '../components/PageContainer';
import PageHeader from '../components/PageHeader';
import { ELEKTRIK_PROJELERI } from './projects';

export const metadata = {
  title: 'Elektrik Mühendisliği Portföyü',
  description: 'Trafo tiplerinden konut tesisatına ve 154 kV şalt sahasına on üç elektrik projesi. Her biri gezilebilir ya da döndürülebilir 3B model ve canlı hesaplarla birlikte.',
  alternates: { canonical: 'https://www.bergaman.dev/elektrik' },
};

export default function ElektrikPage() {
  return (
    <PageContainer className="page-scrollbar">
      <PageHeader
        title="Elektrik Mühendisliği Portföyü"
        subtitle="On üç proje: trafo tipleri rehberi, konut, apartman ve sanayi tesisatı ile dokuz pano ve şalt. Tesisat sahnelerinde çevrede yürüyebilir, şalterlere tıklayabilir ve röntgen görünümüyle duvar içini görebilirsiniz; panolarda kapağı açıp değerleri değiştirerek hesap sonuçlarını izleyebilirsiniz."
        icon="fas fa-bolt"
        variant="large"
      />

      <p className="mb-8 max-w-3xl text-gray-400">
        Projelerin DXF çizimleri, Excel hesapları ve PDF şartnameleri ayrıca hazırlandı. Buradaki hesaplar Excel dosyalarının sadeleştirilmiş canlı karşılığıdır; cihaz değerleri marka bağımsız, tipik katalog değerleridir.
      </p>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {ELEKTRIK_PROJELERI.map((project) => (
          <li key={project.href} className="flex">
            <a
              href={project.href}
              className="group flex w-full flex-col overflow-hidden rounded-xl border border-[#3e503e]/60 bg-[#1a2e1a]/30 backdrop-blur-sm transition-colors hover:border-[#e8c547]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.image}
                alt={project.alt}
                width={640}
                height={360}
                loading="lazy"
                className="aspect-video w-full bg-[#0a140d] object-cover"
              />
              <div className="flex flex-1 flex-col gap-3 p-5">
                <span className="w-fit rounded-md border border-[#3e503e]/70 bg-[#2e3d29]/50 px-2.5 py-1 text-sm font-semibold text-[#e8c547]">
                  {project.level}
                </span>
                <h2 className="text-xl font-bold leading-snug text-white">{project.title}</h2>
                <p className="text-sm font-medium text-gray-200">{project.spec}</p>
                <p className="text-sm text-gray-400">{project.calc}</p>
                <span className="mt-auto pt-2 text-sm font-semibold text-[#e8c547] group-hover:underline">
                  3B modeli aç
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </PageContainer>
  );
}
