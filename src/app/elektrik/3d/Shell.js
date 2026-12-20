'use client';
import { useEffect } from 'react';
import { sfx } from './audio';
import { useSettings } from './settings';
import Link from 'next/link';
import { X } from 'lucide-react';

/** Simülasyon sayfası: site başlığı/altlığının üstünde tam ekran; sayfa kaydırması kilitlenir. */
export default function Shell({ children }) {
  // ortam sesi: tarayıcılar ilk tıklamadan sonra ses çalmaya izin verir
  useEffect(() => {
    const start = () => { sfx.ambient(true); sfx.hum(true); };
    const sync = (st) => { if (!st.sound) { sfx.ambient(false); sfx.hum(false); } else start(); };
    window.addEventListener('pointerdown', start, { once: true });
    const unsub = useSettings.subscribe(sync);
    return () => { window.removeEventListener('pointerdown', start); unsub(); sfx.ambient(false); sfx.hum(false); };
  }, []);
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = prev; document.body.style.overflow = ''; };
  }, []);
  return (
    <div lang="tr" className="fixed inset-0 z-[100] overflow-hidden bg-[#0e1b12]">
      {children}
      <Link href="/elektrik" aria-label="Portföye dön" className="absolute right-3 top-3 z-30 flex h-10 items-center gap-1.5 rounded-2xl border border-[#3e503e]/80 bg-[#0e1b12]/85 px-3 text-sm font-semibold text-gray-100 backdrop-blur-md hover:border-[#e8c547]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]">
        <X size={16} /> Portföy
      </Link>
    </div>
  );
}
