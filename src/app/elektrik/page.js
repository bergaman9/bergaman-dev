import PageContainer from '../components/PageContainer';
import { ELEKTRIK_PROJELERI } from './projects';

const SITE = 'https://www.bergaman.dev';
const title = 'Elektrik Mühendisliği Portföyü';
const description = 'Trafo tipleri, paratoner, topraklama, AG/YG pano seçiciliği, kablo seçimi, konut, apartman ve sanayi tesisatı üzerine 3B modeller ve canlı hesaplar.';

export const metadata = {
  title,
  description,
  keywords: ['elektrik mühendisliği', 'trafo tipleri', 'paratoner', 'topraklama', 'topraklama ölçümü', 'AG pano seçiciliği', 'kısa devre koordinasyonu', 'OG kablo seçimi', 'gerilim düşümü', 'YG hücresi', 'röle koordinasyonu', 'konut tesisatı', 'apartman tesisatı', 'sanayi tesisatı', '3B simülasyon'],
  alternates: { canonical: `${SITE}/elektrik` },
  openGraph: {
    title: `${title} • Bergaman`,
    description,
    url: `${SITE}/elektrik`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${title} • Bergaman`,
    description,
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${SITE}/elektrik#page`,
      url: `${SITE}/elektrik`,
      name: title,
      description,
      inLanguage: 'tr-TR',
      isPartOf: { '@id': `${SITE}/#website` },
      hasPart: ELEKTRIK_PROJELERI.map((p) => ({
        '@type': 'LearningResource',
        name: p.title,
        description: `${p.spec}. ${p.calc}.`,
        url: `${SITE}${p.href}`,
        educationalLevel: p.level,
        inLanguage: 'tr-TR',
      })),
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${SITE}/elektrik#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'Elektrik', item: `${SITE}/elektrik` },
      ],
    },
  ],
};

const guideHref = (project) => (typeof project.guide === 'string' ? `${project.href}?ders=${project.guide}` : project.href);

export default function ElektrikPage() {
  return (
    <PageContainer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-balance text-white">Elektrik Mühendisliği Portföyü</h1>
        <p className="mt-2 leading-relaxed text-gray-400">
          Trafo, paratoner, topraklama, AG/YG pano ve tesisat konularında 3B modeller ve canlı hesaplar. Bir karta tıklayarak modeli açabilir, rehber bağlantısıyla derslere doğrudan geçebilirsiniz.
        </p>
      </header>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {ELEKTRIK_PROJELERI.map((project) => (
          <li key={project.href} className="flex">
            <article className="group flex w-full flex-col overflow-hidden rounded-xl border border-[#3e503e]/60 bg-[#1a2e1a]/30 backdrop-blur-md backdrop-blur-sm transition-colors hover:border-[#e8c547]/60">
              <a
                href={project.href}
                className="flex flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#e8c547]"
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
                <div className="flex flex-1 flex-col gap-3 p-5 pb-3">
                  <span className="w-fit rounded-md border border-[#3e503e]/70 bg-[#2e3d29]/50 px-2.5 py-1 text-sm font-semibold text-[#e8c547]">
                    {project.level}
                  </span>
                  <h2 className="text-xl font-bold leading-snug text-white">{project.title}</h2>
                  <p className="text-sm font-medium text-gray-200">{project.spec}</p>
                  <p className="text-sm text-gray-400">{project.calc}</p>
                </div>
              </a>
              <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-1">
                <a href={project.href} className="text-sm font-semibold text-[#e8c547] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]">
                  3B modeli aç →
                </a>
                {project.guide && (
                  <a
                    href={guideHref(project)}
                    className="rounded-lg border border-[#3e503e]/80 bg-[#1a2e1a]/60 px-2.5 py-1 text-xs font-semibold text-gray-200 hover:border-[#e8c547]/70 hover:text-[#e8c547] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]"
                  >
                    Rehber
                  </a>
                )}
              </div>
            </article>
          </li>
        ))}
      </ul>

      <details className="group mt-10 rounded-xl border border-[#3e503e]/60 bg-[#1a2e1a]/30 px-5 py-4">
        <summary className="cursor-pointer list-none text-sm font-semibold text-white marker:hidden [&::-webkit-details-marker]:hidden">
          <span className="mr-2 inline-block text-[#e8c547] transition-transform group-open:rotate-90" aria-hidden="true">›</span>
          Teknik not
        </summary>
        <p className="mt-3 max-w-4xl text-sm leading-relaxed text-gray-400">
          Hesaplar, projelerde kullanılan Excel tablolarının sadeleştirilmiş canlı karşılığıdır; cihaz değerleri marka bağımsız tipik katalog değerleridir. Modeller tam ekran açılır ve sağ üstteki Kapat ile portföye dönülür. Uygulama projeleri yetkili mühendis onayı ve güncel yönetmeliklerle hazırlanmalıdır.
        </p>
      </details>
    </PageContainer>
  );
}
