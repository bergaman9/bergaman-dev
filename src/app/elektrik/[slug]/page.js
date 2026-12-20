import { notFound } from 'next/navigation';
import { PanelViewer } from '../3d/Viewer';
import { PANELLER } from '../paneller';

export const dynamicParams = false;
export function generateStaticParams() {
  return PANELLER.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = PANELLER.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.desc,
    alternates: { canonical: `https://www.bergaman.dev/elektrik/${p.slug}` },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const p = PANELLER.find((x) => x.slug === slug);
  if (!p) notFound();
  return <PanelViewer slug={p.code} />;
}
