'use client';
import dynamic from 'next/dynamic';
import Loading from './Loading';

const loading = () => <Loading />;
export const KonutViewer = dynamic(() => import('./konut/Client'), { ssr: false, loading });
export const ApartmanViewer = dynamic(() => import('./apartman/Client'), { ssr: false, loading });
export const SanayiViewer = dynamic(() => import('./sanayi/Client'), { ssr: false, loading });
export const TrafoViewer = dynamic(() => import('./trafo/Client'), { ssr: false, loading });
export const ParatonerViewer = dynamic(() => import('./paratoner/Client'), { ssr: false, loading });
export const TopraklamaViewer = dynamic(() => import('./topraklama/Client'), { ssr: false, loading });
export const YgViewer = dynamic(() => import('./yg/Client'), { ssr: false, loading });
export const AgPanoViewer = dynamic(() => import('./ag-pano/Client'), { ssr: false, loading });
export const OlcumViewer = dynamic(() => import('./olcum/Client'), { ssr: false, loading });
export const OgKabloViewer = dynamic(() => import('./og-kablo/Client'), { ssr: false, loading });
export const PanelViewer = dynamic(() => import('./panel/Client'), { ssr: false, loading });
export const PanolarViewer = dynamic(() => import('./panolar/Client'), { ssr: false, loading });
