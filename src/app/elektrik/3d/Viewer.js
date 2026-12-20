'use client';
import dynamic from 'next/dynamic';

const Loading = () => <div className="grid h-[60svh] place-items-center text-sm text-gray-400">3B model yükleniyor…</div>;
export const KonutViewer = dynamic(() => import('./konut/Client'), { ssr: false, loading: Loading });
export const ApartmanViewer = dynamic(() => import('./apartman/Client'), { ssr: false, loading: Loading });
export const SanayiViewer = dynamic(() => import('./sanayi/Client'), { ssr: false, loading: Loading });
export const TrafoViewer = dynamic(() => import('./trafo/Client'), { ssr: false, loading: Loading });
export const ParatonerViewer = dynamic(() => import('./paratoner/Client'), { ssr: false, loading: Loading });
export const PanelViewer = dynamic(() => import('./panel/Client'), { ssr: false, loading: Loading });
