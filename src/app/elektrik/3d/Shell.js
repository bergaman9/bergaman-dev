'use client';
import { useEffect, useState } from 'react';
import { sfx } from './audio';
import { useSettings } from './settings';
import Link from 'next/link';
import { X } from 'lucide-react';
import { cn } from './cn';
import { glass } from './ui';

/** Simülasyon sayfası: site başlığı/altlığının üstünde tam ekran; sayfa kaydırması kilitlenir. */
export default function Shell({ children, hum = 0, wind = false }) {
  const sound = useSettings((x) => x.sound);
  // tarayıcılar ilk tıklamadan sonra ses çalmaya izin verir; hum/wind değişince ses de güncellenir
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const arm = () => setArmed(true);
    window.addEventListener('pointerdown', arm, { once: true });
    window.addEventListener('keydown', arm, { once: true });
    return () => { window.removeEventListener('pointerdown', arm); window.removeEventListener('keydown', arm); };
  }, []);
  useEffect(() => { if (armed) { sfx.hum(sound ? hum : 0); sfx.ambient(sound && wind); } }, [armed, sound, hum, wind]);
  useEffect(() => () => { sfx.hum(0); sfx.ambient(false); }, []);
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = prev; document.body.style.overflow = ''; };
  }, []);
  return (
    <div lang="tr" className="mini-app-shell theme-dark-surface fixed inset-0 z-[100] overflow-hidden bg-[#0e1b12]">
      {children}
      <Link href="/elektrik" aria-label="Kapat ve portföye dön" className={cn(glass, 'absolute right-3 top-3 z-30 flex h-10 items-center gap-1.5 rounded-2xl px-3 text-sm font-semibold hover:border-[#e8c547]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c547]')}>
        <X size={16} /> Kapat
      </Link>
    </div>
  );
}
