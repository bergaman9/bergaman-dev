'use client';
import Link from 'next/link';
import { X } from 'lucide-react';

/** 3B simülasyon yüklenirken tam ekran, temaya uyumlu bekleme ekranı. */
export default function Loading({ label = '3B model yükleniyor…' }) {
  return (
    <div lang="tr" role="status" aria-live="polite" className="mini-app-shell theme-dark-surface sim-screen-bg fixed inset-0 z-[100] grid place-items-center overflow-hidden text-gray-200">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(232,197,71,0.10),transparent_55%)]" />
      <Link
        href="/elektrik"
        aria-label="Vazgeç ve portföye dön"
        className="absolute right-3 top-3 flex h-10 items-center gap-1.5 rounded-2xl border border-white/15 bg-[#0e1b12]/60 px-3 text-sm font-semibold text-gray-100 backdrop-blur-xl hover:border-[#e8c547]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]"
      >
        <X size={16} /> Kapat
      </Link>
      <div className="relative flex flex-col items-center gap-5 px-6 text-center">
        <span className="relative grid size-16 place-items-center rounded-2xl border border-[#e8c547]/25 bg-[#1a2e1a]/70 shadow-[0_0_40px_rgba(232,197,71,0.12)]">
          <span className="size-8 animate-spin rounded-full border-2 border-[#e8c547]/20 border-t-[#e8c547]" aria-hidden="true" />
          <span className="absolute size-2 rounded-full bg-[#e8c547]" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-bold tracking-wide text-white">{label}</p>
          <p className="mt-1 text-xs text-gray-400">Sahne ve araçlar hazırlanıyor; birkaç saniye sürebilir.</p>
        </div>
        <div className="h-1 w-56 overflow-hidden rounded-full bg-[#243524]">
          <span className="sim-load-bar block h-full w-1/3 rounded-full bg-[#e8c547]" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
